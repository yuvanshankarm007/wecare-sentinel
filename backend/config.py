"""Runtime configuration for WeCare Sentinel.

Supports live OpenAI/Gemini/Groq/vLLM endpoints or instant zero-config SAMPLE_MODE.
"""
from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from project root or backend folder
ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")
load_dotenv(Path(__file__).resolve().parent / ".env")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "").rstrip("/") or None
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

# Ant Group Open-Source Healthcare Model Configuration (LingSante family)
LING_SANTE_LOCAL_URL = os.getenv("LING_SANTE_LOCAL_URL", "http://127.0.0.1:11434/v1")
LING_SANTE_MODEL = os.getenv("LING_SANTE_MODEL", "inclusionAI/LingSante-3.1-air-VL")
ACTIVE_MODEL_PROVIDER = os.getenv("ACTIVE_MODEL_PROVIDER", "lingsante")

# SAMPLE_MODE is true if no key is supplied or explicitly enabled
SAMPLE_MODE = os.getenv("SAMPLE_MODE", "").lower() in ("true", "1", "yes") or not OPENAI_API_KEY

DATA_DIR = ROOT_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)
