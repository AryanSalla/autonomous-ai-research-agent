import os
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

async def run_summarizer(topic: str, search_results: list[dict], scraped_contents: list[dict]) -> list[str]:
    from groq import Groq
    print("GROQ_API_KEY =", os.getenv("GROQ_API_KEY"))
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    summaries = []

    snippets = "\n\n".join(
        f"Source: {r.get('url', 'Unknown')}\nTitle: {r.get('title', '')}\nSnippet: {r.get('content', r.get('snippet', ''))}"
        for r in search_results[:10]
    )

    if snippets:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[{
                "role": "user",
                "content": f"""Summarize key findings from these search results about "{topic}".
Focus on facts, statistics, and insights. Be concise but comprehensive.

{snippets}

Provide a structured summary with key points."""
            }],
            temperature=0.2,
            max_tokens=1500,
        )
        summaries.append(response.choices[0].message.content.strip())

    if scraped_contents:
        scraped_text = "\n\n---\n\n".join(
            f"URL: {c['url']}\n{c['content']}"
            for c in scraped_contents[:4]
        )

        response = client.chat.completions.create(
            model=MODEL,
            messages=[{
                "role": "user",
                "content": f"""Extract and summarize the most relevant information about "{topic}" from these web pages.
Identify key insights, data points, and expert opinions.

{scraped_text[:6000]}

Provide a detailed summary organized by themes."""
            }],
            temperature=0.2,
            max_tokens=2000,
        )
        summaries.append(response.choices[0].message.content.strip())

    return summaries