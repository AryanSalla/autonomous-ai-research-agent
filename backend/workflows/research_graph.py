import asyncio
import json
from typing import AsyncGenerator
from datetime import datetime

from agents.planner import run_planner
from agents.researcher import run_researcher
from agents.summarizer import run_summarizer
from agents.fact_checker import run_fact_checker
from agents.writer import run_writer, run_followup_writer
from database import save_message, get_messages


async def run_research_workflow(
    topic: str,
    session_id: str,
    follow_up: bool = False,
) -> AsyncGenerator[dict, None]:
    """Main research workflow generator - yields SSE-compatible chunks."""

    # Load conversation history
    conversation_history = await get_messages(session_id)

    # Step 1: Planning
    yield {"type": "status", "stage": "planning", "content": "🧠 Analyzing research topic and creating plan..."}

    try:
        subtasks = await run_planner(topic, follow_up=follow_up, conversation_history=conversation_history)
    except Exception as e:
        yield {"type": "error", "content": f"Planning failed: {str(e)}"}
        return

    yield {
        "type": "plan",
        "stage": "planning",
        "content": f"📋 Research plan created with {len(subtasks)} subtasks",
        "subtasks": subtasks,
    }

    # Step 2: Research
    yield {"type": "status", "stage": "researching", "content": "🔍 Searching the web for information..."}

    try:
        search_results, scraped_contents = await run_researcher(subtasks)
    except Exception as e:
        yield {"type": "error", "content": f"Research failed: {str(e)}"}
        return

    # Extract sources
    sources = []
    seen = set()
    for r in search_results:
        url = r.get("url", "")
        if url and url not in seen and url != "https://tavily.com":
            seen.add(url)
            sources.append({
                "title": r.get("title", url),
                "url": url,
                "snippet": r.get("content", "")[:200],
                "relevance_score": r.get("score", 0.5),
            })

    yield {
        "type": "sources",
        "stage": "researching",
        "content": f"✅ Found {len(search_results)} results from {len(sources)} sources",
        "sources": sources[:10],
    }

    # Step 3: Summarizing
    yield {"type": "status", "stage": "summarizing", "content": "📝 Synthesizing and summarizing findings..."}

    try:
        summaries = await run_summarizer(topic, search_results, scraped_contents)
    except Exception as e:
        yield {"type": "error", "content": f"Summarization failed: {str(e)}"}
        return

    yield {"type": "status", "stage": "summarizing", "content": f"✅ Generated {len(summaries)} research summaries"}

    # Step 4: Fact Checking
    yield {"type": "status", "stage": "fact_checking", "content": "🔎 Fact-checking and verifying consistency..."}

    try:
        fact_notes = await run_fact_checker(topic, summaries)
    except Exception as e:
        fact_notes = []

    yield {"type": "status", "stage": "fact_checking", "content": "✅ Fact-check complete"}

    # Step 5: Write Report
    yield {"type": "status", "stage": "writing", "content": "✍️ Generating comprehensive research report..."}

    try:
        if follow_up:
            report = await run_followup_writer(topic, conversation_history, search_results, summaries)
        else:
            report = await run_writer(topic, subtasks, summaries, fact_notes, sources)
    except Exception as e:
        yield {"type": "error", "content": f"Report generation failed: {str(e)}"}
        return

    # Save to DB
    await save_message(
        session_id,
        "assistant",
        report[:500] + "..." if len(report) > 500 else report,
        report=report,
        sources=sources[:10],
    )

    yield {
        "type": "report",
        "stage": "complete",
        "content": report,
        "sources": sources[:10],
        "metadata": {
            "subtasks": subtasks,
            "sources_count": len(sources),
            "generated_at": datetime.utcnow().isoformat(),
        },
    }

    yield {"type": "done", "stage": "complete", "content": "Research complete!"}
