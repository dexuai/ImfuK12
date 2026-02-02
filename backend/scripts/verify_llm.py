import asyncio
import os
import sys

# 添加父目录到 path 以便导入 app 模块
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.llm import generate_laofu_feedback
from app.core.config import settings

async def main():
    print(f"正在检查 LLM 配置...")
    print(f"API Key: {'*' * 5 + settings.openai_api_key[-4:] if settings.openai_api_key else '未配置'}")
    print(f"Base URL: {settings.openai_base_url}")
    
    if not settings.openai_api_key or "sk-your-api-key" in settings.openai_api_key:
        print("❌ 错误: 请先在 .env 文件中配置 OPENAI_API_KEY")
        return

    print("\n正在测试老傅对话生成...")
    try:
        # 模拟数据
        feedback = await generate_laofu_feedback(
            topic="一元二次方程",
            transcript="一元二次方程就是含有一个未知数，并且未知数的最高次数是2的整式方程。",
            knowledge_points=[
                {"name": "未知数个数", "mastery_level": 1.0, "is_mentioned": True, "is_correct": True},
                {"name": "最高次数", "mastery_level": 1.0, "is_mentioned": True, "is_correct": True},
                {"name": "整式方程", "mastery_level": 0.8, "is_mentioned": True, "is_correct": True}
            ],
            coverage_rate=0.9,
            logic_score=0.9
        )
        print("\n✅ 测试成功！老傅的反馈如下：\n")
        print("="*50)
        print(feedback)
        print("="*50)
    except Exception as e:
        print(f"\n❌ 测试失败: {str(e)}")

if __name__ == "__main__":
    asyncio.run(main())
