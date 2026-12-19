from fastapi import APIRouter, Depends, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.case import Draft, DraftRequest, Evidence, Guidance, Situation
from app.services import case_service
from app.services.evidence import MAX_BYTES, parse_evidence

router = APIRouter()


@router.post("/evidence")
async def evidence(file: UploadFile) -> Evidence:
    content = await file.read(MAX_BYTES + 1)
    if len(content) > MAX_BYTES:
        raise HTTPException(413, "Choose a file up to 10 MB.")
    text, used_ocr = await run_in_threadpool(parse_evidence, file.filename or "", content)
    return await case_service.analyze_evidence(text, used_ocr)


@router.post("/guidance")
async def guidance(request: Situation, db: AsyncSession = Depends(get_db)) -> Guidance:
    return await case_service.get_guidance(db, request)


@router.post("/draft")
async def draft(request: DraftRequest) -> Draft:
    return await case_service.generate_draft(request)
