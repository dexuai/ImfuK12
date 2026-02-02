# 德旭AI·老傅陪读助手 (ImfuK12)

> 老傅陪读，让孩子像工程师一样思考。

基于费曼学习法的AI辅导系统，通过语音讲解检测帮助学生发现知识盲区。

## 项目结构

```
ImfuK12/
├── backend/           # Python FastAPI 后端
│   ├── app/
│   │   ├── api/       # API 路由
│   │   ├── services/  # 业务服务 (ASR, LLM, 知识点提取)
│   │   └── prompts/   # 老傅人设 Prompt
│   └── scripts/       # 验证脚本
├── miniprogram/       # Taro React 微信小程序
│   └── src/
│       ├── pages/     # 页面组件
│       └── services/  # API 调用
└── docs/              # 文档
```

## 核心功能

- 🎙️ **费曼学习法录音** - 用自己的话讲解知识点
- 🤖 **AI自动转写** - 阿里云 DashScope Paraformer
- 📊 **知识点评估** - LLM 分析掌握程度
- 💬 **老傅反馈** - 苏格拉底式引导反馈

## 快速开始

### 后端

```bash
cd backend
python -m venv venv
.\venv\Scripts\activate  # Windows
pip install -r requirements.txt
cp .env.example .env     # 配置 API Key
uvicorn app.main:app --reload --port 8000
```

### 前端

```bash
cd miniprogram
npm install
npm run build:weapp
# 用微信开发者工具打开 dist 目录
```

## 环境变量

```env
OPENAI_API_KEY=your_dashscope_api_key
OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

## API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/v1/feynman/upload-audio` | POST | 上传音频分析 |
| `/api/v1/feynman/free-upload` | POST | 自由录音模式（自动识别知识点）|
| `/api/v1/feynman/analyze-text` | POST | 文本分析 |

## 技术栈

- **后端**: Python FastAPI + 阿里云 DashScope (通义千问/Paraformer)
- **前端**: Taro 3.x + React 18
- **部署**: 腾讯云

## 开发进度

- [x] 后端基础架构
- [x] ASR 语音识别集成
- [x] LLM 老傅对话生成
- [x] 小程序 UI 开发
- [x] 用户配置功能
- [x] 自由录音模式
- [ ] 知识图谱可视化
- [ ] 用户认证

## License

MIT
