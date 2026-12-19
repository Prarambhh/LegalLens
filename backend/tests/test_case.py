"""Run from backend with python -m unittest discover -s tests."""

import io
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from docx import Document
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw, ImageFont

from app.api.case import router
from app.database import get_db
from app.schemas.case import Assessment, Draft, Facts
from app.services.evidence import extract_facts, parse_evidence

app = FastAPI()
app.include_router(router)
app.dependency_overrides[get_db] = lambda: SimpleNamespace(connection=AsyncMock())
client = TestClient(app)


class EvidenceTest(unittest.TestCase):
    def test_facts_must_appear_in_text(self):
        text = "From: Maya Das\nPaid INR 1,25,000 on 15 March 2025 and ₹5,000 on 20/03/2025"
        facts = extract_facts(text, Facts(names=["Invented"], dates=[], amounts=["INR 9"]))
        self.assertEqual(facts.names, ["Maya Das"])
        self.assertEqual(facts.amounts, ["INR 1,25,000", "₹5,000"])
        self.assertEqual(facts.dates, ["15 March 2025", "20/03/2025"])

    def test_docx_table(self):
        doc = Document()
        doc.add_table(rows=1, cols=1).cell(0, 0).text = "Rs. 500"
        stream = io.BytesIO()
        doc.save(stream)
        self.assertEqual(parse_evidence("a.docx", stream.getvalue()), ("Rs. 500", False))

    def test_screenshot_and_scanned_pdf(self):
        image = Image.new("RGB", (700, 170), "white")
        font = ImageFont.load_default(size=45)
        ImageDraw.Draw(image).multiline_text((30, 20), "Payment receipt\nINR 5000", fill="black", font=font)
        for ext in ("png", "pdf"):
            with self.subTest(ext=ext):
                stream = io.BytesIO()
                image.save(stream, format=ext)
                text, used_ocr = parse_evidence("scan." + ext, stream.getvalue())
                self.assertTrue(used_ocr)
                self.assertIn("5000", text)

    @patch("app.services.case_service._generate", new_callable=AsyncMock)
    def test_upload(self, generate):
        generate.return_value = Facts(names=["Acme"], dates=[], amounts=[])
        response = client.post("/evidence", files={"file": ("a.txt", b"Acme paid Rs. 500")})
        self.assertEqual(response.json()["names"], ["Acme"])
        self.assertEqual(response.json()["amounts"], ["Rs. 500"])
        for name, code in [("a.exe", 415), ("a.pdf", 400), ("a.txt", 422)]:
            self.assertEqual(client.post("/evidence", files={"file": (name, b" ")}).status_code, code)

    @patch("app.services.case_service._generate", new_callable=AsyncMock)
    def test_local_extraction_and_limit(self, generate):
        generate.side_effect = HTTPException(502)
        text = b"From: Maya Das\nINR 500 on 2025-06-01\n" + b"x" * 25000
        result = client.post("/evidence", files={"file": ("long.txt", text)}).json()
        self.assertTrue(result["limited"])
        self.assertEqual(len(result["text"]), 25000)
        self.assertEqual(result["names"], ["Maya Das"])
        self.assertEqual(result["dates"], ["2025-06-01"])
        self.assertEqual(result["amounts"], ["INR 500"])

    def test_upload_size(self):
        with patch("app.api.case.MAX_BYTES", 10):
            response = client.post("/evidence", files={"file": ("large.txt", b"x" * 11)})
            self.assertEqual(response.status_code, 413)


class CaseTest(unittest.TestCase):
    payload = {"situation": "I paid for an order that never arrived.",
               "evidence": [{"filename": "receipt.png", "notes": "Acme, INR 5000 on 1 May 2025"}]}

    @patch("app.services.case_service.SearchService")
    @patch("app.services.case_service._generate", new_callable=AsyncMock)
    def test_guidance(self, generate, search):
        section = SimpleNamespace(act_name="Example", section_number="1", title="Test", content="Excerpt")
        search.return_value.hybrid_search = AsyncMock(return_value=[section])
        generate.return_value = Assessment(
            summary="Order issue", options=["Check the transaction"],
            laws=[{"source": 1, "relevance": "Example"}, {"source": 99, "relevance": "Unknown"}],
            steps=[{"action": "Check payment", "contact": "Bank", "documents": "Receipt", "timing": "Now"}],
        )
        response = client.post("/guidance", json=self.payload).json()
        self.assertEqual([law["act"] for law in response["laws"]], ["Example"])
        self.assertEqual(response["steps"][0]["contact"], "Bank")
        self.assertEqual(generate.call_args.args[1]["evidence"], self.payload["evidence"])
        search.return_value.hybrid_search.side_effect = RuntimeError()
        fallback = client.post("/guidance", json=self.payload).json()
        self.assertTrue(fallback["limited_library"])
        self.assertIn("ncrb.mha.gov.in", fallback["laws"][0]["url"])

    @patch("app.services.case_service._generate", new_callable=AsyncMock)
    def test_draft(self, generate):
        generate.return_value = Draft(text="Dear Acme")
        for kind in ["Complaint", "Legal notice", "Letter"]:
            response = client.post("/draft", json={**self.payload, "kind": kind, "recipient": "Acme"})
            self.assertEqual(response.json()["text"], "Dear Acme")
            self.assertEqual(generate.call_args.args[1]["kind"], kind)
            self.assertEqual(generate.call_args.args[1]["evidence"], self.payload["evidence"])
        self.assertEqual(client.post("/draft", json={**self.payload, "kind": "Other"}).status_code, 422)
        self.assertEqual(client.post("/guidance", json={"situation": " " * 12}).status_code, 422)
