from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Aiventra"
    environment: str = "development"
    debug: bool = True

    database_url: str = "postgresql+psycopg://aiventra:aiventra@localhost:5432/aiventra"

    jwt_secret_key: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    groq_api_key: str = ""
    groq_primary_model: str = "llama-3.1-8b-instant"
    groq_context_model: str = "llama-3.3-70b-versatile"

    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:3000"]

    max_upload_size_mb: int = 10
    upload_dir: str = "./uploads"


@lru_cache
def get_settings() -> Settings:
    return Settings()
