"""Configuração central do Brandcast Flow."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    anthropic_api_key: str = ""
    secret_key: str = "brandcast-flow-intensidade-distorce-o-tempo"
    database_url: str = "sqlite:///./brandcast_flow.db"
    frontend_origin: str = "http://localhost:5173"

    access_token_expire_minutes: int = 60 * 24 * 7  # 7 dias
    algorithm: str = "HS256"


settings = Settings()
