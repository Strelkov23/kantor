"""Reviewed teaching period for the institute's calendar collector."""
import json
from datetime import date
from pathlib import Path

CONFIG = json.loads(Path(__file__).with_name("semester.json").read_text(encoding="utf-8"))

def validate_semester(day):
    if not date.fromisoformat(CONFIG["start"]) <= day <= date.fromisoformat(CONFIG["end"]):
        raise ValueError("Outside reviewed semester. Verify group catalog and semester PDFs before updating ingest/semester.json.")

def group_url(group_id):
    return f"https://eg.timacad.ru/schedule/groups/?academic_year={CONFIG['academic_year']}&group={group_id}"
