"""Text preprocessing pipeline for SWF Asisten Cetak intent classification."""

import re
from typing import List

SLANG_MAP = {
    "brp": "berapa",
    "brpa": "berapa",
    "hrg": "harga",
    "hrga": "harga",
    "gmn": "bagaimana",
    "gmna": "bagaimana",
    "gimana": "bagaimana",
    "yg": "yang",
    "dpt": "dapat",
    "dapet": "dapat",
    "gk": "tidak",
    "ga": "tidak",
    "gak": "tidak",
    "nggak": "tidak",
    "tdk": "tidak",
    "jg": "juga",
    "bgt": "banget",
    "utk": "untuk",
    "buat": "untuk",
    "dg": "dengan",
    "dgn": "dengan",
    "dlm": "dalam",
    "krn": "karena",
    "karna": "karena",
    "tp": "tapi",
    "sdh": "sudah",
    "udh": "sudah",
    "udah": "sudah",
    "blm": "belum",
    "bs": "bisa",
    "bsa": "bisa",
    "sy": "saya",
    "aku": "saya",
    "gw": "saya",
    "min": "admin",
    "lbr": "lembar",
    "fto": "foto",
    "msh": "masih",
    "rb": "ribu",
    "k": "ribu",
    "klo": "kalau",
    "kl": "kalau",
    "kalo": "kalau",
    "aja": "saja",
    "aj": "saja",
    "sm": "sama",
    "trf": "transfer",
    "tf": "transfer",
    "dp": "uang muka",
    "wa": "whatsapp",
    "ig": "instagram",
    "qr": "kode qr",
}

# Preserve domain-critical words; only remove minimal filler particles if needed.
# Per README: stopword removal is avoided/minimal so "strip" and "harga" are kept.
FILLER_TOKENS = {"nih", "sih", "dong", "deh", "ya", "yuk", "kok"}


def normalize_slang(tokens: List[str]) -> List[str]:
    """Normalize informal Indonesian tokens using SLANG_MAP."""
    return [SLANG_MAP.get(tok, tok) for tok in tokens]


def preprocess_text(text: str, remove_fillers: bool = False) -> str:
    """Apply lowercasing, punctuation cleanup, slang normalization, and tokenization."""
    if not isinstance(text, str):
        return ""

    # 1. Lowercasing
    cleaned = text.lower().strip()

    # 2. Keep alphanumeric & spaces, replace punctuation with space
    # Preserve '2x6' or '4r' as single tokens
    cleaned = re.sub(r"[^a-z0-9\s]", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()

    if not cleaned:
        return ""

    # 3. Tokenization
    tokens = cleaned.split(" ")

    # 4. Informal word normalization
    tokens = normalize_slang(tokens)

    # 5. Optional minimal filler removal (never removes domain keywords)
    if remove_fillers:
        tokens = [t for t in tokens if t not in FILLER_TOKENS]

    return " ".join(tokens)
