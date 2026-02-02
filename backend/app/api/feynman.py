"""
费曼学习法 API 路由
录音检测与知识网络评估
"""
from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from pydantic import BaseModel
from typing import List, Optional

from app.services.asr import transcribe_audio
from app.services.llm import generate_laofu_feedback
from app.services.knowledge import extract_knowledge_points

router = APIRouter()


class FeynmanAnalysisRequest(BaseModel):
    """费曼分析请求"""
    topic: str  # 讲解的知识点主题
    transcript: str  # 讲解文本（如果已有转写结果）


class KnowledgePoint(BaseModel):
    """知识点"""
    name: str
    mastery_level: float  # 0-1 掌握度
    is_mentioned: bool
    is_correct: bool


class FeynmanAnalysisResponse(BaseModel):
    """费曼分析响应"""
    transcript: str  # 转写文本
    knowledge_points: List[KnowledgePoint]  # 知识点列表
    coverage_rate: float  # 覆盖率
    logic_score: float  # 逻辑得分
    laofu_feedback: str  # 老傅点评


@router.post("/upload-audio", response_model=dict)
async def upload_audio(
    topic: str = Form(...),
    audio: UploadFile = File(...)
):
    """
    上传音频进行费曼学习法分析
    
    - **topic**: 讲解的知识点主题（如"一元二次方程的解法"）
    - **audio**: 音频文件（支持 mp3, wav, m4a）
    """
    # 验证文件类型
    allowed_types = ["audio/mpeg", "audio/wav", "audio/x-m4a", "audio/mp4"]
    if audio.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"不支持的音频格式: {audio.content_type}"
        )
    
    # 读取音频内容
    audio_content = await audio.read()
    
    # Step 1: 语音转文字
    transcript = await transcribe_audio(audio_content, audio.filename)
    
    # Step 2: 提取知识点
    knowledge_result = await extract_knowledge_points(topic, transcript)
    
    # Step 3: 生成老傅反馈
    laofu_feedback = await generate_laofu_feedback(
        topic=topic,
        transcript=transcript,
        knowledge_points=knowledge_result["points"],
        coverage_rate=knowledge_result["coverage_rate"],
        logic_score=knowledge_result["logic_score"]
    )
    
    return {
        "transcript": transcript,
        "knowledge_points": knowledge_result["points"],
        "coverage_rate": knowledge_result["coverage_rate"],
        "logic_score": knowledge_result["logic_score"],
        "laofu_feedback": laofu_feedback
    }


@router.post("/analyze-text", response_model=FeynmanAnalysisResponse)
async def analyze_text(request: FeynmanAnalysisRequest):
    """
    分析已有的讲解文本
    
    适用于已经有转写结果或手动输入的场景
    """
    # Step 1: 提取知识点
    knowledge_result = await extract_knowledge_points(
        request.topic, 
        request.transcript
    )
    
    # Step 2: 生成老傅反馈
    laofu_feedback = await generate_laofu_feedback(
        topic=request.topic,
        transcript=request.transcript,
        knowledge_points=knowledge_result["points"],
        coverage_rate=knowledge_result["coverage_rate"],
        logic_score=knowledge_result["logic_score"]
    )
    
    return FeynmanAnalysisResponse(
        transcript=request.transcript,
        knowledge_points=[
            KnowledgePoint(**point) for point in knowledge_result["points"]
        ],
        coverage_rate=knowledge_result["coverage_rate"],
        logic_score=knowledge_result["logic_score"],
        laofu_feedback=laofu_feedback
    )


@router.post("/free-upload", response_model=dict)
async def free_upload(
    grade: str = Form(...),
    subject: str = Form(...),
    textbook: str = Form(...),
    audio: UploadFile = File(...)
):
    """
    自由录音模式 - LLM自动识别知识点
    
    用户无需预先选择知识点，直接录音讲解任意内容，
    系统会自动识别讲解的是什么知识点，并判断讲解是否透彻。
    
    - **grade**: 年级（如"九年级"）
    - **subject**: 科目（如"数学"）
    - **textbook**: 教材版本（如"人教版"）
    - **audio**: 音频文件（支持 mp3, wav, m4a）
    """
    # 验证文件类型
    allowed_types = ["audio/mpeg", "audio/wav", "audio/x-m4a", "audio/mp4"]
    if audio.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"不支持的音频格式: {audio.content_type}"
        )
    
    # 读取音频内容
    audio_content = await audio.read()
    
    # Step 1: 语音转文字
    transcript = await transcribe_audio(audio_content, audio.filename)
    
    # Step 2: 从讲解内容中自动识别知识点
    # 构建上下文信息
    context = f"年级: {grade}, 科目: {subject}, 教材版本: {textbook}"
    
    # 提取知识点（topic留空，让LLM自己识别）
    knowledge_result = await extract_knowledge_points(
        topic=f"[自动识别] {context}",
        transcript=transcript
    )
    
    # 从结果中推断主题
    detected_topic = "未识别到明确知识点"
    if knowledge_result.get("points") and len(knowledge_result["points"]) > 0:
        # 取掌握度最高的知识点作为主题
        sorted_points = sorted(
            knowledge_result["points"], 
            key=lambda x: x.get("mastery_level", 0), 
            reverse=True
        )
        detected_topic = sorted_points[0].get("name", "未知知识点")
    
    # Step 3: 生成老傅反馈
    laofu_feedback = await generate_laofu_feedback(
        topic=detected_topic,
        transcript=transcript,
        knowledge_points=knowledge_result["points"],
        coverage_rate=knowledge_result["coverage_rate"],
        logic_score=knowledge_result["logic_score"]
    )
    
    return {
        "detected_topic": detected_topic,
        "context": context,
        "transcript": transcript,
        "knowledge_points": knowledge_result["points"],
        "coverage_rate": knowledge_result["coverage_rate"],
        "logic_score": knowledge_result["logic_score"],
        "laofu_feedback": laofu_feedback
    }
