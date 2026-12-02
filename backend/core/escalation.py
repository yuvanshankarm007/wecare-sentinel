"""Clinician escalation and review queue store.
"""
from __future__ import annotations

import json
from pathlib import Path
from ..config import DATA_DIR
from ..schemas import QAResponse

QUEUE_FILE = DATA_DIR / "escalation_queue.json"


def enqueue(item: QAResponse) -> None:
    queue = load_queue()
    # Avoid duplicate question entries
    if not any(q.id == item.id for q in queue):
        queue.insert(0, item)
        _save(queue)


def load_queue() -> list[QAResponse]:
    if not QUEUE_FILE.exists():
        return []
    try:
        raw = json.loads(QUEUE_FILE.read_text(encoding="utf-8"))
        return [QAResponse(**item) for item in raw]
    except Exception:
        return []


def approve_item(
    item_id: str,
    approved_text: str,
    doctor_name: str = "Dr. Sarah Lin, MD",
    doctor_npi: str = "1849201948",
) -> QAResponse | None:
    queue = load_queue()
    target: QAResponse | None = None

    for item in queue:
        if item.id == item_id:
            item.clinician_status = "approved_by_doctor"
            item.answer_text = f"🩺 [Physician Clarification from {doctor_name}]:\n{approved_text}"
            item.escalate = False
            item.doctor_notes = f"Approved by {doctor_name} (NPI: {doctor_npi})"
            target = item
            break

    if target:
        _save(queue)
    return target


def _save(queue: list[QAResponse]) -> None:
    QUEUE_FILE.write_text(
        json.dumps([q.model_dump() for q in queue], indent=2),
        encoding="utf-8",
    )
