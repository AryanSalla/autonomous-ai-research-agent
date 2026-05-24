import asyncio
import httpx
from bs4 import BeautifulSoup
import re

HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; ResearchBot/1.0; +https://researchagent.ai)",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
}

SKIP_DOMAINS = {"youtube.com", "twitter.com", "x.com", "instagram.com", "facebook.com", "tiktok.com"}


async def scrape_url(url: str, max_chars: int = 4000) -> str:
    if not url or not url.startswith("http"):
        return ""

    # Skip unsupported domains
    for domain in SKIP_DOMAINS:
        if domain in url:
            return ""

    try:
        async with httpx.AsyncClient(
            timeout=10.0,
            follow_redirects=True,
            headers=HEADERS,
        ) as client:
            response = await client.get(url)
            if response.status_code != 200:
                return ""
            content_type = response.headers.get("content-type", "")
            if "html" not in content_type:
                return ""

        soup = BeautifulSoup(response.text, "html.parser")

        # Remove noise
        for tag in soup(["script", "style", "nav", "footer", "header", "aside", "form", "iframe", "noscript"]):
            tag.decompose()

        # Try to get main content
        main = (
            soup.find("main") or
            soup.find("article") or
            soup.find(id=re.compile(r"content|main|article", re.I)) or
            soup.find(class_=re.compile(r"content|article|post|entry", re.I)) or
            soup.find("body")
        )

        if main:
            text = main.get_text(separator="\n", strip=True)
        else:
            text = soup.get_text(separator="\n", strip=True)

        # Clean whitespace
        lines = [line.strip() for line in text.split("\n") if line.strip() and len(line.strip()) > 20]
        cleaned = "\n".join(lines)

        return cleaned[:max_chars]

    except Exception as e:
        return ""
