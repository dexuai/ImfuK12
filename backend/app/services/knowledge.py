"""
知识点提取与评估服务
"""
import json
from typing import Dict, List
from openai import AsyncOpenAI
from app.core.config import settings


KNOWLEDGE_EXTRACTION_PROMPT = """你是一个初中数学知识点分析专家。请分析以下学生对知识点的讲解，提取并评估相关知识点。

## 任务
1. 识别学生讲解中提到的所有数学知识点
2. 评估每个知识点的掌握程度
3. 判断讲解逻辑是否清晰完整

## 输出格式（JSON）
```json
{
    "points": [
        {
            "name": "知识点名称",
            "mastery_level": 0.8,  // 0-1 掌握度
            "is_mentioned": true,  // 是否提及
            "is_correct": true     // 理解是否正确
        }
    ],
    "coverage_rate": 0.75,  // 相对于主题的覆盖率
    "logic_score": 0.8,     // 逻辑清晰度得分
    "missing_points": ["遗漏的关键点1", "遗漏的关键点2"],
    "misconceptions": ["错误理解1"]
}
```

## 学生讲解主题
{topic}

## 学生讲解内容
{transcript}

请严格按照 JSON 格式输出分析结果："""


async def extract_knowledge_points(topic: str, transcript: str) -> Dict:
    """
    从学生讲解中提取知识点并评估
    
    Args:
        topic: 讲解主题
        transcript: 学生讲解文本
    
    Returns:
        包含知识点列表、覆盖率、逻辑得分的字典
    """
    client = AsyncOpenAI(
        api_key=settings.openai_api_key,
        base_url=settings.openai_base_url
    )
    
    prompt = KNOWLEDGE_EXTRACTION_PROMPT.format(
        topic=topic,
        transcript=transcript
    )
    
    response = await client.chat.completions.create(
        model="qwen-plus",
        messages=[
            {"role": "user", "content": prompt}
        ],
        temperature=0.3,  # 低温度保证结果稳定
        max_tokens=1000
    )
    
    # 解析 JSON 响应
    content = response.choices[0].message.content
    
    # 尝试提取 JSON
    try:
        # 处理可能的 markdown 代码块
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
        
        result = json.loads(content.strip())
        
        # 确保必要字段存在
        if "points" not in result:
            result["points"] = []
        if "coverage_rate" not in result:
            result["coverage_rate"] = 0.0
        if "logic_score" not in result:
            result["logic_score"] = 0.0
            
    except json.JSONDecodeError:
        # 返回默认结构
        result = {
            "points": [],
            "coverage_rate": 0.0,
            "logic_score": 0.0,
            "missing_points": [],
            "misconceptions": []
        }
    
    return result
