from functools import lru_cache
import os
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(PROJECT_ROOT / ".env.local", BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    voyage_secret_key: str = "dev-only-change-me-voyage-secret-key"
    voyage_db_path: str = str(BACKEND_DIR / "voyage.db")
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    token_ttl_seconds: int = 60 * 60 * 24 * 7  # 7 days

    # Optional LangSmith tracing (free tier supported)
    langsmith_tracing: bool = False
    langsmith_api_key: str = ""
    langsmith_project: str = "voyage-2.0"
    langsmith_endpoint: str = "https://api.smith.langchain.com"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def is_langsmith_active(self) -> bool:
        return bool(
            self.langsmith_tracing
            and self.langsmith_api_key
            and self.langsmith_api_key != "your_langsmith_api_key_here"
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()


def configure_langsmith() -> None:
    """Export LangSmith env vars so LangGraph & @traceable auto-report traces."""
    s = get_settings()
    if s.is_langsmith_active:
        os.environ["LANGSMITH_TRACING"] = "true"
        os.environ["LANGSMITH_API_KEY"] = s.langsmith_api_key
        os.environ["LANGSMITH_PROJECT"] = s.langsmith_project
        os.environ["LANGSMITH_ENDPOINT"] = s.langsmith_endpoint
    else:
        os.environ["LANGSMITH_TRACING"] = "false"
