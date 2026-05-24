import os
from pathlib import Path
from dotenv import load_dotenv
from groq import Groq

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)


async def run_writer(topic, subtasks, summaries, fact_check_notes, sources) -> str:
    from groq import Groq
    client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)
    MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    combined_summaries = "\n\n---\n\n".join(summaries)
    fact_notes = "\n".join(fact_check_notes)
    source_list = "\n".join(
        f"- {s.get('title', s.get('url', ''))} ({s.get('url', '')})"
        for s in sources[:10]
    )

    prompt = f"""You are an expert research report writer. Generate a comprehensive, well-structured research report.

Topic: {topic}

Research Areas Covered:
{chr(10).join(f'- {t}' for t in subtasks)}

Research Summaries:
{combined_summaries[:7000]}

Fact-Check Notes:
{fact_notes[:1000]}

Sources:
{source_list}

Generate a COMPLETE research report in Markdown format with:
1. # Title
2. ## Executive Summary (2-3 paragraphs)
3. ## Key Findings (with sub-sections for each major area)
4. ## Analysis (deep dive into implications)
5. ## Data & Statistics (if available)
6. ## Expert Perspectives (if available)
7. ## Conclusion
8. ## Recommendations (actionable insights)

Use proper Markdown formatting. Be comprehensive, analytical, and insightful.
Cite sources inline where relevant as [Source Title](URL).
Minimum 800 words."""

    response = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4,
        max_tokens=4000,
    )

    return response.choices[0].message.content.strip()


async def run_followup_writer(question, conversation_history, search_results, summaries) -> str:
    from groq import Groq
    client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)
    MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    history_text = "\n".join(
        f"{m['role'].upper()}: {m['content'][:500]}"
        for m in conversation_history[-6:]
    )
    combined = "\n\n".join(summaries[:2])
    snippets = "\n".join(
        f"- {r.get('title','')}: {r.get('content', r.get('snippet',''))[:200]}"
        for r in search_results[:5]
    )

    prompt = f"""You are a research assistant. Answer the follow-up question based on conversation history and new research.

Conversation History:
{history_text}

New Research Findings:
{combined[:3000]}

Additional Sources:
{snippets}

Follow-up Question: {question}

Provide a thorough, insightful answer in Markdown format. Reference the previous research context where relevant."""

    response = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4,
        max_tokens=2000,
    )

    return response.choices[0].message.content.strip()