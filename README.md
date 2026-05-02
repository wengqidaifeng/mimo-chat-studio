# MiMo Chat Studio

> 基于 Xiaomi MiMo API 的全栈 AI 对话平台，支持流式对话、多模型切换、Markdown 渲染、深色模式。

## 项目简介

MiMo Chat Studio 是一个面向 **Xiaomi MiMo Orbit 百万亿 Token 创造者激励计划** 的全栈 AI 应用。它集成了 MiMo API，提供一个完整的、可用于生产的 AI 对话界面。

### 核心功能

- **流式对话** — 基于 SSE 的实时流式响应，打字机效果
- **多模型支持** — 支持 MiMo V2.5、GPT-4o、Claude 3.5 Sonnet 等模型切换
- **对话管理** — 创建、搜索、删除历史对话
- **Markdown 渲染** — 支持代码高亮、表格、引用、GFM 语法
- **深色模式** — 跟随系统或手动切换 Light/Dark 主题
- **响应式设计** — 适配桌面和移动端

### 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | React 18、TypeScript、TailwindCSS、Vite |
| **后端** | Node.js、Express、TypeScript |
| **AI 集成** | MiMo API (OpenAI 兼容)、流式 SSE |
| **渲染** | react-markdown、react-syntax-highlighter、remark-gfm |
| **图标** | Lucide React |

## 项目结构

```
├── client/                 # React 前端
│   ├── src/
│   │   ├── components/     # UI 组件
│   │   │   ├── ChatArea.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── MarkdownRenderer.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── services/       # API 层
│   │   │   └── api.ts
│   │   ├── types/          # 类型定义
│   │   │   └── index.ts
│   │   ├── App.tsx         # 主应用组件
│   │   ├── main.tsx        # 入口
│   │   └── index.css       # 全局样式 + Tailwind
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
├── server/                 # Express 后端
│   ├── src/
│   │   ├── routes/
│   │   │   └── conversations.ts  # 对话 API
│   │   ├── services/
│   │   │   ├── mimo.ts           # MiMo API 客户端
│   │   │   └── store.ts          # 对话存储
│   │   ├── middleware/
│   │   │   └── error.ts          # 错误处理
│   │   ├── types/
│   │   │   └── index.ts
│   │   └── index.ts              # 服务入口
│   └── package.json
├── .gitignore
└── README.md
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 1. 配置环境变量

```bash
cd server
cp .env.example .env
```

编辑 `server/.env`，填入你的 MiMo API Key：

```env
MIMO_API_KEY=your_mimo_api_key_here
MIMO_API_BASE=https://api.xiaomimimo.com/v1
MIMO_MODEL=mimo-v2.5
PORT=3001
```

### 2. 安装依赖

```bash
# 安装服务端依赖
cd server && npm install

# 安装客户端依赖
cd ../client && npm install
```

### 3. 启动开发服务

在 **两个终端** 中分别启动：

```bash
# 终端 1 — 启动后端 (端口 3001)
cd server
npm run dev

# 终端 2 — 启动前端 (端口 5173)
cd client
npm run dev
```

打开浏览器访问 `http://localhost:5173`

### 4. 构建生产版本

```bash
cd client && npm run build
cd ../server && npm run build && npm start
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/health` | 健康检查 |
| `GET` | `/api/conversations` | 获取对话列表 |
| `POST` | `/api/conversations` | 创建新对话 |
| `GET` | `/api/conversations/:id` | 获取对话详情 |
| `DELETE` | `/api/conversations/:id` | 删除对话 |
| `POST` | `/api/conversations/:id/chat` | 发送消息 (SSE 流式响应) |

### 流式响应格式

```
event: message
data: {"type":"content","content":"Hello"}

data: {"type":"done","messageId":"xxx","conversationId":"yyy"}
```

## 评估提交要点

本项目面向 **Xiaomi MiMo Orbit 百万亿 Token 创造者激励计划** 提交，突出以下亮点：

1. **MiMo API 深度集成** — 完整对接 Xiaomi MiMo API 的 Chat Completions 接口，支持流式输出
2. **工程完整性** — 前后端分离架构、TypeScript 全栈、清晰的项目结构
3. **用户体验** — 精美的 UI 设计、流畅的流式响应、深色模式支持
4. **可扩展性** — 支持多模型切换，可轻松接入其他模型提供商
5. **生产就绪** — 完整的错误处理、类型安全、响应式设计

## License

MIT
