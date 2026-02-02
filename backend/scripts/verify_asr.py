import asyncio
import os
import sys

# 添加父目录到 path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.asr import transcribe_audio
from app.core.config import settings

async def main():
    print(f"正在检查 ASR 配置...")
    print(f"API Key: {'*' * 5 + settings.openai_api_key[-4:] if settings.openai_api_key else '未配置'}")
    
    if not settings.openai_api_key or "sk-your-api-key" in settings.openai_api_key:
        print("❌ 错误: 请先在 .env 文件中配置 OPENAI_API_KEY")
        return

    # 检查测试文件
    test_file = os.path.join(os.path.dirname(__file__), "test.mp3")
    if not os.path.exists(test_file):
        print(f"⚠️ 提示: 未找到测试音频文件 {test_file}")
        print("请放一个 test.mp3 到 scripts 目录下再运行此脚本")
        return

    print("\n正在测试语音识别...")
    try:
        with open(test_file, "rb") as f:
            content = f.read()
            
        transcript = await transcribe_audio(content, "test.mp3")
        print("\n✅ 识别成功！结果如下：\n")
        print("-" * 20)
        print(transcript)
        print("-" * 20)
    except Exception as e:
        print(f"\n❌ 测试失败: {str(e)}")

if __name__ == "__main__":
    asyncio.run(main())
