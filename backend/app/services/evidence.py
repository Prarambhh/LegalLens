"""In-memory evidence parsing. Run the synchronous parsers in a worker thread."""

import io
import re
from functools import lru_cache
from pathlib import Path
from threading import Lock
from zipfile import ZipFile

from docx import Document
from fastapi import HTTPException
from PIL import Image, ImageOps
import pypdfium2 as pdfium

from app.schemas.case import Facts

MAX_BYTES = 10 * 1024 * 1024
MAX_CHARS = 25000
# PDFium isn't thread-safe. Also bound concurrent use of the shared OCR model.
_render_lock = Lock()


@lru_cache(maxsize=1)
def _engine():
    from rapidocr import RapidOCR

    return RapidOCR(params={"Global.log_level": "error", "EngineConfig.onnxruntime.intra_op_num_threads": 2})


def _ocr(image: Image.Image) -> str:
    try:
        result = _engine()(image.convert("RGB"))
        return "\n".join(result.txts or ())
    except Exception as exc:
        raise HTTPException(503, "OCR is unavailable. Please try a text document.") from exc


def _pdf(content: bytes) -> tuple[str, bool]:
    pages = []
    scans = 0
    with _render_lock, pdfium.PdfDocument(content) as pdf:
        if len(pdf) > 30:
            raise HTTPException(413, "Split the PDF into files of up to 30 pages.")
        for page in pdf:
            text = page.get_textpage().get_text_bounded().strip()
            if len(text) < 20:
                scans += 1
                if scans > 10:
                    raise HTTPException(413, "Upload up to 10 scanned pages per file.")
                scale = min(3, 2000 / max(page.get_size()))
                bitmap = page.render(scale=scale)
                text = _ocr(bitmap.to_pil()) or text
                bitmap.close()
            pages.append(text)
            page.close()
            if sum(map(len, pages)) > MAX_CHARS:
                break
    return "\n".join(pages), scans > 0


def parse_evidence(filename: str, content: bytes) -> tuple[str, bool]:
    ext = Path(filename).suffix.lower()
    stream = io.BytesIO(content)
    used_ocr = False
    try:
        if ext in {".png", ".jpg", ".jpeg", ".webp"}:
            with Image.open(stream, formats=["PNG", "JPEG", "WEBP"]) as image:
                if image.width * image.height > 20_000_000:
                    raise HTTPException(413, "Please resize the image to under 20 megapixels.")
                with _render_lock:
                    text = _ocr(ImageOps.exif_transpose(image))
                used_ocr = True
        elif ext == ".pdf":
            text, used_ocr = _pdf(content)
        elif ext == ".docx":
            with ZipFile(stream) as archive:
                if sum(f.file_size for f in archive.infolist()) > 40 * 1024 * 1024:
                    raise HTTPException(413, "The expanded document exceeds 40 MB.")
            doc = Document(stream)
            lines = [p.text for p in doc.paragraphs]
            for table in doc.tables:
                lines.extend(" | ".join(cell.text for cell in row.cells) for row in table.rows)
            text = "\n".join(lines)
        elif ext == ".txt":
            text = content.decode("utf-8-sig")
            if "\x00" in text:
                raise ValueError("Binary content")
        else:
            raise HTTPException(415, "Choose a PDF, DOCX, TXT, PNG, JPEG or WebP file.")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(400, "Unable to read this file. Check its format and remove any password.") from exc
    if not text.strip():
        raise HTTPException(422, "No text found. Try a clearer scan or a text document.")
    return text.strip(), used_ocr


_MONTH = r"(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*"
_DATE = re.compile(
    rf"\b(?:\d{{1,4}}[./-]\d{{1,2}}[./-]\d{{2,4}}|\d{{1,2}}(?:st|nd|rd|th)?[ -]{_MONTH},?[ -]\d{{4}}|{_MONTH} \d{{1,2}},? \d{{4}})\b",
    re.I,
)
_AMOUNT = re.compile(r"(?:₹|\b(?:INR|Rs\.?|Rupees)\s*|\$|€|£)\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:lakh|crore|million)s?)?|\b\d[\d,]*(?:\.\d+)?\s*(?:INR|rupees)\b", re.I)
_NAME = re.compile(r"\b(?i:name|from|to|paid by|sender|recipient|claimant|payee|beneficiary|mr|mrs|ms|dr)[.:\- \t]+([A-Z][a-zA-Z'-]+(?:[ \t]+[A-Z][a-zA-Z'-]+){0,3})")


def extract_facts(text: str, suggested: Facts | None = None) -> Facts:
    """Keep only values that are literally present in the extracted text."""
    def collect(pattern: re.Pattern, extra: list[str]) -> list[str]:
        values = [*pattern.findall(text), *extra]
        return list(dict.fromkeys(value for value in values if value in text and len(value) <= 120))[:30]

    return Facts(
        dates=collect(_DATE, suggested.dates if suggested else []),
        amounts=collect(_AMOUNT, suggested.amounts if suggested else []),
        names=collect(_NAME, suggested.names if suggested else []),
    )
