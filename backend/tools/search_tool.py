import os
import asyncio
import httpx
from typing import Optional

TAVILY_API_KEY = os.getenv("TAVILY_API_KEY", "")
TAVILY_URL = "https://api.tavily.com/search"


async def tavily_search(query: str, max_results: int = 5) -> list[dict]:
    if not TAVILY_API_KEY:
        return await _fallback_search(query)

    payload = {
        "api_key": TAVILY_API_KEY,
        "query": query,
        "search_depth": "advanced",
        "include_answer": True,
        "include_raw_content": False,
        "max_results": max_results,
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(TAVILY_URL, json=payload)
            response.raise_for_status()
            data = response.json()

        results = []
        for r in data.get("results", []):
            results.append({
                "title": r.get("title", ""),
                "url": r.get("url", ""),
                "content": r.get("content", ""),
                "score": r.get("score", 0.0),
            })

        # Include Tavily's synthesized answer as first result if available
        if data.get("answer"):
            results.insert(0, {
                "title": "Tavily AI Answer",
                "url": "https://tavily.com",
                "content": data["answer"],
                "score": 1.0,
            })

        return results

    except Exception as e:
        print(f"Tavily search error: {e}")
        return await _fallback_search(query)


async def _fallback_search(query: str) -> list[dict]:
    """DuckDuckGo fallback when Tavily is unavailable."""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                "https://api.duckduckgo.com/",
                params={"q": query, "format": "json", "no_redirect": 1, "no_html": 1},
                headers={"User-Agent": "ResearchAgent/1.0"},
            )
            data = resp.json()

        results = []
        for topic in data.get("RelatedTopics", [])[:5]:
            if isinstance(topic, dict) and topic.get("Text"):
                results.append({
                    "title": topic.get("Text", "")[:80],
                    "url": topic.get("FirstURL", ""),
                    "content": topic.get("Text", ""),
                    "score": 0.5,
                })

        if data.get("AbstractText"):
            results.insert(0, {
                "title": data.get("Heading", query),
                "url": data.get("AbstractURL", ""),
                "content": data["AbstractText"],
                "score": 0.9,
            })

        return results
    except Exception:
        return []
