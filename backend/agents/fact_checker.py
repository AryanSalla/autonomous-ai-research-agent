import os
from pathlib import Path
from dotenv import load_dotenv
from groq import Groq

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)


async def run_fact_checker(topic: str, summaries: list[str]) -> list[str]:
    from groq import Groq
    client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)
    MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    if not summaries:
        return []

    combined = "\n\n---\n\n".join(summaries)

    response = client.chat.completions.create(
        model=MODEL,
        messages=[{
            "role": "user",
            "content": f"""You are a fact-checking agent. Review these research summaries about "{topic}".

{combined[:5000]}

Your tasks:
1. Identify any contradictions or inconsistencies between sources
2. Flag claims that seem uncertain or need verification
3. Note consensus points across multiple sources
4. Assess overall reliability of the information

Provide structured fact-check notes."""
        }],
        temperature=0.1,
        max_tokens=1000,
    )

    return [response.choices[0].message.content.strip()]