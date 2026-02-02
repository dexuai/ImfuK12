"""
应用配置
"""
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """应用配置类"""
    
    # OpenAI
    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    
    # 数据库
    database_url: str = "postgresql+asyncpg://user:password@localhost:5432/laofu_db"
    neo4j_uri: str = "bolt://localhost:7687"
    neo4j_user: str = "neo4j"
    neo4j_password: str = ""
    
    # 应用
    app_env: str = "development"
    debug: bool = True
    
    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
