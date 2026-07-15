# 今日心情确认弹窗与回显卡片 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现一个居中的模态弹窗，用于用户确认当前选择的今日心情并返回AI路径规划页；并在 AI 路径页实现已确认心情的回显卡片（支持图文自动轮播切换）。

**Architecture:**
- (Task 1) 已在 `PlanTab` 新增 `isMoodConfirmModalVisible` 和 `currentMoodIndex` 状态，实现了 Modal 弹窗及确认回调逻辑。
- (Task 2) 新增状态记录用户确认后的结果：`confirmedMoodKey`（用于决定是否展示回显卡及展示哪个心情素材）。
- 准备心情图文素材映射表（其中 `calm` 映射到 `sad` 素材，以符合业务及测试要求）。
- 在 `planMode === 'ai-path'` 的上方（或者插画卡附近）渲染回显组件。
- 回显组件内部使用状态 `echoSlideIndex` (0或1) 和 `useEffect` 定时器实现两张图片的自动轮播，同时展示下方用户编辑的文案 `plan-mood-echo-note`。

**Tech Stack:** React Native, Expo

---

### Task 1: Add State and Modal Structure
*(已完成)*

### Task 2: Implement Mood Echo Card

**Files:**
- Modify: `frontend/src/features/primary-tabs/PrimaryTabsScreen.tsx`

- [ ] **Step 1: Import assets and define echo mapping**
  At the top of the file, add imports for the mood echo assets and define the mapping.

```typescript
// Add to the asset imports at the top
const moodEchoAssets = {
  happy: [
    require('../../../assets/mood/echo/开心图案.png'),
    require('../../../assets/mood/echo/开心文字.png'),
  ],
  worry: [
    require('../../../assets/mood/echo/烦恼图案.png'),
    require('../../../assets/mood/echo/烦恼文字.png'),
  ],
  tired: [
    require('../../../assets/mood/echo/疲惫图案.png'),
    require('../../../assets/mood/echo/疲惫文字.png'),
  ],
  calm: [ // Mapped to sad per test requirements
    require('../../../assets/mood/echo/难过图案.png'),
    require('../../../assets/mood/echo/难过文字.png'),
  ],
};
```

- [ ] **Step 2: Add confirmed state**
  Add state to track which mood the user actually confirmed, and the echo slide rotation.

```typescript
// Add near other plan states
  const [confirmedMoodKey, setConfirmedMoodKey] = useState<string | null>(null);
  const [echoSlideIndex, setEchoSlideIndex] = useState(0);

  // Add auto-rotation effect for echo card
  useEffect(() => {
    if (planMode === 'ai-path' && confirmedMoodKey) {
      const timer = setInterval(() => {
        setEchoSlideIndex((prev) => (prev === 0 ? 1 : 0));
      }, 2600); // Wait time according to tests
      return () => clearInterval(timer);
    }
  }, [planMode, confirmedMoodKey]);
```

- [ ] **Step 3: Update confirm action**
  Update the Modal's confirm button to set `confirmedMoodKey` before closing the picker.

```typescript
// In the Modal confirm button onPress:
                onPress={() => {
                  setConfirmedMoodKey(moodPickerPages[currentMoodIndex].key);
                  setIsMoodConfirmModalVisible(false);
                  closeMoodPicker();
                }}
```

- [ ] **Step 4: Render Echo UI**
  In the `planMode === 'ai-path'` branch, if `confirmedMoodKey` is present, render the echo card. It should be placed around the plan switch row.

```typescript
// Replace the original `planSwitchRow` and add the echo block:
          <View style={styles.planSwitchRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="打开今日心情页" onPress={openMoodPicker} style={styles.planSwitchButton}>
              <Text style={styles.planSwitchButtonText}>换一换</Text>
            </Pressable>
          </View>

          {confirmedMoodKey && (
            <View style={styles.planMoodEchoContainer}>
              <View style={styles.planMoodEchoCard}>
                <Image 
                  source={moodEchoAssets[confirmedMoodKey as keyof typeof moodEchoAssets][echoSlideIndex]} 
                  style={styles.planMoodEchoImage} 
                  resizeMode="contain" 
                  testID="plan-mood-echo-image"
                />
                <View style={styles.planMoodEchoIndicatorContainer}>
                  <Text style={styles.planMoodEchoIndicatorText} testID="plan-mood-echo-indicator">
                    {`${echoSlideIndex + 1}/2`}
                  </Text>
                </View>
              </View>
              <Text style={styles.planMoodEchoNote} testID="plan-mood-echo-note">
                {moodCopyByKey[confirmedMoodKey]}
              </Text>
            </View>
          )}
```

- [ ] **Step 5: Add Echo Styles**
  Add styles for the new echo block.

```typescript
  planMoodEchoContainer: {
    alignItems: 'center',
    marginVertical: 16,
    paddingHorizontal: 20,
  },
  planMoodEchoCard: {
    width: 240,
    height: 160,
    backgroundColor: '#FAF7F2',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
    shadowColor: '#D6A98E',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  planMoodEchoImage: {
    width: 200,
    height: 120,
  },
  planMoodEchoIndicatorContainer: {
    position: 'absolute',
    bottom: 8,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  planMoodEchoIndicatorText: {
    fontSize: 10,
    color: '#FFF',
    fontWeight: 'bold',
  },
  planMoodEchoNote: {
    fontSize: 15,
    color: '#4A3B32',
    textAlign: 'center',
    lineHeight: 22,
    fontStyle: 'italic',
  },
```

- [ ] **Step 6: Run tests to verify**
  Run the test to make sure the echo behavior matches the expected test outcomes.

```bash
npm test -- src/features/primary-tabs/__tests__/PlanTab.test.tsx
```
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/features/primary-tabs/PrimaryTabsScreen.tsx
git commit -m "feat: implement mood echo cards with rotation logic"
```