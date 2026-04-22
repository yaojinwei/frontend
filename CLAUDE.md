# CLAUDE.md

This file provides guidance to Claude (claude.ai/code) when working with code in this repository.

## 项目说明

本目录（`frontend/`）是应龙智慧用电监控 App 的前端开发主目录，对接 ThingsBoard IoT 平台后端。

- `projects/` — 扣子生成的 App 原型，**禁止修改**
- `thingsboard/` — ThingsBoard 系统源码，**禁止修改**
- `frontend/` — 本项目唯一开发目录，所有代码均在此编写

## 技术栈

- **框架**：uni-app（Vue 3 Composition API + TypeScript + Vite）
- **后端**：ThingsBoard REST API（JWT 鉴权 + ApiKey 鉴权两种模式）
- **样式**：uni.scss，全局背景色 `#F5F7FA`
- **包管理**：pnpm

## 常用命令

```bash
pnpm install          # 安装依赖
pnpm dev:h5           # H5 开发模式
pnpm dev:mp-weixin    # 微信小程序开发模式
pnpm build:h5         # H5 构建
pnpm build:mp-weixin  # 微信小程序构建
```

## 目录结构

```
frontend/
├── config/
│   ├── app-config.ts        # 全局配置（ThingsBoard 地址、Storage Key）
│   └── local.ts             # 本地覆盖配置（不提交，参考 local.example.ts）
├── pages/                   # 页面（与 pages.json 路由对应）
├── services/                # ThingsBoard API 封装
├── utils/
│   └── http.ts              # 统一请求封装（基于 uni.request）
├── types/
│   ├── api.ts               # 请求/响应通用类型
│   └── thingsboard.ts       # ThingsBoard 数据模型类型
├── pages.json               # 路由及 TabBar 配置
├── App.vue                  # 根组件
└── main.ts                  # 入口
```

## 架构要点

### HTTP 请求

所有请求通过 `utils/http.ts` 的 `httpRequest<T>()` 发出，自动拼接 `tbBaseUrl` 并注入 `X-Authorization` 认证头。支持两种模式：
- `authMode: "jwt"`（默认）：从 storage 读取 JWT token，拼接 `Bearer`
- `authMode: "apiKey"`：使用 `APP_CONFIG.tbApiKey`，拼接 `ApiKey`

### 配置管理

- `config/app-config.ts`：全局配置，默认 TB 地址 `http://121.199.54.198:28080`
- `config/local.ts`：本地环境覆盖（已 gitignore），参考 `local.example.ts`

### 路由与 TabBar

页面在 `pages.json` 中注册，新增页面必须同步添加。首页为登录页，TabBar 包含：首页（dashboard）、设备、告警、我的，均使用 `navigationStyle: custom`。

## 代码规范

- **所有界面文案、按钮、提示、错误信息统一使用简体中文**，无特殊说明不使用英文
- 优先使用 uni-app 兼容写法，平台差异使用条件编译处理
- 接口报错转为用户可读的中文后再展示，不直接暴露原始错误
- 修改前先阅读相关文件，保持现有代码风格，仅做最小必要改动
- 关键操作（删除、提交）提供中文二次确认
