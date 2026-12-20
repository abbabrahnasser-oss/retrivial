import os
from pathlib import Path

import yaml
from dotenv import load_dotenv
from openai import OpenAI

RACINE = Path(__file__).resolve().parents[2]
load_dotenv(RACINE / ".env")


class LLMClient:
    def __init__(self, config_path: Path = RACINE / "config.yaml"):
        cfg = yaml.safe_load(config_path.read_text(encoding="utf-8"))["llm"]
        p = cfg["providers"][cfg["provider"]]

        cle = os.getenv(p["api_key_env"])
        if not cle:
            raise ValueError(f"Clé manquante : {p['api_key_env']} n'est pas définie dans .env")

        self.client = OpenAI(api_key=cle, base_url=p["base_url"])
        self.model = p["model"]
        self.temperature = cfg["temperature"]

    def generate(self, system: str, user: str) -> str:
        reponse = self.client.chat.completions.create(
            model=self.model,
            temperature=self.temperature,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
        )
        return reponse.choices[0].message.content