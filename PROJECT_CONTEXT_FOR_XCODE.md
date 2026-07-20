# AI Learning App Project Context For Xcode

## Purpose

This file helps Xcode-integrated AI tools and other coding assistants understand the current Expo React Native project before suggesting changes.

Read this file first, then read:

1. `src/features/primary-tabs/PrimaryTabsScreen.tsx`
2. `src/features/primary-tabs/__tests__/BottomTabs.test.tsx`

## Project Type

- Frontend project only
- Framework: Expo + React Native
- Language: TypeScript
- Package manager: npm
- Current focus: Android-first UI restoration and interaction polishing

This project is not being migrated to Flutter, native SwiftUI, or another stack.
Do not replace the existing Expo workflow unless the user explicitly asks for that.

## Workspace Paths

- Frontend root: `/Users/rumi/Documents/1总项目/任务/frontend`
- Backend root: `/Users/rumi/Documents/1总项目/任务/backend`
- Design assets root: `/Users/rumi/Documents/1总项目/任务/参数图`

## Frontend Stack

From `package.json`:

- Expo `~57.0.4`
- React Native `0.86.0`
- React `19.2.3`
- TypeScript `~6.0.3`
- `expo-blur` for glassmorphism-style UI
- Jest + `@testing-library/react-native` for tests

## Main Screen Architecture

The main product UI is currently centered around:

- `src/features/primary-tabs/PrimaryTabsScreen.tsx`

This file contains:

- The custom bottom navigation bar
- The study tab
- The plan tab
- The community tab
- The profile tab
- The center IP button behavior
- The first-task popup bottom sheet behavior

Important: this file is large and heavily used. Make focused, local edits only.

## Current Bottom Navigation Rules

The bottom navigation is custom, not a default native tab bar.

Confirmed rules:

- Keep the bottom navigation glassmorphism style
- Keep the 4 main tabs:
  - Study
  - Plan
  - Community
  - Profile
- A center IP icon button exists in the middle of the nav
- The center IP button must not randomly navigate to another page
- The center IP button should preserve the current page state

## Current First-Task Popup Rules

The center IP button is tied to a first-task popup.

Confirmed rules:

- Only when the active tab is `study`, tapping the center IP button opens the popup
- On `plan`, `community`, and `profile`, tapping the center IP button should do nothing for now
- The popup is a bottom sheet style panel
- The popup rises from the bottom
- The popup should cover the bottom navigation when opened
- `Skip` closes the popup
- `X` closes the popup
- Current behavior is "open every time when tapped"; there is no persistent "show only once" logic yet

## Popup Visual Source

The popup UI is based on local design assets from:

- `/Users/rumi/Documents/1总项目/任务/参数图/新手任务 第一次弹窗`

The frontend-local popup assets are placed under:

- `assets/first-task-popup/`

## Current Popup Content

The popup includes these task items:

- 查看人物画像
- 完成一次学习打卡
- 完成一次考试冲刺
- 完成一次职业规划
- 完成一次社区发帖
- 自习室在线10分钟

There is also:

- A top speech bubble / title area
- A mascot / IP visual
- A skip action
- A bottom-center close button
- Bottom decorative reward visuals

## Current Animation Notes

Recent confirmed interaction direction:

- The popup should rise from bottom to top
- Opening motion should feel a bit slower and softer
- Closing motion should feel faster and cleaner

Current motion constants are defined in:

- `src/features/primary-tabs/PrimaryTabsScreen.tsx`

Look for:

- `FIRST_TASK_MODAL_MOTION`

## Other Confirmed Product Constraints

These constraints came from repeated user feedback and should be respected:

- Do not casually modify unrelated pages
- Do not rewrite already confirmed copy
- Do not change bottom nav structure unless the user explicitly asks
- Do not change community page layout while working on unrelated UI
- Do not change global navigation behaviors without approval
- Prefer local polishing over large refactors

## Community Page Notes

Community page implementation context:

- Community page lives inside `PrimaryTabsScreen.tsx`
- Community page data is extracted into `src/features/primary-tabs/communityPageData.ts`
- Long text on certain posts uses in-place expand/collapse
- Bottom navigation must remain intact during community page work

## Testing Files

Relevant tests include:

- `src/features/primary-tabs/__tests__/BottomTabs.test.tsx`
- `src/features/primary-tabs/__tests__/CommunityTab.test.tsx`
- `src/features/primary-tabs/__tests__/PlanTab.test.tsx`
- `src/features/primary-tabs/__tests__/ProfileTab.test.tsx`
- `src/features/primary-tabs/__tests__/TrainingStudyView.test.tsx`

## Commands

Install dependencies:

```bash
npm install
```

Start Expo:

```bash
npm start
```

Run iOS via Expo:

```bash
npm run ios
```

Run the bottom tabs tests:

```bash
npm test -- --runInBand src/features/primary-tabs/__tests__/BottomTabs.test.tsx
```

Run a single matching test:

```bash
npm test -- --runInBand src/features/primary-tabs/__tests__/BottomTabs.test.tsx -t "test name"
```

## Guidance For AI Tools

Before editing code:

1. Read `PrimaryTabsScreen.tsx`
2. Read `BottomTabs.test.tsx`
3. Keep changes minimal and scoped
4. Preserve the current Expo React Native structure
5. Do not introduce a new architecture unless explicitly requested

When working on the popup:

- Keep it as a bottom sheet
- Keep it tied to the center IP button on the study tab only
- Make animation and spacing adjustments locally
- Do not convert it into full-screen page navigation

## Current Goal Summary

The project is currently in a UI restoration and interaction-polish phase.

The most sensitive area right now is:

- Custom bottom navigation
- Center IP button behavior
- First-task popup bottom-sheet experience

If you are an AI assistant reading this file, prefer precision over refactor.
