"""Publication references used for retrieval and expanded citations."""

import json
import re
from functools import lru_cache
from pathlib import Path

IPC_PDF = "https://cdn.ncw.gov.in/wp-content/uploads/2022/12/THEINDIANPENALCODE1860_0.pdf"
PUBLICATIONS = {
    "IPC": IPC_PDF,
    "BNS": "https://bprd.mha.gov.in/uploads/pdf/Final_BNS.pdf",
    "BNSS": "https://bprd.mha.gov.in/uploads/pdf/Final_BNSS.pdf",
    "BSA": "https://bprd.mha.gov.in/uploads/pdf/Final_BSA.pdf",
    "CRPC": "https://crpf.mha.gov.in/writereaddata/images/pdf/CrPC_1973_IN_ENGLISH.pdf",
    "IEA": "https://uppolice.gov.in/site/writereaddata/siteContent/acts/202202171236288033TheIndianEvidenceAct1872.pdf",
}


@lru_cache(maxsize=1)
def ipc_sections():
    path = Path(__file__).resolve().parents[3] / "data" / "ipc_sections.json"
    return json.loads(path.read_text(encoding="utf-8"))


def section_source(code, number):
    code = (code or "").upper()
    record = ipc_sections().get(number, {}) if code == "IPC" else {}
    url = PUBLICATIONS.get(code)
    if record:
        url = f"{url}#page={record['page']}"
    return record, url


def named_ipc_section(query, act_filter):
    if act_filter and act_filter.upper() != "IPC":
        return None
    if act_filter or re.search(r"\bIPC\b|Indian Penal Code", query, re.I):
        match = re.search(r"\b(?:section\s*|IPC\s*|§\s*)(\d+[A-Z]*)\b", query, re.I)
        if match:
            return match.group(1).upper()
    return None

