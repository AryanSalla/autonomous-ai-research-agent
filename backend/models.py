from pydantic import BaseModel
from typing import List, Optional, Any
from datetime import datetime


class Source(BaseModel):
    title: str
    url: str
    snippet: str
    relevance_score: Optional[float] = None


class ResearchState(BaseModel):
    session_id: str
    topic: str
    subtasks: List[str] = []
    search_results: List[dict] = []
    scraped_content: List[dict] = []
    summaries: List[str] = []
    fact_check_notes: List[str] = []
    final_report: Optional[str] = None
    sources: List[Source] = []
    error: Optional[str] = None
    follow_up: bool = False
    conversation_history: List[dict] = []


class ReportSection(BaseModel):
    title: str
    content: str


class FullReport(BaseModel):
    title: str
    executive_summary: str
    sections: List[ReportSection]
    conclusion: str
    sources: List[Source]
    generated_at: str


class SessionSummary(BaseModel):
    id: str
    topic: str
    created_at: str
    updated_at: str


class Message(BaseModel):
    id: int
    session_id: str
    role: str
    content: str
    report: Optional[str] = None
    sources: Optional[List[Source]] = None
    created_at: str
