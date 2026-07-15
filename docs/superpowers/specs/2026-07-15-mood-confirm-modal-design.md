# 今日心情确认弹窗设计方案 (Mood Confirm Modal Design)

## 1. 背景与目标
在“计划 Tab”的“今日心情 (Mood Today)”子页面中，用户可以横向滑动选择四种心情（开心、烦恼、疲惫、平静），并输入对应的文字记录。
当用户点击底部的“确定”按钮时，需要弹出一个**居中确认弹窗**进行二次确认，以防止误触并提供明确的状态流转。
确认后，返回“AI 路径规划”页，并回显用户选择的心情图案与文字。

## 2. 架构与组件挂载
- **挂载点**：在 `PrimaryTabsScreen.tsx` 的 `PlanTab` 分支外层（或 `planMode === 'mood-picker'` 的同级）渲染 React Native 原生 `<Modal transparent visible={isConfirmVisible} animationType="fade">` 组件。
- **避免遮挡**：由于之前有全局导航栏层级的教训，Modal 是最安全的方式，能确保遮罩层覆盖全屏，不会被底部导航栏遮挡。

## 3. 状态管理 (State Management)
新增以下状态来支持确认流程：
- `isMoodConfirmModalVisible` (boolean): 控制弹窗的显示与隐藏。
- `currentMoodIndex` (number): 当前滑动选中的心情索引（默认为 0，对应“开心”）。
  - **更新机制**：通过给 `ScrollView` (testID="plan-mood-pager") 添加 `onMomentumScrollEnd` 事件，根据 `contentOffset.x / layoutMeasurement.width` 计算当前页码，从而知道用户当前停留在哪个心情卡片上。

## 4. UI 设计与视觉交互
结合提供的 `参数图/心情` 文件夹素材风格与现有测试规范：
- **遮罩层**：全屏半透明黑色背景 (`rgba(0,0,0,0.5)`)。
- **卡片容器**：居中显示的白色圆角卡片，带有适当的内边距和阴影，风格与整体 App 保持一致（圆角、温和的色调）。
- **弹窗内容**：
  - **标题**：`确认今日心情`（测试强制要求的文案）。
  - **预览**：显示当前选中的心情名称（如“疲惫”）和用户输入的文案。若未输入，则显示默认占位提示或素材中的默认文案。
- **操作按钮**（左右布局或上下布局）：
  - **取消按钮**：文案为 `取消心情确认`，点击后关闭弹窗，停留在当前心情页，保留所有输入状态。
  - **确认按钮**：文案为 `确认心情并返回AI路径规划`，点击后执行确认逻辑。

## 5. 数据流转与回显 (Data Flow)
1. **触发弹窗**：用户在心情页点击“确定” -> 设置 `isMoodConfirmModalVisible = true`。
2. **二次确认**：用户在弹窗中点击“确认心情并返回AI路径规划” ->
   - 设置 `isMoodConfirmModalVisible = false`。
   - 调用 `closeMoodPicker`（内部会执行 `setPlanMode('ai-path')`）。
   - 将 `currentMoodIndex` 对应的心情和 `moodCopyByKey` 里的文案，同步给外层的回显状态（例如渲染对应的图案和文字素材）。
3. **取消确认**：设置 `isMoodConfirmModalVisible = false`，无其他副作用。

## 6. 测试兼容性
完全对齐 `PlanTab.test.tsx` 中的要求：
- 能够正确响应 `onMomentumScrollEnd` 并更新当前心情。
- 正确显示 `确认今日心情`、`取消心情确认`、`确认心情并返回AI路径规划` 等节点。
- 确认后能正确移除弹窗并返回 AI 路径规划视图，且显示回显内容。
