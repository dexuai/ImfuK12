# 德旭AI·老傅陪读助手 - 后端服务

基于 FastAPI 的 AI 陪读助手后端服务。

## 技术栈

- Python 3.11+
- FastAPI
- OpenAI API (Whisper + GPT-4)
- Neo4j (知识图谱)
- PostgreSQL (用户数据)

## 快速开始

```bash
# 安装依赖
pip install -r requirements.txt

# 启动开发服务器
uvicorn app.main:app --reload --port 8000
```

## 项目结构

```
backend/
├── app/
│   ├── main.py           # FastAPI 入口
│   ├── api/              # API 路由
│   ├── core/             # 核心配置
│   ├── services/         # 业务逻辑
│   │   ├── asr.py        # 语音识别服务
│   │   ├── llm.py        # LLM 对话服务
│   │   └── knowledge.py  # 知识图谱服务
│   ├── prompts/          # Prompt 模板
│   └── models/           # 数据模型
├── requirements.txt
└── .env.example
```
