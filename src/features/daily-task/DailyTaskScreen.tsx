import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  ImageBackground,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

// 启用 Android 的 LayoutAnimation 实验性 API
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const MOBILE_CANVAS_WIDTH = 402;

type DailyTaskScreenProps = {
  onBackToTabs?: () => void;
};

type AiRecommendedTask = {
  key: string;
  text: string;
};

// 已添加到待完成列表的任务
type PendingTask = {
  id: string;
  text: string;
  completed: boolean;
};

// AI 推荐任务行 + 边距 占用的总垂直高度（用于卡片收缩动画）
const AI_ROW_HEIGHT = 46;
const AI_ROW_MARGIN_BOTTOM = 5;
const AI_ROW_TOTAL = AI_ROW_HEIGHT + AI_ROW_MARGIN_BOTTOM;
// AI 推荐卡基础高度（标题+副标题+paddingTop+paddingBottom，不含任务行）
const AI_CARD_BASE_HEIGHT = 95;
// AI 推荐卡空状态条（暂无AI推荐任务）高度 + 边距
const AI_EMPTY_HEIGHT = 46;
const AI_EMPTY_MARGIN_BOTTOM = 5;
// 单次动画时长（毫秒）
const ANIM_DURATION = 320;

const assets = {
  avatar: require('../../../assets/daily-task/daily-task-avatar.png'),
  mascot: require('../../../assets/daily-task/daily-task-mascot.png'),
  pageBackground: require('../../../assets/daily-task/daily-task-page-bg.png'),
  pendingTaskProgressMascot: require('../../../assets/daily-task/pending-task-progress-mascot.png'),
  pendingTaskCardMascot: require('../../../assets/daily-task/pending-task-card-mascot.png'),
  pendingTaskHeroMascot: require('../../../assets/daily-task/pending-task-hero-mascot.png'),
  pendingAddButton: require('../../../assets/daily-task/pending-add-button.png'),
  completedTaskBg: require('../../../assets/daily-task/completed-task-bg.png'),
  addTaskModalBg: require('../../../assets/daily-task/add-task-modal-bg.png'),
  completedTaskCheck: require('../../../assets/daily-task/completed-task-check.png'),
} as const;

const aiRecommendedTasks: readonly AiRecommendedTask[] = [
  { key: 'ai-1', text: '1.看一篇TED演讲' },
  { key: 'ai-2', text: '2.模仿演员语调跟读，手机录音对比' },
  { key: 'ai-3', text: '3.用280英文单词描述昨日经历' },
] as const;

