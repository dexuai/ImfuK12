"""
语音识别服务 (ASR)
使用 阿里云 DashScope (通义听悟/SenseVoice)
"""
import os
import tempfile
import asyncio
import dashscope
from http import HTTPStatus
from app.core.config import settings


async def transcribe_audio(audio_content: bytes, filename: str) -> str:
    """
    将音频转换为文字
    使用 DashScope Paraformer
    """
    # 设置 API KEY
    dashscope.api_key = settings.openai_api_key
    
    # 获取文件扩展名
    ext = os.path.splitext(filename)[1] or '.mp3'
    
    # 使用临时文件，确保自动清理
    with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as f:
        temp_path = f.name
        f.write(audio_content)
    
    try:
        # 使用 asyncio.to_thread 避免阻塞事件循环
        result = await asyncio.to_thread(
            dashscope.audio.asr.Transcription.call,
            model='paraformer-v1',
            file_urls=[f"file://{os.path.abspath(temp_path)}"]
        )
        
        if result.status_code == HTTPStatus.OK:
            # 安全地提取文本
            output = result.output
            if output and len(output) > 0:
                first_result = output[0]
                if isinstance(first_result, dict) and 'sentences' in first_result:
                    return "".join([s.get('text', '') for s in first_result['sentences']])
                elif isinstance(first_result, dict) and 'text' in first_result:
                    return first_result['text']
            return "识别完成但无文本输出"
        else:
            return f"识别失败: {getattr(result, 'message', '未知错误')}"
            
    except Exception as e:
        return f"ASR Error: {str(e)}"
    finally:
        # 确保临时文件被删除
        if os.path.exists(temp_path):
            os.remove(temp_path)
