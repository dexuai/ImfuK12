"""
LLM 对话服务 - 老傅人设
生成符合老傅风格的反馈
"""
import json
from typing import List, Dict
from openai import AsyncOpenAI
from app.core.config import settings
from app.prompts.laofu_system import LAOFU_SYSTEM_PROMPT
from app.prompts.feedback_templates import get_feedback_prompt


async def generate_laofu_feedback(
    topic: str,
    transcript: str,
    knowledge_points: List[Dict],
    coverage_rate: float,
    logic_score: float
) -> str:
    """
    生成老傅风格的反馈
    
    Args:
        topic: 讲解主题
        transcript: 学生讲解文本
        knowledge_points: 知识点列表
        coverage_rate: 覆盖率 (0-1)
        logic_score: 逻辑得分 (0-1)
    
    Returns:
        老傅风格的反馈文本
    """
    client = AsyncOpenAI(
        api_key=settings.openai_api_key,
        base_url=settings.openai_base_url
    )
    
    # 构建用户消息
    user_message = get_feedback_prompt(
        topic=topic,
        transcript=transcript,
        knowledge_points=knowledge_points,
        coverage_rate=coverage_rate,
        logic_score=logic_score
    )
    
    response = await client.chat.completions.create(
        model="qwen-plus",
        messages=[
            {"role": "system", "content": LAOFU_SYSTEM_PROMPT},
            {"role": "user", "content": user_message}
        ],
        temperature=0.7,
        max_tokens=500
    )
    
    return response.choices[0].message.content
