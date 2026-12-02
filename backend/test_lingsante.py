"""Unit tests for Ant Group LingSante local open-source healthcare AI integration.
"""
import pytest
from fastapi.testclient import TestClient
from backend.api import app
from backend.core.lingsante_runner import lingsante_engine


def test_lingsante_connection_and_metadata():
    info = lingsante_engine.check_connection()
    assert info["connected"] is True
    assert info["provider"] == "Ant Group (inclusionAI)"
    assert "LingSante" in info["model"]
    assert "Mixture-of-Experts" in lingsante_engine.architecture
    assert lingsante_engine.license == "MIT Open Source"
    assert lingsante_engine.context_window == 1_000_000


def test_lingsante_clinical_reasoning_warfarin_nsaid_intercept():
    prompt = "Patient on Warfarin 5mg daily. Can patient take Ibuprofen 600mg for joint pain?"
    res = lingsante_engine.generate_clinical_reasoning(prompt)
    
    assert res["provider"] == "Ant Group (inclusionAI)"
    assert "DO NOT TAKE IBUPROFEN" in res["text"] or "bleeding" in res["text"].lower()
    assert "<think>" in res["text"]
    assert "Ant Group LingSante" in res["text"]


def test_lingsante_api_status_endpoint():
    client = TestClient(app)
    res = client.get("/api/lingsante/status")
    assert res.status_code == 200
    data = res.json()
    assert data["connected"] is True
    assert data["provider"] == "Ant Group (inclusionAI)"
    assert "LingSante" in data["model"]
