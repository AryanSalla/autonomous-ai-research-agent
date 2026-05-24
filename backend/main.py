import os
import uuid
from dotenv import load_dotenv
load_dotenv()
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, FileResponse
from pydantic import BaseModel
from typing import Optional
import json
import asyncio

from database import init_db, save_session, get_sessions, get_session, save_message, get_messages
from workflows.research_graph import run_research_workflow
from tools.pdf_export import export_report_pdf

load_dotenv()

app = FastAPI(title="Autonomous AI Research Agent", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await init_db()


class ResearchRequest(BaseModel):
    topic: str
    session_id: Optional[str] = None
    follow_up: Optional[bool] = False


class FollowUpRequest(BaseModel):
    session_id: str
    question: str


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/sessions")
async def list_sessions():
    sessions = await get_sessions()
    return {"sessions": sessions}


@app.get("/sessions/{session_id}")
async def get_session_detail(session_id: str):
    session = await get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    messages = await get_messages(session_id)
    return {"session": session, "messages": messages}


@app.post("/research")
async def start_research(req: ResearchRequest):
    session_id = req.session_id or str(uuid.uuid4())

    async def event_stream():
        try:
            await save_session(session_id, req.topic)
            await save_message(session_id, "user", req.topic)

            async for chunk in run_research_workflow(req.topic, session_id):
                yield f"data: {json.dumps(chunk)}\n\n"
                await asyncio.sleep(0)

        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'content': str(e)})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.post("/followup")
async def follow_up(req: FollowUpRequest):
    session = await get_session(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    async def event_stream():
        try:
            await save_message(req.session_id, "user", req.question)
            async for chunk in run_research_workflow(
                req.question, req.session_id, follow_up=True
            ):
                yield f"data: {json.dumps(chunk)}\n\n"
                await asyncio.sleep(0)
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'content': str(e)})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.get("/export/{session_id}")
async def export_pdf(session_id: str):
    session = await get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    messages = await get_messages(session_id)

    report_content = None
    for msg in reversed(messages):
        if msg.get("role") == "assistant" and msg.get("report"):
            report_content = msg["report"]
            break

    if not report_content:
        raise HTTPException(status_code=404, detail="No report found for this session")

    pdf_path = await export_report_pdf(session_id, session["topic"], report_content)
    return FileResponse(pdf_path, media_type="application/pdf", filename=f"research_{session_id[:8]}.pdf")


@app.delete("/sessions/{session_id}")
async def delete_session(session_id: str):
    from database import delete_session as db_delete
    await db_delete(session_id)
    return {"status": "deleted"}
