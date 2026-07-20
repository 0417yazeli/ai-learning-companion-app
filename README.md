<div align="center">

# AI 学习陪伴 App

**AI Learning Companion — 一款面向学生与备考人群的情绪感知学习陪伴应用**

A cross-platform React Native app that turns *wanting to study* into
*actually executing, persisting, and reflecting* — built with Expo & TypeScript.

![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android%20%7C%20Web-165DFF?style=flat-square)
![Framework](https://img.shields.io/badge/Expo-57-000020?style=flat-square&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.86-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tests](https://img.shields.io/badge/tests-Jest%20%2B%20RTL-99425B?style=flat-square&logo=jest&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-22C55E?style=flat-square)

</div>

---

## 🌟 项目简介 / Overview

**AI 学习陪伴 App** 是一款用 **React Native + Expo 57** 打造的跨端学习陪伴应用。
它把"想学习"变成"能执行、可坚持、可复盘"，通过 **情绪感知 (Mood) · 考试规划 (Exam Plan) ·
今日任务 (Daily Task) · 学习打卡 (Check-in)** 四个核心闭环，帮助学生与备考人群建立
稳定的学习节奏。

> The product closes the loop from **intent → plan → action → review** through a
> single, beautifully crafted mobile experience that feels like a friend, not a tool.

## ✨ 项目亮点 / Highlights

- 🎨 **Figma 1:1 设计还原** — 全部页面按 Figma 设计稿 1:1 还原，包含 Glassmorphism、
  药丸形标签、贴紧式卡片组、定制化插画与吉祥物形象。
- 💫 **细腻的交互动画** — Tab 切换平滑位移、Chip 弹性物理动画、心情回声展开收起、
  列表进入动画等，对每一处交互都做手感打磨。
- 🧪 **Jest + RTL 测试覆盖** — 16 个测试文件 / 10 个测试目录，覆盖主要 Tab、
  今日任务、考试规划表单、心情选择、登录协议等关键路径。
- 📱 **Expo 跨端构建** — 单一代码库同时支持 iOS / Android / Web，使用 `expo-blur`、
  `expo-linear-gradient` 等原生模块，并支持 Android 桌面图标自适应。
- 🏗️ **Feature-based 架构** — `src/features/<feature>` 模块自治，状态集中在
  `App.tsx` 阶段机中，组件职责清晰、易扩展。

## 🎯 核心功能 / Core Features

| 模块 Module | 功能 Features |
| --- | --- |
| 🔐 **登录注册 Auth** | 身份选择（登录/游客）、手机号 + 验证码、协议抽屉（用户协议 / 隐私政策） |
| 🚀 **新手引导 Onboarding** | 3 步引导、动态 Chip 物理弹性动画、首任务自动回流校验 |
| 💭 **今日心情 Mood** | 4 种心情态（开心/难过/疲惫/烦恼）、文字输入、心情回声反馈 |
| 📅 **考试规划 Exam Plan** | 多步表单（日期/科目/目标分）→ AI 风格结果页（目标/学习/知识/模考） |
| ✅ **今日任务 Daily Task** | 任务推荐、完成进度、吉祥物 Hero、待办新增 Modal |
| 📆 **学习打卡 Check-in** | 日历热力图、连续打卡、累计统计、可分享海报卡 |
| 🪞 **人物画像 Persona** | 新人画像卡 + 进度里程碑 |
| 🏘️ **社区/我的 Tab** | 社区 Feed 脚手架、个人中心工具集（简历、积分、分享等） |

## 🏗️ 架构 / Architecture

```
src/
├── app/                       # 应用骨架 / 设计源清单
│   ├── AppShell.tsx
│   └── designSources.ts
├── components/                # 跨 feature 通用 UI 原子
│   └── CalendarPicker.tsx
└── features/                  # Feature-first 模块自治
    ├── login-register/        # 登录注册 (+ legal/ 协议子目录)
    ├── onboarding/            # 新手引导
    ├── primary-tabs/          # 底部 Tab + 4 个主 Tab 页面
    ├── mood/                  # 心情回声结果页
    ├── mood-picker/           # 心情选择器
    ├── exam-plan-form/        # 考试规划表单
    ├── exam-plan-result/      # 考试规划结果
    ├── daily-task/            # 今日任务
    ├── study-checkin/         # 学习打卡
    └── persona-profile/       # 人物画像
```

- **状态管理**：MVP 阶段使用组件本地状态 + `App.tsx` 中的 `Stage` 状态机
  （`auth → tabs → onboarding → mood → mood-picker → exam-plan-form → result` …），
  无需引入全局 Store，逻辑清晰可追踪。
- **资源管理**：设计资源按 `assets/<feature>/` 协同放置，通过 `require()` 注册，
  配合 `scripts/used-assets.txt` 做未使用资源审计。
- **测试策略**：每个 feature 目录自带 `__tests__/`，覆盖关键交互路径与边界条件。

## 🧪 技术栈 / Tech Stack

| 类别 Category | 选型 Stack |
| --- | --- |
| **Framework** | Expo `~57.0.4` · React Native `0.86.0` · React `19.2.3` |
| **Language** | TypeScript `~6.0.3`（strict） |
| **UI** | `expo-blur`、`expo-linear-gradient`、Flex + gap 布局 |
| **State** | React `useState` + 阶段机模式 |
| **Test** | Jest `^29.7.0` · `@testing-library/react-native` `^14.0.1` |
| **Tooling** | tsconfig 严格模式、资产清单脚本、原生调试桥 |

## 🚀 快速开始 / Getting Started

```bash
# 1. 安装依赖
npm install

# 2. 启动 Expo Dev Tools（推荐用 Expo Go 扫码）
npm run start

# 3. 运行到指定平台
npm run android      # Android 模拟器/真机
npm run ios          # iOS 模拟器/真机
npm run web          # Web 端预览

# 4. 运行测试
npm run test
```

> **环境要求**：Node.js ≥ 18、Expo Go（移动端）或本地 Android/iOS 工具链。

## 🧭 路由流程 / User Flow

```
LoginRegister ──▶ Onboarding ──▶ PrimaryTabs (Bottom Tabs)
                       │                │
                       │                ├── Plan  ──▶ MoodPicker ──▶ MoodScreen
                       │                ├── Plan  ──▶ ExamPlanForm ──▶ ExamPlanResult
                       │                ├── Plan  ──▶ StudyCheckin
                       │                ├── Plan  ──▶ DailyTask
                       │                └── Me    ──▶ PersonaProfile
                       └────────────────┘
```

> 完整 PRD 见根目录 `../AI学习陪伴App-PRD.md`。

## 📂 资源结构 / Assets

```
assets/
├── common/                    # 通用（状态栏等）
├── login-register*/           # 登录注册
├── primary-tabs/              # 一级 Tab + 内部多页面素材
├── mood/  mood-picker/        # 心情系列
├── exam-plan/                 # 考试规划
├── daily-task/                # 今日任务
├── first-task-popup/          # 首任务弹窗
├── first-task-skip/           # 首任务跳过
├── persona-profile/           # 人物画像
├── profile-page/              # 我的页
├── community-page/            # 社区
└── checkin/                   # 打卡
```

## 🗺️ 路线图 / Roadmap

- [ ] 接入真实后端 API（FastAPI / LangChain Agent）
- [ ] AI 心情建议（基于大模型的情绪回声）
- [ ] 完整学习周报 / 月报数据可视化
- [ ] 真实第三方登录（微信 / QQ / Apple）
- [ ] 离线缓存 + 多端同步策略
- [ ] E2E 测试（Detox / Maestro）

## 📄 License

[MIT](./LICENSE) © AI Learning Companion
