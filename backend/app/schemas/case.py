"""Validated inputs and structured AI outputs for the case workspace."""

from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class Facts(BaseModel):
    names: list[Text]
    dates: list[Text]
    amounts: list[Text]


class Evidence(Facts):
    text: str
    used_ocr: bool
    limited: bool


class Exhibit(BaseModel):
    filename: Text = Field(max_length=255)
    notes: Text = Field(max_length=1500)


class Situation(BaseModel):
    situation: Text = Field(min_length=10, max_length=3000)
    evidence: list[Exhibit] = Field(default_factory=list, max_length=5)
    language: Literal["en", "hi", "ta", "te", "bn", "mr", "gu"] = "en"


class DraftRequest(Situation):
    kind: Literal["Complaint", "Legal notice", "Letter", "Bail application", "Criminal complaint", "FIR quashing petition", "Vakalatnama"]
    recipient: str = Field(default="", max_length=200)
    goal: str = Field(default="", max_length=500)


class Draft(BaseModel):
    text: Text


class Step(BaseModel):
    action: Text
    contact: Text
    documents: Text
    timing: Text


class LegalMatch(BaseModel):
    source: int
    relevance: Text


class Assessment(BaseModel):
    summary: Text
    laws: list[LegalMatch]
    options: list[Text] = Field(min_length=1)
    steps: list[Step] = Field(min_length=1)


class Provision(LegalMatch):
    act: str
    section: str
    title: str | None
    excerpt: str | None = None
    url: str | None = None


class Guidance(Assessment):
    laws: list[Provision]
    limited_library: bool
