import os
import asyncio
from tools.search_tool import tavily_search
from tools.scraper import scrape_url


async def run_researcher(subtasks: list[str]) -> tuple[list[dict], list[dict]]:
    all_search_results = []
    scraped_contents = []
    seen_urls = set()

    # Run searches for each subtask
    search_tasks = [tavily_search(task) for task in subtasks]
    results_list = await asyncio.gather(*search_tasks, return_exceptions=True)

    for results in results_list:
        if isinstance(results, Exception):
            continue
        for r in results:
            url = r.get("url", "")
            if url and url not in seen_urls:
                seen_urls.add(url)
                all_search_results.append(r)

    # Scrape top URLs (limit to avoid rate limits)
    top_urls = [r["url"] for r in all_search_results[:6] if r.get("url")]
    scrape_tasks = [scrape_url(url) for url in top_urls]
    scraped_list = await asyncio.gather(*scrape_tasks, return_exceptions=True)

    for i, content in enumerate(scraped_list):
        if isinstance(content, Exception) or not content:
            continue
        scraped_contents.append({
            "url": top_urls[i],
            "content": content[:3000],  # Limit content size
        })

    return all_search_results, scraped_contents
