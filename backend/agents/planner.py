import os
import json
from pathlib import Path
from dotenv import load_dotenv
from groq import Groq

# Load environment variables from backend/.env
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

# Debug check
print("GROQ_API_KEY =", os.getenv("GROQ_API_KEY"))

# Initialize Groq client
# client = Groq(
#     api_key=os.getenv("GROQ_API_KEY")
# )
client = Groq(
    api_key="gsk_*********
)

# Model configuration
MODEL = os.getenv(
    "GROQ_MODEL",
    "llama-3.3-70b-versatile"
)


async def run_planner(
    topic: str,
    follow_up: bool = False,
    conversation_history: list = None
) -> list[str]:

    history_context = ""

    if follow_up and conversation_history:
        history_context = "\n\nConversation history:\n"

        history_context += "\n".join(
            f"{msg['role'].upper()}: {msg['content'][:300]}"
            for msg in conversation_history[-4:]
        )

    prompt = f"""
You are an expert AI research planning agent.

Your task is to break a research topic into 3 to 5 focused search subtasks.

Topic:
{topic}

{history_context}

Instructions:
- Cover different aspects of the topic
- Make each subtask specific
- Include technical, historical, practical, and future aspects if relevant
- Return ONLY valid JSON
- Do NOT include markdown
- Do NOT explain anything

Example Output:
[
  "History of artificial intelligence",
  "Applications of AI in healthcare",
  "Latest advancements in generative AI",
  "Ethical concerns in AI systems"
]
"""

    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.3,
            max_tokens=500,
        )

        text = response.choices[0].message.content.strip()

        # Extract JSON array safely
        start = text.find("[")
        end = text.rfind("]") + 1

        if start != -1 and end > start:
            json_text = text[start:end]

            subtasks = json.loads(json_text)

            if isinstance(subtasks, list):
                return subtasks[:5]

    except Exception as e:
        print("Planner Error:", str(e))

    # Fallback tasks
    return [
        topic,
        f"{topic} overview",
        f"{topic} latest developments",
        f"{topic} future trends",
        f"{topic} challenges and opportunities"
    ]