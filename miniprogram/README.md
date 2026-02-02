# 德旭AI·老傅陪读助手 - 小程序前端

基于 Taro + React 的微信小程序前端。

## 技术栈

- Taro 3.x
- React 18
- TypeScript
- Ant Design Mobile (适配)

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式（微信小程序）
npm run dev:weapp

# 构建
npm run build:weapp
```

## 项目结构

```
miniprogram/
├── src/
│   ├── app.tsx           # 应用入口
│   ├── app.config.ts     # 应用配置
│   ├── pages/            # 页面
│   │   ├── index/        # 首页-选择知识点
│   │   ├── record/       # 录音页面
│   │   ├── result/       # 结果展示
│   │   └── history/      # 历史记录
│   ├── components/       # 组件
│   ├── services/         # API 服务
│   └── assets/           # 静态资源
├── package.json
└── config/               # Taro 配置
```

## 品牌色

- 科技蓝: #1890FF
- 深灰: #2F3542
- 明黄: #FFD43B