export function DailyTaskScreen({ onBackToTabs }: DailyTaskScreenProps) {
  const [addedKeys, setAddedKeys] = useState<ReadonlySet<string>>(() => new Set());
  const [completedIds, setCompletedIds] = useState<ReadonlySet<string>>(() => new Set());
  // 任务添加顺序（先添加的在数组前面 = 列表最上面）
  const [addOrder, setAddOrder] = useState<string[]>([]);
  // 手写任务文字（key → text）
  const [extraTasks, setExtraTasks] = useState<Record<string, string>>({});
  // 任务完成时间（task id → 完成时刻的 timestamp）
  const [completedAt, setCompletedAt] = useState<Record<string, number>>({});
  // 「当前时间」用于派生"几分钟前"，每 30 秒刷新一次
  const [now, setNow] = useState<number>(() => Date.now());
  // 「添加任务」弹窗状态
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');

  // 定时刷新当前时间，使"X分钟前"随真实时间自动更新
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  // 派生：已添加到待完成任务列表的任务（按 addOrder 排序，去掉序号）
  const pendingTasks: PendingTask[] = useMemo(
    () =>
      addOrder
        .map((key) => {
          // 优先匹配 AI 推荐任务
          const aiTask = aiRecommendedTasks.find((t) => t.key === key);
          if (aiTask) {
            return {
              id: aiTask.key,
              text: aiTask.text.replace(/^\d+\.\s*/, ''),
              completed: completedIds.has(aiTask.key),
            };
          }
          // 否则从手写任务字典中取
          const customText = extraTasks[key];
          if (customText) {
            return {
              id: key,
              text: customText,
              completed: completedIds.has(key),
            };
          }
          return null;
        })
        .filter((t): t is PendingTask => t !== null),
    [addOrder, completedIds, extraTasks],
  );

  // 派生：未完成（待完成）任务列表
  const activeTasks: PendingTask[] = useMemo(
    () => pendingTasks.filter((t) => !t.completed),
    [pendingTasks],
  );

  // 派生：已完成任务列表
  const completedTasks: PendingTask[] = useMemo(
    () => pendingTasks.filter((t) => t.completed),
    [pendingTasks],
  );

  // 每个 AI 推荐任务行的动画值（height / marginBottom / opacity）
  const rowAnims = useRef<Record<string, {
    height: Animated.Value;
    marginBottom: Animated.Value;
    opacity: Animated.Value;
  }>>(
    aiRecommendedTasks.reduce((acc, task) => {
      acc[task.key] = {
        height: new Animated.Value(AI_ROW_HEIGHT),
        marginBottom: new Animated.Value(AI_ROW_MARGIN_BOTTOM),
        opacity: new Animated.Value(1),
      };
      return acc;
    }, {} as Record<string, { height: Animated.Value; marginBottom: Animated.Value; opacity: Animated.Value }>),
  ).current;

  // AI 推荐卡整体高度动画值
  const cardHeightAnim = useRef(
    new Animated.Value(AI_CARD_BASE_HEIGHT + aiRecommendedTasks.length * AI_ROW_TOTAL),
  ).current;

  // 空状态条（暂无AI推荐任务）动画值：height / marginBottom / opacity
  const emptyHeightAnim = useRef(new Animated.Value(0)).current;
  const emptyMarginAnim = useRef(new Animated.Value(0)).current;
  const emptyOpacityAnim = useRef(new Animated.Value(0)).current;

  // 待完成任务卡 Hero 区（大吉祥物 + 提示文字）opacity 动画
  // 有任务时隐藏，无任务时显示
  const heroOpacityAnim = useRef(new Animated.Value(1)).current;

  // 完成进度（0~1）：已完成 / 总任务数；总任务为 0 时为 0
  const progressValue = useMemo(() => {
    if (pendingTasks.length === 0) return 0;
    return completedTasks.length / pendingTasks.length;
  }, [pendingTasks, completedTasks]);

  // 进度条宽度动画值（0~1）
  const progressAnim = useRef(new Animated.Value(0)).current;

  // 进度条容器宽度（由 onLayout 测量得到，用于小艾 translateX 计算）
  const [barWidth, setBarWidth] = useState(0);

  // 同步 progress 变化到动画值
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progressValue,
      duration: ANIM_DURATION,
      useNativeDriver: false,
    }).start();
  }, [progressValue, progressAnim]);

  // 监听 addedKeys 变化，触发任务行 + 空状态 + 卡片高度动画
  useEffect(() => {
    let activeCount = 0;
    aiRecommendedTasks.forEach((task) => {
      const anim = rowAnims[task.key];
      const isAdded = addedKeys.has(task.key);
      if (!isAdded) activeCount += 1;
      Animated.parallel([
        Animated.timing(anim.height, {
          toValue: isAdded ? 0 : AI_ROW_HEIGHT,
          duration: ANIM_DURATION,
          useNativeDriver: false,
        }),
        Animated.timing(anim.marginBottom, {
          toValue: isAdded ? 0 : AI_ROW_MARGIN_BOTTOM,
          duration: ANIM_DURATION,
          useNativeDriver: false,
        }),
        Animated.timing(anim.opacity, {
          toValue: isAdded ? 0 : 1,
          duration: ANIM_DURATION,
          useNativeDriver: false,
        }),
      ]).start();
    });

    // 空状态条：仅当所有任务都消失时显示
    const shouldShowEmpty = activeCount === 0;
    Animated.parallel([
      Animated.timing(emptyHeightAnim, {
        toValue: shouldShowEmpty ? AI_EMPTY_HEIGHT : 0,
        duration: ANIM_DURATION,
        useNativeDriver: false,
      }),
      Animated.timing(emptyMarginAnim, {
        toValue: shouldShowEmpty ? AI_EMPTY_MARGIN_BOTTOM : 0,
        duration: ANIM_DURATION,
        useNativeDriver: false,
      }),
      Animated.timing(emptyOpacityAnim, {
        toValue: shouldShowEmpty ? 1 : 0,
        duration: ANIM_DURATION,
        useNativeDriver: false,
      }),
    ]).start();

    // 卡片总高度 = 基础高度 + 活跃任务行 + 空状态条（如果显示）
    const emptySlot = shouldShowEmpty ? AI_EMPTY_HEIGHT + AI_EMPTY_MARGIN_BOTTOM : 0;
    Animated.timing(cardHeightAnim, {
      toValue: AI_CARD_BASE_HEIGHT + activeCount * AI_ROW_TOTAL + emptySlot,
      duration: ANIM_DURATION,
      useNativeDriver: false,
    }).start();

    // 待完成任务卡 Hero 区：有任务时淡出，无任务时淡入
    const hasPending = addedKeys.size > 0;
    Animated.timing(heroOpacityAnim, {
      toValue: hasPending ? 0 : 1,
      duration: ANIM_DURATION,
      useNativeDriver: false,
    }).start();
  }, [addedKeys, rowAnims, cardHeightAnim, emptyHeightAnim, emptyMarginAnim, emptyOpacityAnim, heroOpacityAnim]);

  const handleToggleAdd = (key: string) => {
    // 让待完成任务列表的「新增/移除」有平滑的 layout 动画
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAddedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
    // 同步维护添加顺序：先添加的在数组前面（=列表最上面）
    setAddOrder((prev) => {
      if (prev.includes(key)) {
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const handleToggleComplete = (id: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    setCompletedAt((prev) => {
      const next = { ...prev };
      if (next[id]) {
        // 取消完成时移除时间戳
        delete next[id];
      } else {
        // 标记完成时记录当前时间
        next[id] = Date.now();
      }
      return next;
    });
  };

  // 计算"X分钟前"：根据当前时间与完成时间差值
  const getMinutesAgo = (timestamp: number): number => {
    return Math.max(0, Math.floor((now - timestamp) / 60000));
  };

  // 打开「添加任务」弹窗
  const handleOpenAddTaskModal = () => {
    setNewTaskText('请输入要添加的任务...');
    setShowAddTaskModal(true);
  };

  // 关闭弹窗
  const handleCloseAddTaskModal = () => {
    setShowAddTaskModal(false);
    setNewTaskText('');
  };

  // 确认添加（手写任务）
  const handleConfirmAddTask = () => {
    const text = newTaskText.trim();
    if (!text || text === '请输入要添加的任务...') {
      // 空内容或仍是占位文字 → 关闭弹窗不创建
      handleCloseAddTaskModal();
      return;
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    // 用自增 ID 避免和 AI 推荐任务冲突
    const customId = `custom-${Date.now()}`;
    setAddedKeys((prev) => new Set(prev).add(customId));
    setAddOrder((prev) => [...prev, customId]);
    // 保存原始文字到 extraTasks，pendingTasks 派生时优先使用
    setExtraTasks((prev) => ({ ...prev, [customId]: text }));
    handleCloseAddTaskModal();
  };

  return (
    <View style={styles.page}>
      <View style={styles.deviceShell}>
        {/* 返回按钮：absolute 固定在左上角，与头像水平对齐 */}
        {onBackToTabs ? (
          <Pressable
            testID="daily-task-back"
            accessibilityRole="button"
            accessibilityLabel="返回"
            onPress={onBackToTabs}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>{'<'}</Text>
          </Pressable>
        ) : null}

        <ScrollView
          testID="daily-task-scroll"
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* 背景图：absolute 撑满整个 contentContainer 高度，随 ScrollView 一起滚动 */}
          <ImageBackground
            source={assets.pageBackground}
            style={styles.scrollBackground}
            resizeMode="cover"
          />

          {/* 页面标题 "今日任务" */}
          <Text style={styles.pageTitle}>今日任务</Text>

          {/* 用户信息卡 */}
          <View style={styles.userCard} testID="daily-task-user-card">
            {/* 头像 + 姓名 + 标签 + 签名（姓名、标签水平排列，签名在姓名下方） */}
            <View style={styles.userHeader}>
              <View style={styles.avatarMask}>
                <Image source={assets.avatar} style={styles.avatar} resizeMode="cover" />
              </View>
              <View style={styles.userInfoColumn}>
                <View style={styles.userNameRow}>
                  <Text style={styles.userName}>Jessica</Text>
                  <View style={styles.userTag}>
                    <Text style={styles.userTagText}>浙江嘉兴</Text>
                  </View>
                  <View style={styles.userTag}>
                    <Text style={styles.userTagText}>16岁</Text>
                  </View>
                </View>
                <Text style={styles.userSignature}>个性签名：自由和快乐应该永远被置顶</Text>
              </View>
            </View>

            {/* 三标签 */}
            <View style={styles.userLabelsRow}>
              <View style={styles.userLabelItem}>
                <Text style={styles.userLabel}>累计打卡</Text>
              </View>
              <View style={styles.userLabelItem}>
                <Text style={styles.userLabel}>今天学习</Text>
              </View>
              <View style={styles.userLabelItem}>
                <Text style={styles.userLabel}>时长排名超过</Text>
              </View>
            </View>

            {/* 三数据指标（数字 + 单位） */}
            <View style={styles.userStatsRow}>
              <View style={styles.userStatItem}>
                <Text style={styles.userStatNumber} allowFontScaling={false}>
                  <Text style={styles.userStatBig}>7</Text>
                  <Text style={styles.userStatSmall}>天</Text>
                </Text>
              </View>
              <View style={styles.userStatItem}>
                <Text style={styles.userStatNumber} allowFontScaling={false}>
                  <Text style={styles.userStatBig}>36</Text>
                  <Text style={styles.userStatSmall}>分</Text>
                </Text>
              </View>
              <View style={styles.userStatItem}>
                <Text style={styles.userStatNumber} allowFontScaling={false}>
                  <Text style={styles.userStatBig}>80</Text>
                  <Text style={styles.userStatSmall}>%的同学</Text>
                </Text>
              </View>
            </View>
          </View>

          {/* AI 推荐任务卡 */}
          <Animated.View
            style={[styles.aiRecommendCardWrapper, { height: cardHeightAnim }]}
            testID="daily-task-ai-recommend"
          >
            <LinearGradient
              colors={['#FFE7CD', '#FFCB8A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.aiRecommendGradient}
            />
            <View style={styles.aiRecommendContent}>
              <Text style={styles.aiRecommendTitle}>AI推荐任务</Text>
              <Text style={styles.aiRecommendSubtitle}>根据你的学习情况智能推荐任务</Text>

              {aiRecommendedTasks.map((task) => {
                const added = addedKeys.has(task.key);
                const anim = rowAnims[task.key];
                return (
                  <Animated.View
                    key={task.key}
                    style={[
                      styles.aiTaskRow,
                      {
                        height: anim.height,
                        marginBottom: anim.marginBottom,
                        opacity: anim.opacity,
                      },
                    ]}
                  >
                    <Text style={styles.aiTaskText}>{task.text}</Text>
                    <Pressable
                      testID={`ai-task-add-${task.key}`}
                      accessibilityRole="button"
                      accessibilityLabel={added ? `已添加 ${task.text}` : `添加 ${task.text}`}
                      onPress={() => handleToggleAdd(task.key)}
                      style={styles.aiAddButton}
                    >
                      <View style={styles.aiAddDot}>
                        <Text style={styles.aiAddCheck}>+</Text>
                      </View>
                      <Text style={styles.aiAddText}>{added ? '已添加' : '添加'}</Text>
                    </Pressable>
                  </Animated.View>
                );
              })}

              {/* 空状态条：所有任务都添加后显示「暂无AI推荐任务」 */}
              <Animated.View
                testID="daily-task-ai-empty"
                style={[
                  styles.aiEmptyState,
                  {
                    height: emptyHeightAnim,
                    marginBottom: emptyMarginAnim,
                    opacity: emptyOpacityAnim,
                  },
                ]}
              >
                <Text style={styles.aiEmptyText}>暂无AI推荐任务</Text>
              </Animated.View>
            </View>

            {/* 吉祥物 91×91（绝对定位在右上角） */}
            <Image
              source={assets.mascot}
              style={styles.aiRecommendMascot}
              resizeMode="cover"
            />
          </Animated.View>

          {/* 待完成任务卡 */}
          <View style={styles.pendingTaskCardWrapper} testID="daily-task-pending-task">
            <LinearGradient
              colors={['#E5F5FF', '#FFE2BD']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.pendingTaskGradient}
            />
            <View style={styles.pendingTaskContent}>
              {/* 标题 + 任务行（同一行） */}
              <View style={styles.pendingTaskHeaderRow}>
                <Text style={styles.pendingTaskTitle}>待完成任务</Text>
                <View style={styles.pendingTaskRow}>
                  <Image
                    source={assets.pendingTaskCardMascot}
                    style={styles.pendingTaskCardMascot}
                    resizeMode="contain"
                  />
                  <View style={styles.pendingTaskBubble}>
                    <Text style={styles.pendingTaskBubbleText}>今日剩余时间只有12小时咯~</Text>
                  </View>
                </View>
              </View>

              {/* 大吉祥物 + 提示文字（opacity 动画：有任务时隐藏） */}
              <Animated.View
                testID="daily-task-pending-hero"
                style={[styles.pendingTaskHeroArea, { opacity: heroOpacityAnim }]}
                pointerEvents={pendingTasks.length > 0 ? 'none' : 'auto'}
              >
                <Image
                  source={assets.pendingTaskHeroMascot}
                  style={styles.pendingTaskHeroMascot}
                  resizeMode="contain"
                />
                <Text style={styles.pendingTaskHeroText}>
                  当前没有任务{'\n'}快来设置今天的任务吧~
                </Text>
              </Animated.View>

              {/* 已添加任务列表（从 AI 推荐转移过来的任务） */}
              {activeTasks.length > 0 ? (
                <View style={styles.pendingTaskList} testID="daily-task-pending-list">
                  {activeTasks.map((task) => (
                    <Pressable
                      key={task.id}
                      testID={`pending-task-item-${task.id}`}
                      accessibilityRole="button"
                      accessibilityLabel={task.completed ? `已完成 ${task.text}` : `完成任务 ${task.text}`}
                      onPress={() => handleToggleComplete(task.id)}
                      style={styles.pendingTaskItem}
                    >
                      <View
                        style={[
                          styles.pendingTaskItemCircle,
                          task.completed && styles.pendingTaskItemCircleDone,
                        ]}
                      >
                        {task.completed ? <Text style={styles.pendingTaskItemCheck}>✓</Text> : null}
                      </View>
                      <Text
                        style={[
                          styles.pendingTaskItemText,
                          task.completed && styles.pendingTaskItemTextDone,
                        ]}
                      >
                        {task.text}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              {/* 完成进度组合行：完成进度 + 进度条(内含小艾) */}
              <View style={styles.pendingProgressCombinedRow}>
                <Text style={styles.pendingProgressLabel}>完成进度</Text>
                <View
                  style={styles.pendingProgressBarContainer}
                  onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
                >
                  <View style={styles.pendingProgressTrack}>
                    <Animated.View
                      style={[
                        styles.pendingProgressFill,
                        {
                          width: progressAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0%', '100%'],
                          }),
                        },
                      ]}
                    />
                  </View>
                  {/* 小艾浮在进度条 fill 末端（随 progress 移动） */}
                  <Animated.View
                    style={[
                      styles.pendingProgressMascotFloating,
                      {
                        transform: [
                          {
                            translateX: progressAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [-14, Math.max(0, barWidth - 36) + 14],
                            }),
                          },
                        ],
                      },
                    ]}
                  >
                    <Image
                      source={assets.pendingTaskProgressMascot}
                      style={styles.pendingProgressMascotImage}
                      resizeMode="contain"
                    />
                  </Animated.View>
                  {/* 进度百分比：绝对定位在进度条右下方 */}
                  <Text style={styles.pendingProgressPercent}>
                    {Math.round(progressValue * 100)}%
                  </Text>
                </View>
              </View>

              {/* 添加任务按钮（图片背景，居中卡片中下部） */}
              <Pressable
                testID="daily-task-pending-add"
                accessibilityRole="button"
                accessibilityLabel="添加任务"
                onPress={handleOpenAddTaskModal}
                style={styles.pendingAddButton}
              >
                <Image
                  source={assets.pendingAddButton}
                  style={styles.pendingAddButtonImage}
                  resizeMode="contain"
                />
              </Pressable>
            </View>

            {/* 编辑（卡片右上角浮动） */}
            <Text style={styles.pendingTaskEditText}>编辑</Text>
          </View>

          {/* 已完成任务卡 */}
          <View
            style={styles.completedTaskCardWrapper}
            testID="daily-task-completed-task"
          >
            <ImageBackground
              source={assets.completedTaskBg}
              style={styles.completedTaskBackground}
              imageStyle={styles.completedTaskBackgroundImage}
              resizeMode="cover"
            >
              <View style={styles.completedTaskContent}>
                <Text style={styles.completedTaskTitle}>已完成任务</Text>
                {completedTasks.length > 0 ? (
                  <View style={styles.completedTaskList} testID="daily-task-completed-list">
                    {completedTasks.map((task) => (
                      <View
                        key={task.id}
                        style={styles.completedTaskItem}
                        testID={`completed-task-item-${task.id}`}
                      >
                        <Image
                          source={assets.completedTaskCheck}
                          style={styles.completedTaskCheckImage}
                          resizeMode="contain"
                        />
                        <Text style={styles.completedTaskItemText}>{task.text}</Text>
                        {completedAt[task.id] ? (
                          <Text style={styles.completedTaskItemTime}>
                            {getMinutesAgo(completedAt[task.id])}分钟前
                          </Text>
                        ) : null}
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.completedTaskEmpty}>还没有完成的任务</Text>
                )}
              </View>
            </ImageBackground>
          </View>

          {/* 返回按钮（设计稿无视觉，但保留 onBackToTabs 入口） */}
        </ScrollView>
      </View>

      {/* 「添加任务」弹窗 */}
      <Modal
        visible={showAddTaskModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={handleCloseAddTaskModal}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={handleCloseAddTaskModal}
        >
          <Pressable
            style={styles.modalContainer}
            testID="daily-task-add-modal"
            onPress={(e) => e.stopPropagation?.()}
          >
            <ImageBackground
              source={assets.addTaskModalBg}
              style={styles.modalBackground}
              resizeMode="contain"
            >
              {/* 关闭按钮（×）覆盖在右上角 */}
              <Pressable
                testID="add-modal-close"
                accessibilityRole="button"
                accessibilityLabel="关闭"
                onPress={handleCloseAddTaskModal}
                style={styles.modalCloseButton}
              />

              {/* 输入框覆盖在白色矩形位置 */}
              <TextInput
                testID="add-modal-input"
                style={styles.modalInput}
                value={newTaskText}
                onChangeText={setNewTaskText}
                placeholder=""
                placeholderTextColor="transparent"
                multiline
                maxLength={120}
                underlineColorAndroid="transparent"
              />

              {/* 确认添加按钮覆盖在底部 */}
              <Pressable
                testID="add-modal-confirm"
                accessibilityRole="button"
                accessibilityLabel="确认添加"
                onPress={handleConfirmAddTask}
                style={styles.modalConfirmButton}
              />
            </ImageBackground>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  deviceShell: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 90,
    paddingBottom: 80,
    gap: 14,
  },
  // 背景图：absolute 撑满整个 contentContainer，随 ScrollView 一起滚动
  scrollBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  // 页面标题
  pageTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#FFFFFF',
    alignSelf: 'center',
  },

  // 用户信息卡
  userCard: {
    width: 362,
    alignSelf: 'center',
    backgroundColor: 'transparent',
    paddingHorizontal: 15,
    gap: 12,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userInfoColumn: {
    flex: 1,
    flexDirection: 'column',
    gap: 2,
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  avatarMask: {
    width: 50,
    height: 50,
    borderRadius: 77,
    backgroundColor: '#969696',
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  userName: {
    fontSize: 22,
    color: '#000000',
  },

  // 三数据指标
  userStatsRow: {
    flexDirection: 'row',
    paddingTop: 4,
  },
  userStatItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  userStatNumber: {
    color: '#000000',
  },
  userStatBig: {
    fontSize: 26,
  },
  userStatSmall: {
    fontSize: 12,
  },

  // 三标签
  userLabelsRow: {
    flexDirection: 'row',
  },
  userLabelItem: {
    flex: 1,
    alignItems: 'center',
  },
  userLabel: {
    fontSize: 14,
    color: '#060000',
  },

  // 签名
  userSignature: {
    fontSize: 12,
    color: '#7A3C10',
  },

  // 地区 + 年龄标签
  userTagsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  userTag: {
    borderRadius: 12,
    backgroundColor: '#FFE7CE',
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  userTagText: {
    fontSize: 8,
    color: '#000000',
  },

  // AI 推荐任务卡
  aiRecommendCardWrapper: {
    width: 358,
    alignSelf: 'center',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  aiRecommendGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
  },
  aiRecommendContent: {
    flex: 1,
    paddingTop: 35,
    paddingHorizontal: 15,
    paddingBottom: 15,
  },
  aiRecommendTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 4,
  },
  aiRecommendSubtitle: {
    fontSize: 14,
    color: '#909090',
    marginBottom: 12,
  },
  aiTaskRow: {
    borderRadius: 12,
    backgroundColor: '#FFEEDB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  aiEmptyState: {
    borderRadius: 12,
    backgroundColor: '#FFEEDB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiEmptyText: {
    fontSize: 14,
    color: '#B06509',
  },
  aiTaskText: {
    fontSize: 14,
    color: '#B06509',
  },
  aiAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  aiAddDot: {
    width: 17,
    height: 17,
    borderRadius: 999,
    backgroundColor: '#FFBF71',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiAddCheck: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 12,
  },
  aiAddText: {
    fontSize: 12,
    color: '#FFBF71',
  },
  aiRecommendMascot: {
    position: 'absolute',
    top: 4,
    right: 0,
    width: 91,
    height: 91,
  },

  // 待完成任务卡
  pendingTaskCardWrapper: {
    width: 358,
    alignSelf: 'center',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  pendingTaskGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
  },
  pendingTaskContent: {
    flex: 1,
    paddingTop: 14,
    paddingHorizontal: 15,
    paddingBottom: 14,
  },
  pendingTaskHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  pendingTaskTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#D57704',
  },
  pendingProgressCombinedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    transform: [{ translateY: 5 }],
  },
  pendingProgressLabel: {
    fontSize: 14,
    color: '#000000',
    marginRight: 6,
  },
  pendingProgressMascot: {
    width: 36,
    height: 34,
  },
  pendingProgressMascotImage: {
    width: '100%',
    height: '100%',
  },
  pendingProgressMascotFloating: {
    position: 'absolute',
    top: -2,
    left: 0,
    width: 36,
    height: 34,
  },
  pendingProgressBarContainer: {
    flex: 1,
    position: 'relative',
    height: 30,
    justifyContent: 'center',
    marginRight: 13,
    marginLeft: 7,
  },
  pendingProgressPercent: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    fontSize: 10,
    color: '#909090',
  },
  pendingProgressTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#C0B2A5',
    borderRadius: 12,
  },
  pendingProgressFill: {
    width: '0%',
    height: '100%',
    backgroundColor: '#D57704',
    borderRadius: 12,
  },
  pendingTaskRow: {
    height: 28,
    backgroundColor: '#FFF5EB',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 6,
  },
  pendingTaskEditText: {
    position: 'absolute',
    top: 13,
    right: 15,
    fontSize: 12,
    color: '#909090',
  },
  pendingTaskCardMascot: {
    width: 30,
    height: 30,
  },
  pendingTaskBubble: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderBottomLeftRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    justifyContent: 'center',
  },
  pendingTaskBubbleText: {
    fontSize: 11,
    color: '#D57704',
    letterSpacing: 0.03,
  },
  pendingTaskHeroArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  pendingTaskHeroMascot: {
    width: 80,
    height: 80,
  },
  pendingTaskHeroText: {
    flex: 1,
    fontSize: 14,
    color: '#B06509',
    textAlign: 'center',
  },

  // 已添加任务列表（从 AI 推荐转移过来的任务）
  pendingTaskList: {
    width: '100%',
  },
  pendingTaskItem: {
    width: '100%',
    height: 46,
    borderRadius: 12,
    backgroundColor: '#FFF5EB',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 8,
    gap: 10,
  },
  pendingTaskItemCircle: {
    width: 20,
    height: 20,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#B06509',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingTaskItemCircleDone: {
    backgroundColor: '#B06509',
  },
  pendingTaskItemCheck: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 14,
  },
  pendingTaskItemText: {
    flex: 1,
    fontSize: 14,
    color: '#B06509',
  },
  pendingTaskItemTextDone: {
    color: '#909090',
    textDecorationLine: 'line-through',
  },
  pendingAddButton: {
    alignSelf: 'center',
    marginTop: 40,
  },
  pendingAddButtonImage: {
    width: 302,
    height: 42,
  },

  // 已完成任务卡
  completedTaskCardWrapper: {
    width: 358,
    alignSelf: 'center',
    borderRadius: 12,
    overflow: 'hidden',
  },
  completedTaskBackground: {
    width: '100%',
  },
  completedTaskBackgroundImage: {
    borderRadius: 12,
  },
  completedTaskContent: {
    padding: 15,
  },
  completedTaskTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#7A3C10',
    marginBottom: 8,
  },
  completedTaskList: {
    width: '100%',
  },
  completedTaskItem: {
    width: '100%',
    height: 46,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 8,
    gap: 10,
  },
  completedTaskItemCircle: {
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: '#7A3C10',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedTaskCheckImage: {
    width: 20,
    height: 20,
  },
  completedTaskItemCheck: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 14,
  },
  completedTaskItemText: {
    flex: 1,
    fontSize: 14,
    color: '#7A3C10',
    textDecorationLine: 'line-through',
  },
  completedTaskItemTime: {
    fontSize: 12,
    color: '#909090',
  },
  completedTaskEmpty: {
    fontSize: 14,
    color: '#7A3C10',
    textAlign: 'center',
    paddingVertical: 20,
  },

  // 返回按钮：absolute 固定在左上角，与"今日任务"标题水平居中对齐
  backButton: {
    position: 'absolute',
    top: 82,
    left: 12,
    zIndex: 10,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 26,
    color: '#000000',
    fontWeight: '600',
    lineHeight: 28,
  },

  // 「添加任务」弹窗
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    width: 360,
    aspectRatio: 1448 / 1096,
    maxHeight: '80%',
  },
  modalBackground: {
    width: '100%',
    height: '100%',
  },
  modalCloseButton: {
    position: 'absolute',
    top: '7%',
    right: '4%',
    width: 44,
    height: 44,
  },
  modalInput: {
    position: 'absolute',
    top: '19%',
    left: '4%',
    right: '4%',
    bottom: '30%',
    fontSize: 16,
    color: '#C4711E',
    padding: 14,
    textAlignVertical: 'top',
    borderWidth: 0,
    backgroundColor: 'transparent',
    marginTop: 10,
  },
  modalConfirmButton: {
    position: 'absolute',
    bottom: '6%',
    left: '9%',
    right: '9%',
    height: '13%',
  },
});
