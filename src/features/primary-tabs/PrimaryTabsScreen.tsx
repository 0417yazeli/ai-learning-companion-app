import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  getNextPlanIndex,
  getPlanCardLayoutState,
  getPreviousPlanIndex,
  PLAN_CARD_MOTION,
  PLAN_CAROUSEL_AUTOPLAY_MS,
} from './planCarousel';
import { LinearGradient } from 'expo-linear-gradient';
import { communityEntryCards, communityPosts, type CommunityPostImageLayout, type CommunityPostKey } from './communityPageData';
import { profileHistoryColumns, profileQuickEntries, profileUtilityItems, type ProfileHistoryColumn, type ProfileUtilityItem } from './profilePageData';
import { trainingAssetMap } from './trainingAssetMap';
import { trainingPageConfig } from './trainingPageConfig';

export type TabKey = 'study' | 'plan' | 'community' | 'profile';

const moodEchoAssets: Record<MoodPickerKey, { front: any; back: any }> = {
  happy: {
    front: require('../../../assets/primary-tabs/mood-echo/happy-front.png'),
    back: require('../../../assets/primary-tabs/mood-echo/happy-back.png'),
  },
  worry: {
    front: require('../../../assets/primary-tabs/mood-echo/worry-front-new.png'),
    back: require('../../../assets/primary-tabs/mood-echo/worry-back-new.png'),
  },
  tired: {
    front: require('../../../assets/primary-tabs/mood-echo/tired-front.png'),
    back: require('../../../assets/primary-tabs/mood-echo/tired-back.png'),
  },
  calm: {
    front: require('../../../assets/primary-tabs/mood-echo/calm-front.png'),
    back: require('../../../assets/primary-tabs/mood-echo/calm-back.png'),
  },
};
type StudyMode = 'video' | 'training';
type PlanSecondaryMode = 'ai-path' | 'target-setting';
type MoodPickerKey = 'happy' | 'worry' | 'tired' | 'calm';
const MOBILE_CANVAS_WIDTH = 402;

type PrimaryTabsScreenProps = {
  onBackToAuth?: () => void;
  onOpenOnboarding?: () => void;
  onOpenMood?: () => void;
  onOpenExamPlan?: () => void;
  onOpenExamPlanForm?: () => void;
  onOpenCheckin?: () => void;
  onOpenDailyTask?: () => void;
  onOpenPersona?: () => void;
  onOpenMoodPicker?: () => void;
  initialShowFirstTaskModal?: boolean;
  onFirstTaskModalConsumed?: () => void;
  initialTab?: TabKey;
  moodEcho?: { moodKey: MoodPickerKey; text: string } | null;
};

const assets = {
  background: require('../../../assets/profile-page/page-bg.png'),
  cityHero: require('../../../assets/primary-tabs/bgc2.png'),
  deskHero: require('../../../assets/primary-tabs/bgc3.png'),
  target: require('../../../assets/primary-tabs/TARGET.png'),
  result: require('../../../assets/primary-tabs/RESULT.png'),
  tabStudy: require('../../../assets/primary-tabs/learning.svg'),
  tabPlan: require('../../../assets/primary-tabs/button2.png'),
  tabCommunity: require('../../../assets/primary-tabs/button3.png'),
  tabProfile: require('../../../assets/primary-tabs/button4.png'),
  mascotCenter: require('../../../assets/primary-tabs/icon1.png'),
  mascotMain: require('../../../assets/primary-tabs/icon1.png'),
  mascotTiny: require('../../../assets/primary-tabs/icon2.png'),
  mascotNote: require('../../../assets/primary-tabs/icon3.png'),
  mascotMedal: require('../../../assets/primary-tabs/icon4.png'),
  moodSleep: require('../../../assets/primary-tabs/mood-sleep.png'),
  moodAwake: require('../../../assets/primary-tabs/mood-awake.png'),
  moodHappy: require('../../../assets/primary-tabs/mood-happy.png'),
  moodWorry: require('../../../assets/primary-tabs/mood-worry.png'),
  mascotQuestion: require('../../../assets/primary-tabs/icon42.png'),
  mascotArrow: require('../../../assets/primary-tabs/icon44.png'),
  mascotCoach: require('../../../assets/primary-tabs/icon45.png'),
  mascotSeat: require('../../../assets/primary-tabs/icon46.png'),
  mascotBook: require('../../../assets/primary-tabs/icon47.png'),
  icon10: require('../../../assets/primary-tabs/icon10.png'),
  icon11: require('../../../assets/primary-tabs/icon11.png'),
  icon12: require('../../../assets/primary-tabs/icon12.png'),
  icon13: require('../../../assets/primary-tabs/icon13.png'),
  icon14: require('../../../assets/primary-tabs/icon14.png'),
  icon15: require('../../../assets/primary-tabs/icon15.png'),
  icon16: require('../../../assets/primary-tabs/icon16.png'),
  icon17: require('../../../assets/primary-tabs/icon17.png'),
  chipLaptop: require('../../../assets/primary-tabs/icon52.png'),
  chipPlanet: require('../../../assets/primary-tabs/icon53.png'),
  video1: require('../../../assets/primary-tabs/video1.png'),
  video2: require('../../../assets/primary-tabs/video2.png'),
  video3: require('../../../assets/primary-tabs/video3.png'),
  video4: require('../../../assets/primary-tabs/video4.png'),
  studySectionRecommend: require('../../../assets/primary-tabs/study-section-recommend.png'),
  studySectionRecommendLarge: require('../../../assets/primary-tabs/study-section-recommend-large.png'),
  studyRankingTop3: require('../../../assets/primary-tabs/study-ranking-top3.png'),
  studyRankingNew: require('../../../assets/primary-tabs/study-ranking-new.png'),
  studyGoalTabDivider: require('../../../assets/primary-tabs/study-goal-tab-divider.png'),
  studyGoalTabActiveBg: require('../../../assets/primary-tabs/study-goal-tab-active-bg.png'),
  trainingSprintSticker: require('../../../assets/primary-tabs/training-sprint-sticker.png'),
  trainingSummarySticker: require('../../../assets/primary-tabs/training-summary-sticker.png'),
  studySyncDecor: require('../../../assets/primary-tabs/study-sync-decor.svg'),
  studyCourseDecor: require('../../../assets/primary-tabs/study-course-decor.svg'),
  studyGuideDecor: require('../../../assets/primary-tabs/study-guide-decor.png'),
  studySearchIconImage: require('../../../assets/primary-tabs/Frame.png'),
  checkinMascot: require('../../../assets/checkin/profile.png'),
  checkinPopupBg: require('../../../assets/checkin/checkin-popup-bg.png'),
  planTargetCardBg: require('../../../assets/primary-tabs/plan-target-card-bg.png'),
  planTargetQuoteCard: require('../../../assets/primary-tabs/plan-target-quote-card.png'),
  planTargetShortGoalLabel: require('../../../assets/primary-tabs/plan-target-short-goal-label.png'),
  planTargetLongGoalLabel: require('../../../assets/primary-tabs/plan-target-long-goal-label.png'),
  planTargetActionIcon: require('../../../assets/primary-tabs/plan-target-action-icon.png'),
  planTargetHeaderImage: require('../../../assets/primary-tabs/plan-target-header-image.png'),
  planTargetDecorRight: require('../../../assets/primary-tabs/plan-target-decor-right.png'),
  planTargetDecorLeft: require('../../../assets/primary-tabs/plan-target-decor-left.png'),
  planTargetEditButton: require('../../../assets/primary-tabs/plan-target-edit-button.png'),
  planTargetArrowCollapsed: require('../../../assets/primary-tabs/target-arrow-collapsed.png'),
  planTargetArrowExpanded: require('../../../assets/primary-tabs/target-arrow-expanded.png'),
  planSwitchButton: require('../../../assets/primary-tabs/plan-switch-button.png'),
  planTargetGoalIcon: require('../../../assets/primary-tabs/target-goal-icon.png'),
  planTargetDividerLine: require('../../../assets/primary-tabs/plan-target-divider-line.png'),
  planTargetTimeIcon: require('../../../assets/primary-tabs/plan-target-time-icon.png'),
  planTargetBottomCardBg: require('../../../assets/primary-tabs/plan-target-bottom-card-bg.png'),
  planRecommendationStudyBg: require('../../../assets/primary-tabs/plan-recommendation-study-bg.png'),
  planRecommendationKnowledgeBg: require('../../../assets/primary-tabs/plan-recommendation-knowledge-bg.png'),
  planRecommendationExamBg: require('../../../assets/primary-tabs/plan-recommendation-exam-bg.png'),
  planTargetCaseContent: require('../../../assets/primary-tabs/plan-target-case-content.png'),
  planTargetResultTitle: require('../../../assets/primary-tabs/plan-target-result-title.png'),
  planTargetResultDesc: require('../../../assets/primary-tabs/plan-target-result-desc.png'),
  course1: require('../../../assets/primary-tabs/study-course-banner.png'),
  course2: require('../../../assets/primary-tabs/course2.png'),
  course3: require('../../../assets/primary-tabs/course3.png'),
  course4: require('../../../assets/primary-tabs/study-course-banner.png'),
  communityJessica: require('../../../assets/community-page/post-jessica.png'),
  communityMinbie1: require('../../../assets/community-page/post-minbie-1.png'),
  communityMinbie2: require('../../../assets/community-page/post-minbie-2.png'),
  communityMinbie3: require('../../../assets/community-page/post-minbie-3.png'),
  communityMinbie4: require('../../../assets/community-page/post-minbie-4.png'),
  communityMinbie5: require('../../../assets/community-page/post-minbie-5.png'),
  communityCaaary: require('../../../assets/community-page/post-caaary.png'),
  communityEntryPartner: require('../../../assets/community-page/entry-partner.png'),
  communityEntryStudyRoom: require('../../../assets/community-page/entry-study-room.png'),
  communityEntryCareer: require('../../../assets/community-page/entry-career.png'),
  communityEntryHelp: require('../../../assets/community-page/entry-help.png'),
  communityTopIcon: require('../../../assets/community-page/top-icon.png'),
  communityBanner: require('../../../assets/community-page/community-banner.png'),
  communityPostMinbieReplaced: require('../../../assets/community-page/post-minbie-replaced.png'),
  communityPostCaaaryReplaced: require('../../../assets/community-page/post-caaary-replaced.png'),
  profileLoginCard: require('../../../assets/profile-page/login-card.png'),
  profileBackground: require('../../../assets/profile-page/profile-bg-cropped-v2.png'),
  profileLoginDecor: require('../../../assets/profile-page/login-decor.png'),
  profileSectionBar: require('../../../assets/profile-page/section-bar.png'),
  profileAnalysisChart: require('../../../assets/profile-page/analysis-chart.png'),
  profileChevronRight: require('../../../assets/profile-page/profile-chevron-right.png'),
  profileHistoryCourseColumn: require('../../../assets/profile-page/profile-history-course-column.png'),
  profileHistoryVideoColumn: require('../../../assets/profile-page/profile-history-video-column.png'),
  profileHistory1: require('../../../assets/profile-page/profile-history-1.png'),
  profileHistory2: require('../../../assets/profile-page/profile-history-2.png'),
  profileMascotLarge: require('../../../assets/profile-page/mascot-large.png'),
  profileLoginMascot: require('../../../assets/profile-page/profile-login-mascot.png'),
  profileIconGear: require('../../../assets/profile-page/icon-gear.png'),
  profileIconDatabase: require('../../../assets/profile-page/icon-database.png'),
  profileIconQuestion: require('../../../assets/profile-page/icon-question.png'),
  profileIconPuzzle: require('../../../assets/profile-page/icon-puzzle.png'),
  profileIconCV: require('../../../assets/profile-page/icon-cv.png'),
  profileIconA: require('../../../assets/profile-page/icon-a.png'),
  firstTaskTitleBubble: require('../../../assets/first-task-popup/Group 1103.png'),
  firstTaskPopupBg: require('../../../assets/first-task-popup/bgc.png'),
  firstTaskMascot: require('../../../assets/first-task-popup/Group 33 (1) 1.png'),
  firstTaskBtnMine: require('../../../assets/first-task-popup/btn-mine.png'),
  firstTaskClose: require('../../../assets/first-task-popup/Vector.png'),
  firstTaskSkip: require('../../../assets/first-task-popup/跳过.png'),
  firstTaskCompletedChip: require('../../../assets/first-task-popup/已完成.png'),
  firstTaskTodoChip: require('../../../assets/first-task-popup/去完成.png'),
  firstTaskCelebrate: require('../../../assets/first-task-popup/Group 589.png'),
  firstTaskIconProfile: require('../../../assets/first-task-popup/Frame.png'),
  firstTaskIconCheckin: require('../../../assets/first-task-popup/Frame（1）.png'),
  firstTaskIconSprint: require('../../../assets/first-task-popup/Frame（2）.png'),
  firstTaskIconCareer: require('../../../assets/first-task-popup/Frame（3）.png'),
  firstTaskIconPost: require('../../../assets/first-task-popup/Frame（4）.png'),
  firstTaskIconStudyRoom: require('../../../assets/first-task-popup/Frame（5）.png'),
  firstTaskIncompleteChipBg: require('../../../assets/first-task-popup/incomplete-chip-bg.png'),
  firstTaskCompletedChipBg: require('../../../assets/first-task-popup/completed-chip-bg.png'),
  skipConfirmCard: require('../../../assets/first-task-skip/Group 1286.png'),
  skipConfirmMascot: require('../../../assets/first-task-skip/Group 33 (1) 1.png'),
  skipConfirmClose: require('../../../assets/first-task-skip/Vector.png'),
  skipConfirmCelebrate: require('../../../assets/first-task-skip/Group 589.png'),
  skipConfirmTextBanner: require('../../../assets/first-task-skip/完成新手任务，快速解锁全部功能！.png'),
} as const;

const tabs = [
  { key: 'study', label: '学习', icon: assets.tabStudy },
  { key: 'plan', label: '计划', icon: assets.tabPlan },
  { key: 'community', label: '社区', icon: assets.tabCommunity },
  { key: 'profile', label: '我的', icon: assets.tabProfile },
] as const;
const leftTabs = tabs.slice(0, 2);
const rightTabs = tabs.slice(2);

const firstTaskPopupItems = [
  { key: 'profile', title: '查看人物画像', points: '+20', icon: assets.firstTaskIconProfile, completed: false },
  { key: 'checkin', title: '完成一次学习打卡', points: '+10', icon: assets.firstTaskIconCheckin, completed: false },
  { key: 'sprint', title: '完成一次考试冲刺', points: '+30', icon: assets.firstTaskIconSprint, completed: false },
  { key: 'career', title: '完成一次职业规划', points: '+20', icon: assets.firstTaskIconCareer, completed: false },
  { key: 'post', title: '完成一次社区发帖', points: '+30', icon: assets.firstTaskIconPost, completed: false },
  { key: 'study-room', title: '自习室在线10分钟', points: '+10', icon: assets.firstTaskIconStudyRoom, completed: false },
] as const;

const videoCards = [
  { key: 'v1', image: assets.video1, title: '半天英语速成', note: '华中科技大学', stats: '13', likes: '14' },
  { key: 'v2', image: assets.video2, title: '摄影基础', note: '电子科技大学', stats: '1.3万', likes: '23' },
  { key: 'v3', image: assets.video3, title: '美妆课程', note: '纽约大学', stats: '1.3万', likes: '23' },
  { key: 'v4', image: assets.video4, title: '3D动画与特效', note: '中国传媒大学', stats: '1.3万', likes: '23' },
] as const;

const weeklyRankingCards = [
  { key: 'top3', art: assets.studyRankingTop3 },
  { key: 'new', art: assets.studyRankingNew },
] as const;

const studyGoalTasks = ['1.背30个单词', '2.一篇口语跟读', '3.看教学视频'] as const;
const shouldAnimateFirstTaskModal = !(typeof process !== 'undefined' && process.env.JEST_WORKER_ID);
export const FIRST_TASK_MODAL_MOTION = {
  openDurationMs: 360,
  closeDurationMs: 190,
} as const;

const studyQuickActions = [
  { key: 'sync', title: '同步教材', icon: assets.icon10, tone: '#FFE7DC', accessibilityLabel: '打开新手任务' },
  { key: 'course', title: '课程学习', icon: assets.icon11, tone: '#FFE3DC', accessibilityLabel: '打开今日份心情' },
  { key: 'guide', title: '知识归纳', icon: assets.icon12, tone: '#DCECF9', accessibilityLabel: '打开考试规划' },
] as const;

const planRecommendationCards = [
  {
    key: 'knowledge',
    title: '知识规划',
    description: '构建知识图谱 清晰了解学习脉络',
    tone: ['#F5D7CF', '#F1E6DE'],
  },
  {
    key: 'exam',
    title: '考试规划',
    description: '根据考试时间安排学习计划和任务',
    tone: ['#EEE1C7', '#E7F2FF'],
  },
  {
    key: 'study',
    title: '学习规划',
    description: '规划学习顺序和进度 增加针对性的学习资源',
    tone: ['#E7D7E8', '#F7EBDD'],
  },
] as const;

export function PrimaryTabsScreen({
  onBackToAuth,
  onOpenOnboarding,
  onOpenMood,
  onOpenExamPlan,
  onOpenExamPlanForm,
  onOpenCheckin,
  onOpenDailyTask,
  onOpenPersona,
  onOpenMoodPicker,
  initialShowFirstTaskModal = false,
  onFirstTaskModalConsumed,
  initialTab,
  moodEcho,
}: PrimaryTabsScreenProps) {
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab ?? 'study');
  const [isFirstTaskModalVisible, setIsFirstTaskModalVisible] = useState(initialShowFirstTaskModal);
  const firstTaskModalTranslateY = useRef(new Animated.Value(520)).current;
  const [isSkipConfirmVisible, setIsSkipConfirmVisible] = useState(false);
  const hasConsumedInitialFirstTask = useRef(!initialShowFirstTaskModal);
  const [isProfileTaskCompleted, setIsProfileTaskCompleted] = useState(initialShowFirstTaskModal);

  // 底部 Tab 激活态圆圈滑动动画
  const TAB_INDICATOR_X: Record<TabKey, number> = { study: 0, plan: 70, community: 206, profile: 276 };
  const tabIndicatorX = useRef(new Animated.Value(TAB_INDICATOR_X[initialTab ?? 'study'])).current;
  const tabIndicatorBlueOpacity = useRef(new Animated.Value(1)).current;
  const tabIndicatorWarmOpacity = useRef(new Animated.Value(0)).current;
  const prevActiveTabForIndicator = useRef<TabKey>(initialTab ?? 'study');

  useEffect(() => {
    if (initialShowFirstTaskModal && !hasConsumedInitialFirstTask.current) {
      hasConsumedInitialFirstTask.current = true;
      setIsProfileTaskCompleted(true);
      onFirstTaskModalConsumed?.();
    }
  }, [initialShowFirstTaskModal, onFirstTaskModalConsumed]);

  // 底部 Tab 激活态圆圈：全场景 spring 滑动，颜色在跨组时随滑动交叉淡变
  useEffect(() => {
    const prev = prevActiveTabForIndicator.current;
    const next = activeTab;
    if (prev === next) {
      return;
    }
    const nextX = TAB_INDICATOR_X[next];
    const isWarm = next === 'community' || next === 'profile';
    const wasWarm = prev === 'community' || prev === 'profile';
    const colorChanged = isWarm !== wasWarm;

    const animations: Animated.CompositeAnimation[] = [
      Animated.spring(tabIndicatorX, { toValue: nextX, tension: 90, friction: 10, useNativeDriver: true }),
    ];
    if (colorChanged) {
      // 颜色层 opacity 用 JS 驱动（保证测试环境与 SSR 可同步更新）
      animations.push(
        Animated.timing(tabIndicatorBlueOpacity, { toValue: isWarm ? 0 : 1, duration: 280, useNativeDriver: false }),
        Animated.timing(tabIndicatorWarmOpacity, { toValue: isWarm ? 1 : 0, duration: 280, useNativeDriver: false }),
      );
    }

    Animated.parallel(animations).start();

    prevActiveTabForIndicator.current = next;
  }, [activeTab]);
  const skipConfirmModalTranslateY = useRef(new Animated.Value(520)).current;
  const isStudyTab = activeTab === 'study';
  const isPlanTab = activeTab === 'plan';
  const isCommunityTab = activeTab === 'community';
  const isProfileTab = activeTab === 'profile';

  const closeFirstTaskModal = () => {
    if (!shouldAnimateFirstTaskModal) {
      setIsFirstTaskModalVisible(false);
      return;
    }

    Animated.timing(firstTaskModalTranslateY, {
      toValue: 520,
      duration: FIRST_TASK_MODAL_MOTION.closeDurationMs,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setIsFirstTaskModalVisible(false);
      }
    });
  };

  const handleSkipPress = () => {
    setIsSkipConfirmVisible(true);
  };

  const closeSkipConfirm = () => {
    if (!shouldAnimateFirstTaskModal) {
      setIsSkipConfirmVisible(false);
      return;
    }

    Animated.timing(skipConfirmModalTranslateY, {
      toValue: 520,
      duration: FIRST_TASK_MODAL_MOTION.closeDurationMs,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setIsSkipConfirmVisible(false);
      }
    });
  };

  const confirmSkip = () => {
    if (!shouldAnimateFirstTaskModal) {
      setIsSkipConfirmVisible(false);
      closeFirstTaskModal();
      return;
    }

    Animated.timing(skipConfirmModalTranslateY, {
      toValue: 520,
      duration: FIRST_TASK_MODAL_MOTION.closeDurationMs,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setIsSkipConfirmVisible(false);
        closeFirstTaskModal();
      }
    });
  };

  const handleTabPress = (tabKey: TabKey) => {
    setIsFirstTaskModalVisible(false);
    setActiveTab(tabKey);
  };

  const handleBottomIpPress = () => {
    setIsFirstTaskModalVisible(true);
  };

  useEffect(() => {
    if (!shouldAnimateFirstTaskModal) {
      return;
    }

    if (!isFirstTaskModalVisible) {
      firstTaskModalTranslateY.setValue(520);
      return;
    }

    firstTaskModalTranslateY.setValue(520);
    Animated.timing(firstTaskModalTranslateY, {
      toValue: 0,
      duration: FIRST_TASK_MODAL_MOTION.openDurationMs,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  }, [firstTaskModalTranslateY, isFirstTaskModalVisible]);

  useEffect(() => {
    if (!shouldAnimateFirstTaskModal) {
      return;
    }

    if (!isSkipConfirmVisible) {
      skipConfirmModalTranslateY.setValue(520);
      return;
    }

    skipConfirmModalTranslateY.setValue(520);
    Animated.timing(skipConfirmModalTranslateY, {
      toValue: 0,
      duration: FIRST_TASK_MODAL_MOTION.openDurationMs,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  }, [skipConfirmModalTranslateY, isSkipConfirmVisible]);

  const content = useMemo(() => {
    if (activeTab === 'plan') {
      return <PlanTab onOpenExamPlanForm={onOpenExamPlanForm} onOpenMoodPicker={onOpenMoodPicker} moodEcho={moodEcho} />;
    }
    if (activeTab === 'community') {
      return <CommunityTab />;
    }
    return <ProfileTab />;
  }, [activeTab, onOpenExamPlanForm, onOpenMoodPicker]);

  return (
    <ImageBackground source={assets.background} resizeMode="cover" style={styles.page}>
      <View style={styles.overlay}>
        <View style={styles.deviceShell}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={isStudyTab ? styles.studyScrollContent : styles.scrollContent}
          >
            {isStudyTab ? (
              <StudyTab
                onOpenOnboarding={onOpenOnboarding}
                onOpenMood={onOpenMood}
                onOpenExamPlan={onOpenExamPlan}
                onOpenCheckin={onOpenCheckin}
                onOpenDailyTask={onOpenDailyTask}
              />
            ) : isPlanTab ? (
              content
            ) : isCommunityTab ? (
              content
            ) : isProfileTab ? (
              content
            ) : (
              <>
                <View style={styles.header}>
                  <View style={styles.headerLeft}>
                    <Image source={assets.mascotMain} style={styles.avatar} resizeMode="contain" />
                    <View style={styles.headerTextWrap}>
                      <Text style={styles.headerGreeting}>嗨，今天也要同步成长</Text>
                      <Text style={styles.headerNote}>AI 学习陪伴 App · 四个一级页面首版</Text>
                    </View>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="返回登录注册页"
                    onPress={onBackToAuth}
                    style={styles.backChip}
                  >
                    <Text style={styles.backChipText}>返回</Text>
                  </Pressable>
                </View>

                <View style={styles.searchRow}>
                  <View style={styles.searchPill}>
                    <Text style={styles.searchText}>搜索课程、计划、社区话题</Text>
                  </View>
                  <View style={styles.badgePill}>
                    <Text style={styles.badgeText}>同步中</Text>
                  </View>
                </View>
                {content}
              </>
            )}
          </ScrollView>

        <View testID="primary-bottom-tabs" style={styles.bottomTabs}>
          <View testID="bottom-tabs-main-row" style={styles.bottomTabsMainRow}>
            <Animated.View
              testID="bottom-tab-indicator"
              style={[
                styles.tabIndicator,
                {
                  transform: [{ translateX: tabIndicatorX }],
                  pointerEvents: 'none',
                },
              ]}
            >
              <Animated.View
                testID="bottom-tab-indicator-blue"
                style={[styles.tabIndicatorLayer, { backgroundColor: '#CDEAFA', opacity: tabIndicatorBlueOpacity }]}
              />
              <Animated.View
                testID="bottom-tab-indicator-warm"
                style={[styles.tabIndicatorLayer, { backgroundColor: '#FFE2CD', opacity: tabIndicatorWarmOpacity }]}
              />
            </Animated.View>
            <View testID="bottom-tabs-left-group" style={styles.bottomTabsSideGroup}>
              {leftTabs.map((tab) => {
                const isActive = tab.key === activeTab;

                return (
                  <Pressable
                    key={tab.key}
                    testID={`bottom-tab-${tab.key}`}
                    accessibilityRole="button"
                    accessibilityLabel={`切换到${tab.label}页`}
                    onPress={() => handleTabPress(tab.key)}
                    style={styles.tabButton}
                  >
                    <Image source={tab.icon} style={styles.tabIcon} resizeMode="contain" />
                    <Text style={styles.tabLabel}>{tab.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              testID="bottom-tabs-ip-button"
              accessibilityRole="button"
              accessibilityLabel="打开中间新手任务按钮"
              onPress={handleBottomIpPress}
              style={styles.bottomTabsIpButton}
            >
              <Image source={assets.mascotCenter} style={styles.bottomTabsIpIcon} resizeMode="contain" />
            </Pressable>

            <View testID="bottom-tabs-right-group" style={styles.bottomTabsSideGroup}>
              {rightTabs.map((tab) => {
                const isActive = tab.key === activeTab;

                return (
                  <Pressable
                    key={tab.key}
                    testID={`bottom-tab-${tab.key}`}
                    accessibilityRole="button"
                    accessibilityLabel={`切换到${tab.label}页`}
                    onPress={() => handleTabPress(tab.key)}
                    style={styles.tabButton}
                  >
                    <Image source={tab.icon} style={styles.tabIcon} resizeMode="contain" />
                    <Text style={styles.tabLabel}>{tab.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
          {isFirstTaskModalVisible ? (
            <View testID="first-task-modal-overlay" style={styles.firstTaskModalOverlay}>
              <Pressable
                testID="first-task-modal-backdrop"
                accessibilityRole="button"
                accessibilityLabel="关闭首次任务弹窗遮罩"
                onPress={closeFirstTaskModal}
                style={styles.firstTaskModalBackdrop}
              />
              <Animated.View
                testID="first-task-modal-sheet"
                style={
                  shouldAnimateFirstTaskModal
                    ? [styles.firstTaskModalSheet, { transform: [{ translateY: firstTaskModalTranslateY }] }]
                    : styles.firstTaskModalSheet
                }
              >
                <View style={styles.firstTaskModalMascotFloat} pointerEvents="none">
                  <Image source={assets.firstTaskMascot} style={styles.firstTaskModalMascot} resizeMode="contain" />
                </View>
                <View testID="first-task-modal-card" style={styles.firstTaskModalCard}>
                  <Image source={assets.firstTaskPopupBg} style={styles.firstTaskModalCardBackground} resizeMode="cover" />
                  <View style={styles.firstTaskModalHandle} />
                  <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="跳过首次任务弹窗"
                      onPress={handleSkipPress}
                      style={styles.firstTaskModalSkipButton}
                    >
                      <Image source={assets.firstTaskSkip} style={styles.firstTaskModalSkipImage} resizeMode="contain" />
                    </Pressable>
                  <View style={styles.firstTaskModalHeroRow}>
                    <View style={styles.firstTaskModalHeroCopy}>
                      <Image source={assets.firstTaskTitleBubble} style={styles.firstTaskModalTitleBubble} resizeMode="contain" />
                    </View>
                  </View>
                  <View testID="first-task-modal-task-list" style={styles.firstTaskModalTaskList}>
                    {firstTaskPopupItems.map((item) => {
                      const isCompleted = item.key === 'profile' ? isProfileTaskCompleted : item.completed;
                      return (
                      <Pressable
                        key={item.key}
                        testID={`first-task-modal-task-card-${item.key}`}
                        style={styles.firstTaskModalTaskCard}
                        onPress={item.key === 'profile' && onOpenPersona ? () => onOpenPersona() : undefined}
                      >
                        <View style={styles.firstTaskModalTaskLeading}>
                          <Image source={item.icon} style={styles.firstTaskModalTaskIcon} resizeMode="contain" />
                        </View>
                        <View style={styles.firstTaskModalTaskCopy}>
                          <Text style={styles.firstTaskModalTaskTitle}>{item.title}</Text>
                          <Text style={styles.firstTaskModalTaskPoints}>
                            获得积分
                            <Text style={styles.firstTaskModalTaskPointsValue}>{item.points}</Text>
                          </Text>
                        </View>
                        {isCompleted ? (
                          <View style={styles.firstTaskModalCompletedChip}>
                            <Image source={assets.firstTaskCompletedChipBg} style={styles.firstTaskModalCompletedChipBackground} resizeMode="cover" />
                            <Text style={styles.firstTaskModalCompletedChipText}>已完成</Text>
                          </View>
                        ) : (
                          <View style={styles.firstTaskModalIncompleteChip}>
                            <Image source={assets.firstTaskIncompleteChipBg} style={styles.firstTaskModalIncompleteChipBackground} resizeMode="cover" />
                            <Text style={styles.firstTaskModalIncompleteChipText}>去完成</Text>
                          </View>
                        )}
                      </Pressable>
                      );
                    })}
                  </View>
                  <Image source={assets.firstTaskCelebrate} style={styles.firstTaskModalCelebrate} resizeMode="contain" />
                  <Image source={assets.firstTaskBtnMine} style={styles.firstTaskModalBtnMine} resizeMode="contain" />
                  <Pressable
                    testID="first-task-modal-close-button"
                    accessibilityRole="button"
                    accessibilityLabel="关闭首次任务弹窗"
                    onPress={closeFirstTaskModal}
                    style={styles.firstTaskModalBottomCloseButton}
                  >
                    <Image source={assets.firstTaskClose} style={styles.firstTaskModalCloseIcon} resizeMode="contain" />
                  </Pressable>
                </View>
              </Animated.View>
            </View>
          ) : null}
          {isSkipConfirmVisible ? (
            <View testID="skip-confirm-modal-overlay" style={styles.firstTaskModalOverlay}>
              <Pressable
                testID="skip-confirm-modal-backdrop"
                accessibilityRole="button"
                accessibilityLabel="关闭确认跳过弹窗遮罩"
                onPress={closeSkipConfirm}
                style={styles.firstTaskModalBackdrop}
              />
              <Animated.View
                testID="skip-confirm-modal-sheet"
                style={
                  shouldAnimateFirstTaskModal
                    ? [styles.skipConfirmSheet, { transform: [{ translateY: skipConfirmModalTranslateY }] }]
                    : styles.skipConfirmSheet
                }
              >
                <View testID="skip-confirm-modal-card" style={styles.skipConfirmCard}>
                  <Image source={assets.skipConfirmCard} style={styles.skipConfirmCardImage} resizeMode="contain" />
                  <Pressable
                    testID="skip-confirm-close"
                    accessibilityRole="button"
                    accessibilityLabel="关闭确认跳过弹窗"
                    onPress={closeSkipConfirm}
                    style={styles.skipConfirmCloseButton}
                  />
                  <View style={styles.skipConfirmButtons}>
                    <Pressable
                      testID="skip-confirm-cancel"
                      accessibilityRole="button"
                      accessibilityLabel="取消"
                      onPress={closeSkipConfirm}
                      style={styles.skipConfirmCancelButton}
                    >
                      <Text style={styles.skipConfirmCancelButtonText}>取消</Text>
                    </Pressable>
                    <Pressable
                      testID="skip-confirm-confirm"
                      accessibilityRole="button"
                      accessibilityLabel="确定"
                      onPress={confirmSkip}
                      style={styles.skipConfirmConfirmButton}
                    >
                      <Text style={styles.skipConfirmConfirmButtonText}>确定</Text>
                    </Pressable>
                  </View>
                </View>
              </Animated.View>
            </View>
          ) : null}
        </View>
      </View>
    </ImageBackground>
  );
}

function StudyTab({
  onOpenOnboarding,
  onOpenMood,
  onOpenExamPlan,
  onOpenCheckin,
  onOpenDailyTask,
}: {
  onOpenOnboarding?: () => void;
  onOpenMood?: () => void;
  onOpenExamPlan?: () => void;
  onOpenCheckin?: () => void;
  onOpenDailyTask?: () => void;
  onOpenPersona?: () => void;
}) {
  const [studyMode, setStudyMode] = useState<StudyMode>('video');
  const isTrainingMode = studyMode === 'training';
  const [checkinDone, setCheckinDone] = useState(false);
  const [showCheckinPopup, setShowCheckinPopup] = useState(false);

  // 视频/训练 标题下方装饰黑线：宽度跟随选中文字
  const studyModeTabWidthsRef = useRef<Record<string, number>>({});
  const studyModeUnderlineWidthAnim = useRef(new Animated.Value(0)).current;
  const animateStudyModeUnderlineTo = useCallback(
    (key: StudyMode) => {
      const width = studyModeTabWidthsRef.current[key] ?? 0;
      Animated.timing(studyModeUnderlineWidthAnim, {
        toValue: width,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    },
    [studyModeUnderlineWidthAnim],
  );
  const handleStudyModeTabTextLayout = useCallback(
    (key: StudyMode, width: number) => {
      const prev = studyModeTabWidthsRef.current[key];
      if (prev === width) {
        return;
      }
      studyModeTabWidthsRef.current[key] = width;
      if (key === studyMode) {
        animateStudyModeUnderlineTo(key);
      }
    },
    [studyMode, animateStudyModeUnderlineTo],
  );
  useEffect(() => {
    animateStudyModeUnderlineTo(studyMode);
  }, [studyMode, animateStudyModeUnderlineTo]);

  return (
    <View style={styles.studyRoot}>
      <View style={styles.studyTopRow}>
        <View style={styles.studyModeTabs}>
          {trainingPageConfig.tabs.map((tab) => {
            const isActive = tab.key === studyMode;

            return (
              <Pressable
                key={tab.key}
                accessibilityRole="button"
                accessibilityLabel={tab.accessibilityLabel}
                onPress={() => setStudyMode(tab.key)}
                style={styles.studyModeTabButton}
              >
                <Text
                  onLayout={(event) =>
                    handleStudyModeTabTextLayout(tab.key, event.nativeEvent.layout.width)
                  }
                  style={
                    isActive
                      ? trainingPageConfig.typography.tabActive
                      : trainingPageConfig.typography.tabInactive
                  }
                >
                  {tab.label}
                </Text>
                {isActive ? (
                  <Animated.View
                    style={[
                      styles.studyModeTabUnderline,
                      { width: studyModeUnderlineWidthAnim },
                    ]}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      {!isTrainingMode ? (
        <View style={styles.studySearchBar}>
          <Image source={assets.studySearchIconImage} style={styles.studySearchIcon} resizeMode="contain" />
          <Text style={styles.studySearchPlaceholder}>
            {isTrainingMode ? trainingPageConfig.search.placeholder : '搜索'}
          </Text>
          <Image source={assets.mascotTiny} style={styles.studySearchMascot} resizeMode="contain" />
        </View>
      ) : null}

      {isTrainingMode ? (
        <TrainingStudyView />
      ) : (
        <>
          <View style={styles.studyGoalCard}>
            <View style={styles.studyGoalHeader}>
              <View style={styles.studyGoalTitleRow}>
                <Text style={styles.studyGoalTitle}>我的学习目标</Text>
                <Text style={styles.studyGoalSetting}>目标设定</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="查看我的学习日历"
                onPress={onOpenCheckin}
              >
              <Text style={styles.studyGoalMore}>查看我的学习日历</Text>
              </Pressable>
            </View>
            <View style={styles.studyGoalPanels}>
              <View style={styles.studyGoalLeftPanel}>
                <View style={styles.studyGoalTaskHeader}>
                  <Text style={styles.studyGoalTaskTitle}>今日任务</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel="打开今日任务" onPress={onOpenDailyTask}>
                    <Text style={styles.studyGoalTaskAction}>查看</Text>
                  </Pressable>
                </View>
                {studyGoalTasks.map((item) => (
                  <View key={item} style={styles.studyGoalTaskChip}>
                    <Text style={styles.studyGoalTaskChipText}>{item}</Text>
                  </View>
                ))}
                <View style={styles.studyProgressTrack}>
                  <View style={styles.studyProgressFill} />
                </View>
                <Text style={styles.studyProgressText}>完成进度60%</Text>
              </View>

              <View style={styles.studyGoalRightPanel}>
                <ImageBackground
                  source={assets.studyGoalTabDivider}
                  style={styles.studyGoalExamTabs}
                  resizeMode="stretch"
                >
                  <ImageBackground
                    source={assets.studyGoalTabActiveBg}
                    style={styles.studyGoalExamTabActiveBg}
                    resizeMode="stretch"
                  >
                    <Text style={styles.studyGoalExamTabActiveText}>考试</Text>
                  </ImageBackground>
                  <View style={styles.studyGoalExamTabInactiveBg}>
                    <Text style={styles.studyGoalExamTabText}>英语四级</Text>
                  </View>
                </ImageBackground>
                <Text style={styles.studyGoalCountdownLabel}>距离考研还有</Text>
                <Text style={styles.studyGoalCountdownValue}>13</Text>
                <Text style={styles.studyGoalCountdownUnit}>天</Text>
                <Text style={styles.studyGoalCountdownDate}>目标日 2025-11-19 星期三</Text>
                {checkinDone ? (
                  <View style={[styles.studyCheckinButton, styles.studyCheckinButtonDone]}>
                    <Text style={styles.studyCheckinButtonText}>已打卡</Text>
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="打开学习打卡"
                    onPress={() => {
                      setCheckinDone(true);
                      setShowCheckinPopup(true);
                    }}
                    style={styles.studyCheckinButton}
                  >
                    <Text style={styles.studyCheckinButtonText}>去打卡</Text>
                  </Pressable>
                )}
                {showCheckinPopup && (
                  <Modal
                    transparent
                    animationType="fade"
                    visible={showCheckinPopup}
                    onRequestClose={() => undefined}
                  >
                    <View style={styles.checkinPopupOverlay}>
                      <View style={styles.checkinPopupCard}>
                        <Image
                          source={assets.checkinPopupBg}
                          style={styles.checkinPopupCardImage}
                          resizeMode="contain"
                        />
                        <Pressable
                          style={styles.checkinPopupCloseButton}
                          accessibilityRole="button"
                          accessibilityLabel="关闭打卡弹窗"
                          onPress={() => setShowCheckinPopup(false)}
                        >
                          <View style={styles.checkinPopupCloseIconCircle}>
                            <Text style={styles.checkinPopupCloseIconText}>✕</Text>
                          </View>
                        </Pressable>
                      </View>
                    </View>
                  </Modal>
                )}
              </View>
            </View>
          </View>

          <View style={styles.studyQuickActionRow}>
            {studyQuickActions.map((item) => {
              if (item.key === 'sync' || item.key === 'course') {
                const decorSource = item.key === 'sync' ? assets.studySyncDecor : assets.studyCourseDecor;
                return (
                  <View
                    key={item.key}
                    style={[styles.studyQuickActionCard, { backgroundColor: item.tone }]}
                  >
                    <Image source={decorSource} style={styles.studyQuickActionDecor} resizeMode="cover" />
                    <Text style={styles.studyQuickActionTitle}>{item.title}</Text>
                  </View>
                );
              }

              if (item.key === 'guide') {
                return (
                  <Pressable
                    key={item.key}
                    accessibilityRole="button"
                    accessibilityLabel={item.accessibilityLabel}
                    onPress={onOpenExamPlan}
                    style={[styles.studyQuickActionCard, { backgroundColor: item.tone }]}
                  >
                    <Image source={assets.studyGuideDecor} style={styles.studyQuickActionDecor} resizeMode="cover" />
                    <Text style={styles.studyQuickActionTitle}>{item.title}</Text>
                  </Pressable>
                );
              }

              return null;
            })}
          </View>

          <View style={styles.studySectionHeader}>
            <View style={styles.studySectionTitleWrap}>
              <Text style={styles.studySectionTitle}>视频推荐</Text>
              <Image source={assets.studySectionRecommend} style={styles.studySectionRecommend} resizeMode="contain" />
            </View>
            <Text style={styles.studySectionMore}>更多</Text>
          </View>

          <Image source={assets.studySectionRecommendLarge} style={styles.studySectionRecommendLarge} resizeMode="contain" />

          <Text style={styles.studyBlockTitle}>本周课程排行</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.studyRankingList}
            accessibilityLabel="本周课程排行滑动列表"
          >
            {weeklyRankingCards.map((card) => (
              <View key={card.key} style={styles.studyRankingCard}>
                <Image source={card.art} style={styles.studyRankingArt} resizeMode="cover" />
              </View>
            ))}
          </ScrollView>

          <Text style={styles.studyBlockTitle}>精品课程</Text>
          <View style={styles.studyCourseStack}>
            <Image source={assets.course4} style={styles.studyCourseBanner} resizeMode="cover" />
            <Image source={assets.course1} style={styles.studyCourseBanner} resizeMode="cover" />
          </View>
        </>
      )}
    </View>
  );
}

export function TrainingStudyView() {
  const sprintCard = trainingPageConfig.secondaryCards.find((card) => card.key === 'training-sprint');
  const recommendationCard = trainingPageConfig.secondaryCards.find((card) => card.key === 'shop-recommendation');

  return (
    <View style={styles.trainingRoot}>
      <View style={styles.trainingFeatureCanvas}>
        <Image
          source={trainingAssetMap['trophyDecoration' as keyof typeof trainingAssetMap]}
          style={styles.trainingTrophyDecoration}
          resizeMode="contain"
        />
        <View
          testID="training-card-subject-challenge"
          style={[styles.trainingFloatingCard, styles.trainingCardSubject]}
        >
          <Image
            source={trainingAssetMap['subjectChallengeBackground' as keyof typeof trainingAssetMap]}
            style={styles.trainingCardSubjectBackground}
            resizeMode="cover"
          />
          <View style={styles.trainingCardContent}>
            <Image
              source={trainingAssetMap['subjectChallengeTitle' as keyof typeof trainingAssetMap]}
              style={styles.trainingCardSubjectTitleImage}
              resizeMode="contain"
            />
            <View style={styles.trainingCardDescriptionGroup}>
              <Text style={styles.trainingCardDescription} numberOfLines={2}>AI根据近期做题为你推荐的闯关</Text>
              <LinearGradient
                colors={['#CAEAFE', '#E5F4FE']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.trainingCardButton}
              >
                <Text style={styles.trainingCardButtonText}>进入</Text>
              </LinearGradient>
            </View>
          </View>
        </View>
        <View
          testID="training-card-smart-paper"
          style={[styles.trainingFloatingCard, styles.trainingCardSmartPaper]}
        >
          <Image
            source={trainingAssetMap['smartPaperBackground' as keyof typeof trainingAssetMap]}
            style={styles.trainingCardSmartPaperBackground}
            resizeMode="cover"
          />
          <Image
            source={trainingAssetMap['smartPaperTitle' as keyof typeof trainingAssetMap]}
            style={styles.trainingCardSmartPaperTitleImage}
            resizeMode="contain"
          />
        </View>
        <View
          testID="training-card-points-ranking"
          style={[styles.trainingFloatingCard, styles.trainingCardRanking]}
        >
          <Image
            source={trainingAssetMap['pointsRankingBackground' as keyof typeof trainingAssetMap]}
            style={styles.trainingCardRankingBackground}
            resizeMode="cover"
          />
          <Image
            source={trainingAssetMap['pointsRankingTitle' as keyof typeof trainingAssetMap]}
            style={styles.trainingCardRankingTitleImage}
            resizeMode="contain"
          />
        </View>
        <View
          testID="training-card-mock-exam"
          style={[styles.trainingFloatingCard, styles.trainingCardMockExam]}
        >
          <Image
            source={trainingAssetMap['mockExamBackground' as keyof typeof trainingAssetMap]}
            style={styles.trainingCardMockExamBackground}
            resizeMode="cover"
          />
          <View style={styles.trainingCardContent}>
            <Image
              source={trainingAssetMap['mockExamTitle' as keyof typeof trainingAssetMap]}
              style={styles.trainingCardMockExamTitleImage}
              resizeMode="contain"
            />
            <View style={styles.trainingCardDescriptionGroup}>
              <Text style={[styles.trainingCardDescription, styles.trainingCardMockExamDescription]} numberOfLines={2}>考试真题训练，智能模拟测试</Text>
              <LinearGradient
                colors={['#FFE7CD', '#FFF3E5']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.trainingCardButton}
              >
                <Text style={styles.trainingCardButtonText}>开始</Text>
              </LinearGradient>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.trainingBanner} testID="training-banner-12-325">
        <Image
          source={trainingAssetMap[trainingPageConfig.banner.backgroundAssetKey]}
          style={styles.trainingBannerBackground}
          resizeMode="cover"
        />
        <Image
          source={trainingAssetMap['bannerDecorationRight' as keyof typeof trainingAssetMap]}
          style={styles.trainingBannerDecorationTopRight}
          resizeMode="contain"
        />
        <Image
          source={trainingAssetMap['bannerDecoration' as keyof typeof trainingAssetMap]}
          style={styles.trainingBannerDecorationBottomLeft}
          resizeMode="contain"
        />
        <View style={styles.trainingBannerCopy}>
          <Text style={styles.trainingBannerTitle} numberOfLines={1}>{trainingPageConfig.banner.title}</Text>
          <Text style={styles.trainingBannerDescription}>{trainingPageConfig.banner.description}</Text>
          <View style={styles.trainingBannerButton}>
            <Text style={styles.trainingBannerButtonText}>{trainingPageConfig.banner.ctaText}</Text>
          </View>
        </View>
        <Image
          source={trainingAssetMap[trainingPageConfig.banner.assetKey]}
          style={styles.trainingBannerMascot}
          resizeMode="contain"
        />
      </View>

      <View style={styles.trainingSecondaryRow}>
        {sprintCard ? (
          <View
            testID="training-card-sprint"
            style={[
              styles.trainingSecondaryCard,
              {
                width: sprintCard.layout.width,
                minHeight: sprintCard.layout.height,
              },
            ]}
          >
            <Image
              source={trainingAssetMap['sprintCardBackground' as keyof typeof trainingAssetMap]}
              style={styles.trainingSecondaryCardBackground}
              resizeMode="cover"
            />
            <Image source={assets.trainingSprintSticker} style={styles.trainingSprintSticker} resizeMode="contain" />
            <Image
              source={trainingAssetMap['sprintTitle' as keyof typeof trainingAssetMap]}
              style={styles.trainingSecondaryTitleImage}
              resizeMode="contain"
            />
            <LinearGradient
              colors={['#D5E89A', '#A7C84F']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.trainingSecondaryActionChip}
            >
              <Text style={styles.trainingSecondaryActionChipText}>开始</Text>
            </LinearGradient>
          </View>
        ) : null}
        {recommendationCard ? (
          <View
            testID="training-card-summary"
            style={[
              styles.trainingSecondaryCard,
              styles.trainingSecondaryRecommendationCard,
              {
                width: recommendationCard.layout.width,
                minHeight: recommendationCard.layout.height,
              },
            ]}
          >
            <Image
              source={trainingAssetMap['summaryCardBackground' as keyof typeof trainingAssetMap]}
              style={styles.trainingSecondaryCardBackground}
              resizeMode="cover"
            />
            <Image source={assets.trainingSummarySticker} style={styles.trainingSprintSticker} resizeMode="contain" />
            <Image
              source={trainingAssetMap['summaryTitle' as keyof typeof trainingAssetMap]}
              style={styles.trainingSecondaryTitleImage}
              resizeMode="contain"
            />
            <LinearGradient
              colors={['#F8C595', '#F1A05A']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.trainingSecondaryActionChip}
            >
              <Text style={styles.trainingSecondaryActionChipText}>查看</Text>
            </LinearGradient>
          </View>
        ) : null}
      </View>

      <View style={styles.trainingRecordsSection}>
        <Text style={styles.trainingRecordsTitle}>{trainingPageConfig.records.title}</Text>
        {trainingPageConfig.records.items.map((item) => (
          <View key={item.key} style={styles.trainingRecordItem}>
            <View style={[styles.trainingRecordAvatarBg, { backgroundColor: item.avatarBackground }]}>
              <Image source={trainingAssetMap[item.avatarAssetKey]} style={styles.trainingRecordAvatar} resizeMode="cover" />
            </View>
            <View style={styles.trainingRecordBody}>
              <Text style={styles.trainingRecordName}>{item.name}</Text>
              <Text style={styles.trainingRecordText}>{item.text}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function PlanTab({ onOpenExamPlanForm, onOpenMoodPicker, moodEcho }: { onOpenExamPlanForm?: () => void; onOpenMoodPicker?: () => void; moodEcho?: { moodKey: MoodPickerKey; text: string } | null }) {
  const isTestEnvironment = process.env.NODE_ENV === 'test';
  const [planMode, setPlanMode] = useState<PlanSecondaryMode>('ai-path');

  // AI路径规划 / 目标设定 标题下方装饰黑线：宽度跟随选中文字
  const planSecondaryTabWidthsRef = useRef<Record<PlanSecondaryMode, number>>({
    'ai-path': 0,
    'target-setting': 0,
  });
  const planSecondaryTabUnderlineAnim = useRef(new Animated.Value(0)).current;
  const animatePlanSecondaryUnderlineTo = useCallback(
    (key: PlanSecondaryMode) => {
      const width = planSecondaryTabWidthsRef.current[key] ?? 0;
      Animated.timing(planSecondaryTabUnderlineAnim, {
        toValue: width,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    },
    [planSecondaryTabUnderlineAnim],
  );
  const handlePlanSecondaryTabTextLayout = useCallback(
    (key: PlanSecondaryMode, width: number) => {
      const prev = planSecondaryTabWidthsRef.current[key];
      if (prev === width) {
        return;
      }
      planSecondaryTabWidthsRef.current[key] = width;
      if (key === planMode) {
        animatePlanSecondaryUnderlineTo(key);
      }
    },
    [planMode, animatePlanSecondaryUnderlineTo],
  );
  useEffect(() => {
    animatePlanSecondaryUnderlineTo(planMode);
  }, [planMode, animatePlanSecondaryUnderlineTo]);
  // 跳转到全新设计的心情选择页面
  const openMoodPicker = () => {
    onOpenMoodPicker?.();
  };
  const [confirmedMoodKey, setConfirmedMoodKey] = useState<MoodPickerKey>('happy');

  // 同步来自 MoodPickerScreen 的选择：更新 confirmedMoodKey + moodCopyByKey
  useEffect(() => {
    if (moodEcho) {
      setConfirmedMoodKey(moodEcho.moodKey);
      setMoodCopyByKey((prev) => ({
        ...prev,
        [moodEcho.moodKey]: moodEcho.text,
      }));
    }
  }, [moodEcho]);

  const [activeIndex, setActiveIndex] = useState(1);
  const [previousIndex, setPreviousIndex] = useState(1);
  const [isShortGoalExpanded, setIsShortGoalExpanded] = useState(false);
  const [isLongGoalExpanded, setIsLongGoalExpanded] = useState(false);
  const [moodCopyByKey, setMoodCopyByKey] = useState<Record<MoodPickerKey, string>>({
    happy: '保持这份快乐，让它像涟漪一样传递给更多人吧~',
    worry: '烦恼像云朵，看着很大却终会飘散。深呼吸，我们一步步拆解它！',
    tired: '辛苦的你像充电中的手机，需要暂停才能满格复活',
    calm: '没关系的，我在这里陪你慢慢等乌云过去。',
  });
  const dragX = useRef(new Animated.Value(0)).current;
  const transitionProgress = useRef(new Animated.Value(1)).current;
  const shortGoalProgress = useRef(new Animated.Value(0)).current;
  const longGoalProgress = useRef(new Animated.Value(0)).current;
  const autoplayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const activeIndexRef = useRef(1);

  const restartAutoplay = () => {
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
    }

    if (isTestEnvironment) {
      autoplayRef.current = null;
      return;
    }

    autoplayRef.current = setInterval(() => {
      animateToIndex(getNextPlanIndex(activeIndexRef.current, planRecommendationCards.length));
    }, PLAN_CAROUSEL_AUTOPLAY_MS);
  };

  const resetDragX = () => {
    Animated.spring(dragX, {
      toValue: 0,
      useNativeDriver: false,
      tension: 58,
      friction: 10,
    }).start();
  };

  const animateToIndex = (nextIndex: number) => {
    if (nextIndex === activeIndexRef.current) {
      resetDragX();
      restartAutoplay();
      return;
    }

    setPreviousIndex(activeIndexRef.current);
    setActiveIndex(nextIndex);
    activeIndexRef.current = nextIndex;

    transitionProgress.stopAnimation();
    transitionProgress.setValue(0);

    Animated.timing(transitionProgress, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setPreviousIndex(nextIndex);
      }
    });

    resetDragX();
    restartAutoplay();
  };

  const showNextCard = () => {
    animateToIndex(getNextPlanIndex(activeIndexRef.current, planRecommendationCards.length));
  };

  const showPreviousCard = () => {
    animateToIndex(getPreviousPlanIndex(activeIndexRef.current, planRecommendationCards.length));
  };

  useEffect(() => {
    if (planMode !== 'ai-path') {
      if (autoplayRef.current) {
        clearInterval(autoplayRef.current);
      }
      return;
    }

    restartAutoplay();

    return () => {
      if (autoplayRef.current) {
        clearInterval(autoplayRef.current);
      }
    };
  }, [planMode]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (isTestEnvironment) {
      return;
    }

    Animated.timing(shortGoalProgress, {
      toValue: isShortGoalExpanded ? 1 : 0,
      duration: isShortGoalExpanded ? 280 : 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [isShortGoalExpanded, shortGoalProgress]);

  useEffect(() => {
    if (isTestEnvironment) {
      return;
    }

    Animated.timing(longGoalProgress, {
      toValue: isLongGoalExpanded ? 1 : 0,
      duration: isLongGoalExpanded ? 280 : 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [isLongGoalExpanded, longGoalProgress]);

  useEffect(
    () => () => {
      if (autoplayRef.current) {
        clearInterval(autoplayRef.current);
      }
      transitionProgress.stopAnimation();
      dragX.stopAnimation();
      shortGoalProgress.stopAnimation();
      longGoalProgress.stopAnimation();
    },
    [dragX, transitionProgress, shortGoalProgress, longGoalProgress],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) =>
          Math.abs(gestureState.dx) > Math.abs(gestureState.dy) && Math.abs(gestureState.dx) > 8,
        onPanResponderGrant: () => {
          if (autoplayRef.current) {
            clearInterval(autoplayRef.current);
          }
        },
        onPanResponderMove: Animated.event([null, { dx: dragX }], { useNativeDriver: false }),
        onPanResponderRelease: (_, gestureState) => {
          const shouldGoNext = gestureState.dx < -36;
          const shouldGoPrevious = gestureState.dx > 36;

          if (shouldGoNext) {
            showNextCard();
            return;
          }

          if (shouldGoPrevious) {
            showPreviousCard();
            return;
          }

          resetDragX();
          restartAutoplay();
        },
        onPanResponderTerminate: () => {
          resetDragX();
          restartAutoplay();
        },
      }),
    [dragX],
  );

  const centerCardTranslateX = dragX.interpolate({
    inputRange: [-80, 0, 80],
    outputRange: [-28, 0, 28],
    extrapolate: 'clamp',
  });
  const shortGoalDetailHeight = isTestEnvironment
    ? (isShortGoalExpanded ? 116 : 0)
    : shortGoalProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 116],
      });
  const longGoalDetailHeight = isTestEnvironment
    ? (isLongGoalExpanded ? 116 : 0)
    : longGoalProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 116],
      });
  const shortGoalDetailOpacity = isTestEnvironment ? (isShortGoalExpanded ? 1 : 0) : shortGoalProgress;
  const longGoalDetailOpacity = isTestEnvironment ? (isLongGoalExpanded ? 1 : 0) : longGoalProgress;

  return (
    <View style={styles.planRoot}>
      <View style={styles.planSecondaryTabs}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="切换到AI路径规划内容"
          onPress={() => setPlanMode('ai-path')}
          style={planMode === 'ai-path' ? undefined : styles.planSecondaryTabIdle}
        >
          <Text
            onLayout={(event) =>
              handlePlanSecondaryTabTextLayout('ai-path', event.nativeEvent.layout.width)
            }
            style={planMode === 'ai-path' ? styles.planSecondaryTabActiveText : styles.planSecondaryTabIdleText}
          >
            AI路径规划
          </Text>
          {planMode === 'ai-path' ? (
            <Animated.View
              style={[
                styles.planSecondaryTabUnderline,
                { width: planSecondaryTabUnderlineAnim },
              ]}
            />
          ) : null}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="切换到目标设定内容"
          onPress={() => setPlanMode('target-setting')}
          style={planMode === 'target-setting' ? undefined : styles.planSecondaryTabIdle}
        >
          <Text
            onLayout={(event) =>
              handlePlanSecondaryTabTextLayout('target-setting', event.nativeEvent.layout.width)
            }
            style={planMode === 'target-setting' ? styles.planSecondaryTabActiveText : styles.planSecondaryTabIdleText}
          >
            目标设定
          </Text>
          {planMode === 'target-setting' ? (
            <Animated.View
              style={[
                styles.planSecondaryTabUnderline,
                { width: planSecondaryTabUnderlineAnim },
              ]}
            />
          ) : null}
        </Pressable>
      </View>

      {planMode === 'ai-path' ? (
        <>
          {confirmedMoodKey && (
            <View style={styles.planMoodEchoContainer}>
              <MoodEchoCard
                moodKey={confirmedMoodKey}
                userText={moodCopyByKey[confirmedMoodKey]}
              />
            </View>
          )}

          <View style={styles.planSwitchRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="打开今日心情页"
              onPress={openMoodPicker}
              style={styles.planSwitchButton}
            >
              <Image
                source={assets.planSwitchButton}
                style={styles.planSwitchButtonImage}
                resizeMode="contain"
              />
            </Pressable>
          </View>

          <Text style={styles.planRecommendationHeading}>学习推荐</Text>

          <View style={styles.planCarouselViewport}>
            {planRecommendationCards.map((card, index) => {
              const previousLayoutState = getPlanCardLayoutState(index, previousIndex, planRecommendationCards.length);
              const layoutState = getPlanCardLayoutState(index, activeIndex, planRecommendationCards.length);
              const isCenter = layoutState === 'center';
              const cardPressHandler =
                layoutState === 'left'
                  ? showPreviousCard
                  : layoutState === 'right'
                  ? showNextCard
                  : isCenter && card.key === 'exam'
                  ? onOpenExamPlanForm
                  : undefined;
              const previousMotion = PLAN_CARD_MOTION[previousLayoutState];
              const nextMotion = PLAN_CARD_MOTION[layoutState];
              const animatedTranslateX = transitionProgress.interpolate({
                inputRange: [0, 1],
                outputRange: [previousMotion.x, nextMotion.x],
              });
              const animatedTranslateY = transitionProgress.interpolate({
                inputRange: [0, 1],
                outputRange: [previousMotion.y, nextMotion.y],
              });
              const animatedScale = transitionProgress.interpolate({
                inputRange: [0, 1],
                outputRange: [previousMotion.scale, nextMotion.scale],
              });
              const animatedRotate = transitionProgress.interpolate({
                inputRange: [0, 1],
                outputRange: [`${previousMotion.rotate}deg`, `${nextMotion.rotate}deg`],
              });
              const animatedRotateY = transitionProgress.interpolate({
                inputRange: [0, 1],
                outputRange: [previousMotion.rotateY, nextMotion.rotateY],
              });
              const cardZIndex = previousLayoutState === 'center' || layoutState === 'center' ? 3 : nextMotion.zIndex;

              return (
                <Animated.View
                  key={card.key}
                  testID={`plan-card-${card.key}`}
                  style={[
                    styles.planRecommendationCard,
                    {
                      backgroundColor: card.tone[0],
                      zIndex: cardZIndex,
                    },
                    {
                      transform: [
                        { perspective: 960 },
                        {
                          translateX: isCenter
                            ? Animated.add(animatedTranslateX, centerCardTranslateX)
                            : animatedTranslateX,
                        },
                        { translateY: animatedTranslateY },
                        { scale: animatedScale },
                        { rotate: animatedRotate },
                        { rotateY: animatedRotateY },
                      ],
                    },
                  ]}
                  {...(isCenter ? panResponder.panHandlers : {})}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${card.title}${isCenter ? '当前居中卡片' : '切换到该推荐卡片'}`}
                    onPress={cardPressHandler}
                    style={styles.planRecommendationCardPressable}
                  >
                    {card.key === 'study' ? (
                      <Image source={assets.planRecommendationStudyBg} style={styles.planRecommendationStudyBg} resizeMode="cover" />
                    ) : card.key === 'knowledge' ? (
                      <Image source={assets.planRecommendationKnowledgeBg} style={styles.planRecommendationKnowledgeBg} resizeMode="cover" />
                    ) : (
                      <Image source={assets.planRecommendationExamBg} style={styles.planRecommendationExamBg} resizeMode="cover" />
                    )}
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>
        </>
      ) : (
        <View style={styles.planTargetSettingRoot}>
          <View style={styles.planTargetSettingHero}>
            <Image
              testID="plan-target-decor-left"
              source={assets.planTargetDecorLeft}
              style={styles.planTargetDecorLeft}
              resizeMode="contain"
            />
            <Image source={assets.mascotMain} style={styles.planTargetSettingMascot} resizeMode="contain" />
            <Image
              testID="plan-target-header-image"
              source={assets.planTargetHeaderImage}
              style={styles.planTargetHeaderImage}
              resizeMode="contain"
            />
            <Image
              testID="plan-target-decor-right"
              source={assets.planTargetDecorRight}
              style={styles.planTargetDecorRight}
              resizeMode="contain"
            />
          </View>

          <View style={styles.planTargetSettingCard}>
            <Image
              source={assets.planTargetCardBg}
              style={styles.planTargetSettingCardBackground}
              resizeMode="cover"
            />
            <Text style={styles.planTargetSettingCardTitle}>小汪根据你的选择为你定制了个性化目标</Text>

            <View style={styles.planTargetGoalItem}>
              <Image
                testID="plan-target-short-goal-label"
                source={assets.planTargetShortGoalLabel}
                style={styles.planTargetGoalLabel}
                resizeMode="contain"
              />
              <View style={styles.planTargetGoalRow}>
                <View style={styles.planTargetGoalValueWrap}>
                  <Image
                    source={assets.planTargetGoalIcon}
                    style={styles.planTargetGoalIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.planTargetGoalValue}>考试</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isShortGoalExpanded ? '收起短期目标详情' : '查看短期目标详情'}
                  onPress={() => setIsShortGoalExpanded((current) => !current)}
                  style={styles.planTargetGoalAction}
                  hitSlop={8}
                >
                  <Text style={styles.planTargetGoalActionText}>{isShortGoalExpanded ? '收起' : '查看详情'}</Text>
                  <Image
                    source={isShortGoalExpanded ? assets.planTargetArrowExpanded : assets.planTargetArrowCollapsed}
                    style={styles.planTargetGoalArrow}
                    resizeMode="contain"
                  />
                </Pressable>
              </View>
              <Animated.View
                testID="short-goal-details-wrap"
                style={[
                  styles.planTargetGoalDetailsWrap,
                  {
                    height: shortGoalDetailHeight,
                    opacity: shortGoalDetailOpacity,
                  },
                ]}
              >
                {isShortGoalExpanded ? (
                  <View style={styles.planTargetGoalDetails}>
                    <Image
                      testID="short-goal-divider"
                      source={assets.planTargetDividerLine}
                      style={styles.planTargetGoalDivider}
                      resizeMode="stretch"
                    />
                    <View style={styles.planTargetGoalDetailRow}>
                      <View style={styles.planTargetGoalDetailLabelRow}>
                        <Image
                          testID="short-goal-time-icon"
                          source={assets.planTargetTimeIcon}
                          style={styles.planTargetGoalDetailLabelIcon}
                          resizeMode="contain"
                        />
                        <Text style={styles.planTargetGoalDetailLabel}>时间段</Text>
                      </View>
                      <Text style={styles.planTargetGoalDetailValue}>当天</Text>
                    </View>
                    <View style={styles.planTargetGoalDetailRow}>
                      <View style={styles.planTargetGoalActionLabel}>
                        <Image
                          testID="plan-target-action-icon"
                          source={assets.planTargetActionIcon}
                          style={styles.planTargetGoalActionIcon}
                          resizeMode="contain"
                        />
                        <Text style={styles.planTargetGoalDetailLabel}>行动</Text>
                      </View>
                      <View style={styles.planTargetGoalActionList}>
                        <Text style={styles.planTargetGoalActionLine}>1.背完所有四级单词</Text>
                        <Text style={styles.planTargetGoalActionLine}>2.刷10套四级模拟试卷</Text>
                      </View>
                    </View>
                  </View>
                ) : null}
              </Animated.View>
            </View>

            <View style={styles.planTargetGoalItem}>
              <Image
                testID="plan-target-long-goal-label"
                source={assets.planTargetLongGoalLabel}
                style={styles.planTargetGoalLabel}
                resizeMode="contain"
              />
              <View style={styles.planTargetGoalRow}>
                <View style={styles.planTargetGoalValueWrap}>
                  <Image
                    source={assets.planTargetGoalIcon}
                    style={styles.planTargetGoalIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.planTargetGoalValue}>英语四级</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isLongGoalExpanded ? '收起长期目标详情' : '查看长期目标详情'}
                  onPress={() => setIsLongGoalExpanded((current) => !current)}
                  style={styles.planTargetGoalAction}
                  hitSlop={8}
                >
                  <Text style={styles.planTargetGoalActionText}>{isLongGoalExpanded ? '收起' : '查看详情'}</Text>
                  <Image
                    source={isLongGoalExpanded ? assets.planTargetArrowExpanded : assets.planTargetArrowCollapsed}
                    style={styles.planTargetGoalArrow}
                    resizeMode="contain"
                  />
                </Pressable>
              </View>
              <Animated.View
                testID="long-goal-details-wrap"
                style={[
                  styles.planTargetGoalDetailsWrap,
                  {
                    height: longGoalDetailHeight,
                    opacity: longGoalDetailOpacity,
                  },
                ]}
              >
                {isLongGoalExpanded ? (
                  <View style={styles.planTargetGoalDetails}>
                    <Image
                      testID="long-goal-divider"
                      source={assets.planTargetDividerLine}
                      style={styles.planTargetGoalDivider}
                      resizeMode="stretch"
                    />
                    <View style={styles.planTargetGoalDetailRow}>
                      <View style={styles.planTargetGoalDetailLabelRow}>
                        <Image
                          testID="long-goal-time-icon"
                          source={assets.planTargetTimeIcon}
                          style={styles.planTargetGoalDetailLabelIcon}
                          resizeMode="contain"
                        />
                        <Text style={styles.planTargetGoalDetailLabel}>时间段</Text>
                      </View>
                      <Text style={styles.planTargetGoalDetailValue}>200天</Text>
                    </View>
                    <View style={styles.planTargetGoalDetailRow}>
                      <View style={styles.planTargetGoalActionLabel}>
                        <Image
                          testID="plan-target-action-icon"
                          source={assets.planTargetActionIcon}
                          style={styles.planTargetGoalActionIcon}
                          resizeMode="contain"
                        />
                        <Text style={styles.planTargetGoalDetailLabel}>行动</Text>
                      </View>
                      <View style={styles.planTargetGoalActionList}>
                        <Text style={styles.planTargetGoalActionLine}>1.背完所有四级单词</Text>
                        <Text style={styles.planTargetGoalActionLine}>2.刷10套四级模拟试卷</Text>
                      </View>
                    </View>
                  </View>
                ) : null}
              </Animated.View>
            </View>

            <Pressable accessibilityRole="button" accessibilityLabel="修改当前目标" style={styles.planTargetSettingButton}>
              <Image
                source={assets.planTargetEditButton}
                style={styles.planTargetSettingButtonImage}
                resizeMode="stretch"
              />
            </Pressable>
          </View>

          <Image
            testID="plan-target-quote-card"
            source={assets.planTargetQuoteCard}
            style={styles.planTargetQuoteCard}
            resizeMode="contain"
          />

          <View style={styles.planTargetBottomRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="打开目标案例参考" style={[styles.planTargetBottomCard, styles.planTargetBottomCardWithBg]}>
              <Image
                source={assets.planTargetBottomCardBg}
                style={styles.planTargetBottomCardBackground}
                resizeMode="cover"
              />
              <Image
                source={assets.planTargetCaseContent}
                style={styles.planTargetCaseContent}
                resizeMode="contain"
              />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="打开成果展示" style={[styles.planTargetBottomCard, styles.planTargetBottomCardWithBg, { transform: [{ translateX: -20 }] }]}>
              <Image
                source={assets.planTargetBottomCardBg}
                style={styles.planTargetBottomCardBackground}
                resizeMode="cover"
              />
              <View style={styles.planTargetResultStack}>
                <Image
                  source={assets.planTargetResultTitle}
                  style={styles.planTargetResultTitle}
                  resizeMode="contain"
                />
                <Image
                  source={assets.planTargetResultDesc}
                  style={styles.planTargetResultDesc}
                  resizeMode="contain"
                />
              </View>
            </Pressable>
          </View>
        </View>
      )}

    </View>
  );
}

// 心情回声卡：点击在正面（场景图）/背面（标题+用户文案）之间翻转
function MoodEchoCard({ moodKey, userText }: { moodKey: MoodPickerKey; userText: string }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;

  const handleFlip = () => {
    const next = !isFlipped;
    setIsFlipped(next);
    Animated.timing(flipAnim, {
      toValue: next ? 1 : 0,
      duration: 600,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  // 正面：0deg -> 180deg（翻到背面）
  const frontRotateY = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  // 背面：-180deg -> 0deg（翻到正面）
  const backRotateY = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-180deg', '0deg'],
  });
  // 正面：翻转过半（>0.5）时彻底隐藏
  const frontOpacity = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0],
  });
  // 背面：翻转过半（>0.5）时显示
  const backOpacity = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  const assets = moodEchoAssets[moodKey];

  // 把文案拆成两行：优先在中点附近找自然标点（，。！？、；：）作为换行点
  const [line1, line2] = splitIntoTwoLines(userText);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="翻看心情卡"
      onPress={handleFlip}
      style={styles.planMoodEchoCardPressable}
      testID="plan-mood-echo-card"
    >
      {/* 正面：场景图案 */}
      <Animated.View
        style={[
          styles.planMoodEchoCardFace,
          {
            opacity: frontOpacity,
            transform: [{ perspective: 1000 }, { rotateY: frontRotateY }],
          },
        ]}
        pointerEvents={isFlipped ? 'none' : 'auto'}
      >
        <Image
          source={assets.front}
          style={styles.planMoodEchoImage}
          resizeMode="contain"
          testID="plan-mood-echo-image"
        />
      </Animated.View>
      {/* 背面：标题气泡 + 用户文案（叠加在"标题"和"波浪线"之间） */}
      <Animated.View
        style={[
          styles.planMoodEchoCardFace,
          {
            opacity: backOpacity,
            transform: [{ perspective: 1000 }, { rotateY: backRotateY }],
          },
        ]}
        pointerEvents={isFlipped ? 'auto' : 'none'}
      >
        <Image
          source={assets.back}
          style={styles.planMoodEchoImage}
          resizeMode="contain"
        />
        <View style={styles.planMoodEchoBackTextWrap} pointerEvents="none">
          {line1 ? (
            <Text
              style={styles.planMoodEchoBackText}
              testID="plan-mood-echo-back-text-1"
            >
              {line1}
            </Text>
          ) : null}
          {line2 ? (
            <Text
              style={styles.planMoodEchoBackText}
              testID="plan-mood-echo-back-text-2"
            >
              {line2}
            </Text>
          ) : null}
        </View>
      </Animated.View>
    </Pressable>
  );
}

// 将文案按自然标点拆成最多两行（左对齐到波浪线左端）
function splitIntoTwoLines(text: string): [string, string] {
  const trimmed = (text ?? '').trim();
  if (!trimmed) return ['', ''];
  if (trimmed.length <= 10) return [trimmed, ''];

  const mid = Math.floor(trimmed.length / 2);
  // 优先找中点附近的自然标点作为换行点
  const punctuations = ['，', '。', '、', '！', '？', '；', '：', ',', '.', '!', '?', ';', ':'];
  let bestIdx = -1;
  let bestDist = Infinity;
  for (const p of punctuations) {
    let idx = trimmed.indexOf(p, mid);
    while (idx !== -1) {
      const dist = Math.abs(idx - mid);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
      // 继续往左找，看是否有更近的
      if (idx === 0) break;
      idx = trimmed.indexOf(p, idx - 1 >= 0 ? idx - 1 : 0);
      if (idx >= trimmed.length - 1) break;
    }
  }
  if (bestIdx !== -1 && bestDist <= mid) {
    const a = trimmed.slice(0, bestIdx + 1).trim();
    const b = trimmed.slice(bestIdx + 1).trim();
    if (a && b) return [a, b];
  }
  // 没有合适的标点，按字符中点硬拆
  return [trimmed.slice(0, mid), trimmed.slice(mid)];
}

function getCommunityEntryAsset(key: 'partner' | 'study-room' | 'career' | 'help') {
  if (key === 'partner') {
    return assets.communityEntryPartner;
  }

  if (key === 'study-room') {
    return assets.communityEntryStudyRoom;
  }

  if (key === 'career') {
    return assets.communityEntryCareer;
  }

  return assets.communityEntryHelp;
}

const COMMUNITY_ENTRY_ASPECT_RATIOS: Record<'partner' | 'study-room' | 'career' | 'help', number> = {
  partner: 101 / 117,
  'study-room': 91 / 117,
  career: 91 / 117,
  help: 93 / 118,
};

const COMMUNITY_POST_BANNER_ASSETS: Record<string, number> = {
  banner: assets.communityBanner,
  'minbie-replaced': assets.communityPostMinbieReplaced,
  'caaary-replaced': assets.communityPostCaaaryReplaced,
};

function getCommunityPostImages(key: string) {
  if (key === 'jessica') {
    return [assets.communityJessica];
  }

  if (key === 'minbie') {
    return [
      assets.communityMinbie1,
      assets.communityMinbie2,
      assets.communityMinbie3,
      assets.communityMinbie4,
      assets.communityMinbie5,
    ];
  }

  return [assets.communityCaaary];
}

function renderCommunityImageBlock(postKey: string, layout: CommunityPostImageLayout) {
  const images = getCommunityPostImages(postKey);

  if (layout === 'single-landscape') {
    return (
      <View style={styles.communitySingleLandscape}>
        <Image
          source={images[0]}
          testID={`community-image-${postKey}-0`}
          style={[styles.communitySingleImage, styles.communitySingleLandscapeImage]}
          resizeMode="cover"
        />
      </View>
    );
  }

  if (layout === 'five-grid') {
    return (
      <View style={styles.communityFiveGrid}>
        {images.map((imageSource, index) => (
          <Image
            key={`community-grid-${index}`}
            source={imageSource}
            testID={`community-image-${postKey}-${index}`}
            style={[styles.communityFiveGridItem, index === 4 ? styles.communityFiveGridItemWide : null]}
            resizeMode="cover"
          />
        ))}
      </View>
    );
  }

  return (
    <View style={styles.communitySinglePortrait}>
      <Image
        source={images[0]}
        testID={`community-image-${postKey}-0`}
        style={[styles.communitySingleImage, styles.communitySinglePortraitImage]}
        resizeMode="cover"
      />
    </View>
  );
}

function CommunityTab() {
  const [expandedPosts, setExpandedPosts] = useState<Record<string, boolean>>({
    minbie: false,
    caaary: false,
  });

  const toggleExpandedPost = (postKey: string) => {
    setExpandedPosts((current) => ({
      ...current,
      [postKey]: !current[postKey],
    }));
  };

  return (
    <View testID="community-screen" accessibilityLabel="社区页内容" style={styles.communityPage}>
      <View style={styles.communityTopBar}>
        <Image
          accessibilityLabel="社区页左侧图标"
          source={assets.communityTopIcon}
          style={styles.communityTopIconImage}
          resizeMode="contain"
        />
        <Text testID="community-header-title" accessibilityRole="header" style={styles.communityTopTitle}>
          社区
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="社区页发布入口" style={styles.communityPublishButton}>
          <Text style={styles.communityTopPlus}>+</Text>
        </Pressable>
      </View>

      <View style={styles.communityEntryRow}>
        {communityEntryCards.map((card) => (
          <View
            key={card.key}
            testID={`community-entry-card-${card.key}`}
            accessibilityLabel={`社区入口${card.label}`}
            style={[styles.communityEntryImageCard, { aspectRatio: COMMUNITY_ENTRY_ASPECT_RATIOS[card.key] }]}
          >
            <Image
              source={getCommunityEntryAsset(card.key)}
              style={styles.communityEntryImage}
              resizeMode="cover"
            />
          </View>
        ))}
      </View>

      <View style={styles.communitySectionHeader}>
        <Text testID="community-section-current" style={styles.communitySectionTitle}>
          当前显示：互助站
        </Text>
        <Text testID="community-section-action" style={styles.communitySectionAction}>
          显示全部
        </Text>
      </View>

      <View style={styles.communityPostList}>
        {communityPosts.map((post) =>
          post.imageOnly ? (
            <View
              key={post.key}
              testID={`community-post-${post.key}`}
              style={[styles.communityPostCard, styles.communityPostCardImage, { aspectRatio: post.imageAspectRatio }]}
            >
              <Image source={COMMUNITY_POST_BANNER_ASSETS[post.key]} style={styles.communityPostCardImageInner} resizeMode="cover" />
            </View>
          ) : (
            <View key={post.key} testID={`community-post-${post.key}`} style={styles.communityPostCard}>
              <View style={styles.communityPostHeader}>
                <View style={styles.communityPostAuthorBlock}>
                  <View style={styles.communityAvatarWrap}>
                    <Image source={assets.mascotQuestion} style={styles.communityAvatar} resizeMode="contain" />
                  </View>
                  <View>
                    <Text style={styles.communityAuthorName}>{post.author}</Text>
                    <Text style={styles.communityAuthorTime}>{post.time}</Text>
                  </View>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${post.followLabel} ${post.author}`}
                  style={post.followLabel === '已关注' ? styles.communityFollowChipFilled : styles.communityFollowChip}
                >
                  <Text
                    style={
                      post.followLabel === '已关注'
                        ? styles.communityFollowChipFilledText
                        : styles.communityFollowChipText
                    }
                  >
                    {post.followLabel}
                  </Text>
                </Pressable>
              </View>

            {post.canExpand ? (
              <View style={styles.communityBodyWrap}>
                <Text numberOfLines={expandedPosts[post.key] ? undefined : 2} style={styles.communityBodyText}>
                  {post.body}
                </Text>
                <Text
                  accessibilityLabel={`${expandedPosts[post.key] ? '收起' : '展开'} ${post.author} 的帖子正文`}
                  accessibilityRole="button"
                  onPress={() => toggleExpandedPost(post.key)}
                  style={styles.communityBodyActionText}
                >
                  {expandedPosts[post.key] ? '收起' : '展示更多'}
                </Text>
              </View>
            ) : (
              <Text style={styles.communityBodyText}>{post.body}</Text>
            )}
            {renderCommunityImageBlock(post.key, post.imageLayout)}

            <View style={styles.communityPostFooter}>
              <View style={styles.communityStatGroup}>
                <Text style={styles.communityStatIcon}>♡</Text>
                <Text style={styles.communityStatText}>{post.likes}</Text>
                <Text style={styles.communityStatIcon}>◻</Text>
                <Text style={styles.communityStatText}>{post.comments}</Text>
              </View>
              <Text style={styles.communityMoreIcon}>...</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function getProfileHistoryColumnAsset(key: ProfileHistoryColumn['key']) {
  return key === 'course' ? assets.profileHistoryCourseColumn : assets.profileHistoryVideoColumn;
}

function getProfileQuickEntryIcon(key: 'persona' | 'favorites' | 'mistakes' | 'summary') {
  if (key === 'mistakes') {
    return assets.profileIconDatabase;
  }
  if (key === 'favorites') {
    return assets.profileIconPuzzle;
  }
  if (key === 'persona') {
    return assets.profileIconA;
  }
  return assets.profileIconPuzzle;
}

function getProfileUtilityIcon(key: ProfileUtilityItem['key']) {
  if (key === 'task-center') {
    return assets.profileIconDatabase;
  }
  if (key === 'points') {
    return assets.profileIconPuzzle;
  }
  if (key === 'resume') {
    return assets.profileIconCV;
  }
  if (key === 'share-app') {
    return assets.profileIconA;
  }
  return assets.profileIconQuestion;
}

function ProfileTab() {
  return (
    <View testID="profile-screen" accessibilityLabel="我的页内容" style={styles.profilePage}>
      <View style={styles.profileBackgroundContainer} pointerEvents="none">
        <Image
          source={assets.profileBackground}
          style={styles.profileBackgroundImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['rgba(247, 235, 221, 0)', 'rgba(247, 235, 221, 0.25)', 'rgba(247, 235, 221, 0.85)', '#F7EBDD']}
          locations={[0, 0.35, 0.7, 1]}
          style={styles.profileBackgroundGradient}
          pointerEvents="none"
        />
      </View>

      <View testID="profile-login-card" style={styles.profileLoginCard}>
        <ImageBackground
          source={assets.profileLoginCard}
          style={styles.profileLoginBg}
          resizeMode="stretch"
        >
          <View style={styles.profileLoginContent}>
            <Image source={assets.profileLoginMascot} style={styles.profileLoginMascot} resizeMode="contain" />
            <View style={styles.profileLoginCopy}>
              <Text style={styles.profileLoginTitle}>立即登录/注册</Text>
            </View>
            <Image source={assets.profileChevronRight} style={styles.profileLoginChevron} resizeMode="contain" />
          </View>
        </ImageBackground>
      </View>

      <Image
        source={assets.profileLoginDecor}
        testID="profile-login-decor"
        style={styles.profileLoginDecor}
        resizeMode="contain"
      />

      <View style={styles.profileSectionHeaderWithBar}>
        <Image
          source={assets.profileSectionBar}
          style={styles.profileSectionTitleBar}
          resizeMode="contain"
        />
        <Text style={styles.profileSectionTitle}>学情分析</Text>
      </View>
      <View testID="profile-analysis-section" style={styles.profileAnalysisCard}>
        <Image
          source={assets.profileAnalysisChart}
          testID="profile-analysis-chart"
          style={styles.profileAnalysisChartImage}
          resizeMode="contain"
        />
      </View>

      <View style={styles.profileSectionHeaderWithBar}>
        <Image
          source={assets.profileSectionBar}
          style={styles.profileSectionTitleBar}
          resizeMode="contain"
        />
        <Text style={styles.profileSectionTitle}>历史记录</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.profileHistoryScroll}
        contentContainerStyle={styles.profileHistoryScrollContent}
      >
        <Image
          source={assets.profileHistory1}
          testID="profile-history-1"
          style={styles.profileHistorySlide}
          resizeMode="cover"
        />
        <Image
          source={assets.profileHistory2}
          testID="profile-history-2"
          style={styles.profileHistorySlide}
          resizeMode="cover"
        />
      </ScrollView>

      <View style={styles.profileSectionHeaderWithBar}>
        <Image
          source={assets.profileSectionBar}
          style={styles.profileSectionTitleBar}
          resizeMode="contain"
        />
        <Text style={styles.profileSectionTitle}>常用功能</Text>
      </View>

      <View style={styles.profileUtilityList}>
        {profileUtilityItems.map((item) => (
          <View key={item.key} testID={`profile-utility-${item.key}`} style={styles.profileUtilityRow}>
            <View style={styles.profileUtilityContent}>
              <Image source={getProfileUtilityIcon(item.key)} style={styles.profileUtilityIcon} resizeMode="contain" />
              <Text style={styles.profileUtilityLabel}>{item.label}</Text>
            </View>
            <Image source={assets.profileChevronRight} style={styles.profileUtilityChevron} resizeMode="contain" />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F7EBDD',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 251, 246, 0.55)',
    alignItems: 'center',
  },
  deviceShell: {
    flex: 1,
    width: '100%',
    maxWidth: MOBILE_CANVAS_WIDTH,
  },
  scrollContent: {
    paddingTop: 54,
    paddingHorizontal: 20,
    paddingBottom: 118,
  },
  studyScrollContent: {
    paddingTop: 52,
    paddingHorizontal: 20,
    paddingBottom: 138,
  },
  studyRoot: {
    gap: 14,
  },
  studyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  studyModeTabs: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 25,
  },
  studyModeTabButton: {
    paddingVertical: 2,
  },
  studyModeTabUnderline: {
    height: 2,
    backgroundColor: '#111111',
    borderRadius: 1,
    marginTop: 4,
  },
  studySearchBar: {
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 8,
    gap: 8,
  },
  studySearchIcon: {
    width: 25,
    height: 25,
  },
  studySearchPlaceholder: {
    flex: 1,
    color: '#D49B63',
    fontSize: 14,
    lineHeight: 20,
  },
  studySearchMascot: {
    width: 32,
    height: 32,
  },
  studyGoalCard: {
    borderRadius: 12,
    backgroundColor: '#FFD29B',
    paddingHorizontal: 9,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 8,
  },
  studyGoalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  studyGoalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  studyGoalTitle: {
    color: '#000000',
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '500',
  },
  studyGoalSetting: {
    color: '#7A3C10',
    fontSize: 12,
    lineHeight: 17,
  },
  studyGoalMore: {
    color: '#B77A3E',
    fontSize: 10,
    lineHeight: 14,
    marginTop: 3,
  },
  studyGoalPanels: {
    flexDirection: 'row',
    gap: 6,
  },
  studyGoalLeftPanel: {
    flex: 1,
    minHeight: 118,
    borderRadius: 10,
    backgroundColor: '#FFF7EE',
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 6,
  },
  studyGoalTaskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  studyGoalTaskTitle: {
    color: '#824417',
    fontSize: 14,
    lineHeight: 20,
  },
  studyGoalTaskAction: {
    color: '#B17A4A',
    fontSize: 10,
    lineHeight: 14,
  },
  studyGoalTaskChip: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    backgroundColor: '#D9E8F8',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  studyGoalTaskChipText: {
    color: '#4C5F74',
    fontSize: 9,
    lineHeight: 13,
  },
  studyProgressTrack: {
    marginTop: 'auto',
    width: '100%',
    height: 4,
    borderRadius: 999,
    backgroundColor: '#D8C9B4',
    overflow: 'hidden',
  },
  studyProgressFill: {
    width: '60%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#F0A44C',
  },
  studyProgressText: {
    color: '#C6986C',
    fontSize: 8,
    lineHeight: 11,
  },
  studyGoalRightPanel: {
    width: 166,
    minHeight: 118,
    borderRadius: 10,
    backgroundColor: '#FFF7EE',
    alignItems: 'center',
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 10,
    overflow: 'hidden',
  },
  studyGoalExamTabs: {
    width: 166,
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  studyGoalExamTabActiveBg: {
    flex: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  studyGoalExamTabInactiveBg: {
    flex: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  studyGoalExamTabActiveText: {
    color: '#6C3517',
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '600',
  },
  studyGoalExamTabText: {
    color: '#7A5C48',
    fontSize: 10,
    lineHeight: 14,
  },
  studyGoalCountdownLabel: {
    marginTop: 8,
    color: '#7D5B43',
    fontSize: 12,
    lineHeight: 16,
  },
  studyGoalCountdownValue: {
    marginTop: 2,
    color: '#6C3517',
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '500',
  },
  studyGoalCountdownUnit: {
    position: 'absolute',
    top: 74,
    right: 48,
    color: '#6C3517',
    fontSize: 14,
    lineHeight: 20,
  },
  studyGoalCountdownDate: {
    color: '#B69678',
    fontSize: 8,
    lineHeight: 11,
  },
  studyCheckinButtonDone: {
    backgroundColor: '#C5C5C5',
  },
  studyCheckinButton: {
    marginTop: 'auto',
    width: 102,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F5A126',
    alignItems: 'center',
    justifyContent: 'center',
  },
  studyCheckinButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
  },

  checkinPopupOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  checkinPopupCard: {
    width: 324,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    alignItems: 'center',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
  },
  checkinPopupCardImage: {
    width: '100%',
    aspectRatio: 1536 / 1140,
  },
  checkinPopupCloseButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 56,
    height: 56,
    marginTop: -78,
    marginLeft: 80,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  checkinPopupCloseIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkinPopupCloseIconText: {
    fontSize: 24,
    fontWeight: '700',
    color: 'transparent',
    lineHeight: 26,
  },
  checkinPopupGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
  },
  checkinPopupMascot: {
    width: 120,
    height: 120,
    marginRight: 8,
  },
  checkinPopupTextGroup: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  checkinPopupTitle: {
    color: '#7A3C10',
    fontFamily: 'Akshar',
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 25,
    marginBottom: 4,
  },
  checkinPopupDesc: {
    color: '#FF8D00',
    fontFamily: 'Akshar',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 19,
  },
  checkinPopupLinkRow: {
    position: 'absolute',
    top: 14,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkinPopupLinkText: {
    color: '#B06509',
    fontFamily: 'Akshar',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 19,
  },
  checkinPopupLinkArrow: {
    color: '#B06509',
    fontFamily: 'Akshar',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 14,
    marginLeft: 2,
  },
  studyQuickActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  studyQuickActionCard: {
    width: 100,
    height: 100,
    borderRadius: 24,
    overflow: 'hidden',
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  studyQuickActionTitle: {
    color: '#7A3C10',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    alignSelf: 'center',
  },
  studyQuickActionIcon: {
    width: 72,
    height: 48,
    position: 'absolute',
    right: 0,
    bottom: 0,
  },
  studyQuickActionDecor: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 100,
    height: 100,
  },
  studySectionHeader: {
    marginTop: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  studySectionTitle: {
    color: '#000000',
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '400',
    zIndex: 2,
  },
  studySectionTitleWrap: {
    position: 'relative',
    paddingBottom: 7,
  },
  studySectionRecommend: {
    position: 'absolute',
    left: 0,
    top: 11,
    width: 72,
    height: 15,
    zIndex: 1,
  },
  studySectionRecommendLarge: {
    width: 358,
    height: 351,
    alignSelf: 'center',
    marginTop: 8,
  },
  studySectionMore: {
    color: '#3B2C1F',
    fontSize: 10,
    lineHeight: 14,
  },
  studyVideoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  studyVideoCard: {
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  studyVideoCardTallLeft: {
    width: 174,
    minHeight: 172,
  },
  studyVideoCardTallRight: {
    width: 175,
    minHeight: 177,
  },
  studyVideoCardShort: {
    width: 175,
    minHeight: 112,
  },
  studyVideoImage: {
    width: '100%',
    height: 96,
  },
  studyVideoTitle: {
    color: '#1F1F1F',
    fontSize: 11,
    lineHeight: 15,
    paddingHorizontal: 8,
    paddingTop: 4,
  },
  studyVideoSchool: {
    color: '#7D7D7D',
    fontSize: 8,
    lineHeight: 11,
    paddingHorizontal: 8,
    paddingTop: 2,
  },
  studyVideoMetaRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 8,
    paddingTop: 4,
    paddingBottom: 7,
  },
  studyVideoMetaText: {
    color: '#555555',
    fontSize: 9,
    lineHeight: 12,
  },
  studyBlockTitle: {
    color: '#000000',
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '400',
    marginTop: 6,
  },
  studyRankingList: {
    gap: 12,
    paddingRight: 8,
  },
  studyRankingCard: {
    width: 320,
    height: 210,
    borderRadius: 12,
    overflow: 'hidden',
  },
  studyRankingArt: {
    width: '100%',
    height: '100%',
  },
  studyCourseStack: {
    gap: 10,
  },
  studyCourseBanner: {
    width: '100%',
    height: 203,
    borderRadius: 12,
  },
  trainingRoot: {
    gap: 16,
  },
  trainingFeatureCanvas: {
    position: 'relative',
    height: 302,
    marginTop: 30,
  },
  trainingTrophyDecoration: {
    position: 'absolute',
    right: 105,
    top: -50,
    width: 50,
    height: 50,
  },
  trainingFloatingCard: {
    position: 'absolute',
    overflow: 'hidden',
    borderRadius: 28,
    shadowColor: '#B88C63',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  trainingCardSubject: {
    left: -10,
    top: 0,
    width: 195,
    height: 110,
    borderRadius: 0,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  trainingCardSubjectBackground: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
  },
  trainingCardRanking: {
    right: 5,
    top: 0,
    width: 160,
    height: 55,
    borderRadius: 0,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  trainingCardRankingBackground: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
  },
  trainingCardSmartPaper: {
    left: -10,
    top: 125,
    width: 160,
    height: 55,
    borderRadius: 0,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  trainingCardSmartPaperBackground: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
  },
  trainingCardMockExam: {
    right: 5,
    top: 70,
    width: 195,
    height: 110,
    borderRadius: 0,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  trainingCardMockExamBackground: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
  },
  trainingCardContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 8,
    justifyContent: 'space-between',
  },
  trainingCardSubjectTitleImage: {
    width: 97,
    height: 30,
    marginTop: -10,
  },
  trainingCardMockExamTitleImage: {
    width: 75,
    height: 25,
    marginTop: 0,
    marginLeft: 80,
  },
  trainingCardSmartPaperTitleImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 23,
    alignSelf: 'center',
    width: 71,
    height: 20,
    marginLeft: 70,
  },
  trainingCardDescriptionGroup: {
    gap: 6,
  },
  trainingCardDescription: {
    color: '#FFFFFF',
    fontFamily: 'Akshar',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '400',
  },
  trainingCardMockExamDescription: {
    marginLeft: 5,
  },
  trainingCardButton: {
    alignSelf: 'flex-start',
    width: 66,
    height: 25,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trainingCardButtonText: {
    color: '#FF8D00',
    fontFamily: 'Roboto',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
  },
  trainingCardRankingTitleImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignSelf: 'center',
    width: 67,
    height: 20,
    marginLeft: 10,
  },
  trainingSubjectTitle: {
    color: '#3C2A1F',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '600',
  },
  trainingSubjectSubtitle: {
    marginTop: 14,
    color: '#6C5344',
    fontSize: 12,
    lineHeight: 17,
  },
  trainingSubjectButton: {
    marginTop: 12,
    alignSelf: 'flex-start',
    minWidth: 70,
    borderRadius: 20,
    backgroundColor: '#FFF4E8',
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  trainingSubjectButtonText: {
    color: '#9F6540',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  trainingRankingMascot: {
    position: 'absolute',
    top: -44,
    left: 42,
    width: 64,
    height: 64,
  },
  trainingRankingTitle: {
    color: '#34506A',
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '600',
  },
  trainingRankingCloud: {
    position: 'absolute',
    left: 14,
    bottom: 12,
    width: 46,
    height: 18,
    borderRadius: 10,
    backgroundColor: '#EEF5FA',
  },
  trainingSmartPaperIcon: {
    position: 'absolute',
    left: 16,
    top: 18,
    width: 42,
    height: 32,
    tintColor: '#FFFFFF',
  },
  trainingSmartPaperTitle: {
    marginLeft: 86,
    color: '#7B4E32',
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '600',
  },
  trainingMockExamSubtitle: {
    color: '#5F4D79',
    fontSize: 11,
    lineHeight: 16,
  },
  trainingMockExamButton: {
    position: 'absolute',
    right: 14,
    top: 82,
    borderRadius: 20,
    backgroundColor: '#FFF4E8',
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  trainingMockExamButtonText: {
    color: '#7D658F',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  trainingMockExamTitle: {
    position: 'absolute',
    right: 10,
    bottom: 12,
    color: '#3F3255',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '600',
  },
  trainingBanner: {
    minHeight: 130,
    borderRadius: 24,
    backgroundColor: 'transparent',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
    position: 'relative',
    marginTop: -100,
  },
  trainingBannerBackground: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  trainingBannerDecorationTopRight: {
    position: 'absolute',
    right: 0,
    top: 4,
    width: 120,
    height: 32,
    zIndex: 0,
  },
  trainingBannerDecorationBottomLeft: {
    position: 'absolute',
    left: 0,
    bottom: 4,
    width: 120,
    height: 32,
    zIndex: 0,
  },
  trainingBannerCopy: {
    flex: 1,
    maxWidth: '70%',
    justifyContent: 'center',
    zIndex: 1,
    paddingRight: 4,
  },
  trainingBannerTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '700',
  },
  trainingBannerDescription: {
    marginTop: 4,
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '400',
  },
  trainingBannerButton: {
    marginTop: 10,
    alignSelf: 'flex-start',
    borderRadius: 12,
    backgroundColor: '#824417',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  trainingBannerButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  trainingBannerMascot: {
    position: 'absolute',
    right: 90,
    bottom: 0,
    width: 99,
    height: 105,
    zIndex: 1,
  },
  trainingSecondaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
  },
  trainingSecondaryCard: {
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    position: 'relative',
  },
  trainingSprintSticker: {
    position: 'absolute',
    right: 60,
    top: 8,
    width: 26,
    height: 26,
  },
  trainingSecondaryCardBackground: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  trainingSecondaryTitleImage: {
    width: 78,
    height: 22,
    marginTop: 2,
  },
  trainingSecondaryAccentTitle: {
    color: '#93B144',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
  },
  trainingSecondaryAccentSubtitle: {
    marginTop: 4,
    color: '#A9A17D',
    fontSize: 12,
    lineHeight: 16,
  },
  trainingSecondaryRecommendationCard: {
    marginTop: 4,
  },
  trainingSecondaryRecommendationTitle: {
    color: '#E49345',
  },
  trainingSecondaryRecommendationSubtitle: {
    color: '#B78D63',
  },
  trainingSecondaryActionChip: {
    marginTop: 10,
    alignSelf: 'flex-start',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  trainingSecondaryActionChipText: {
    color: '#FFF8EF',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  trainingSecondaryIcon: {
    width: 78,
    height: 60,
    position: 'absolute',
    right: 8,
    bottom: 6,
  },
  trainingRecordsSection: {
    gap: 12,
  },
  trainingRecordsTitle: {
    color: '#000000',
    fontFamily: 'Akshar',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  trainingRecordItem: {
    width: 362,
    height: 80,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 45,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 45,
    borderBottomRightRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 7,
    paddingTop: 5,
    paddingRight: 12,
    paddingBottom: 5,
    gap: 13,
  },
  trainingRecordAvatarBg: {
    width: 70,
    height: 70,
    borderRadius: 77,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trainingRecordAvatar: {
    width: 70,
    height: 70,
    borderRadius: 77,
  },
  trainingRecordBody: {
    flex: 1,
    paddingTop: 15,
  },
  trainingRecordName: {
    color: '#000000',
    fontFamily: 'Akshar',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  trainingRecordText: {
    color: '#7A3C10',
    fontFamily: 'Akshar',
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '400',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 54,
    height: 54,
  },
  headerTextWrap: {
    flex: 1,
    gap: 2,
  },
  headerGreeting: {
    color: '#8B5336',
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 28,
  },
  headerNote: {
    color: '#B1836D',
    fontSize: 12,
    lineHeight: 18,
  },
  backChip: {
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.75)',
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  backChipText: {
    color: '#B0785D',
    fontWeight: '700',
    fontSize: 12,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
  },
  searchPill: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.86)',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  searchText: {
    color: '#C29B88',
    fontSize: 13,
  },
  badgePill: {
    borderRadius: 16,
    backgroundColor: '#F4B266',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  sectionStack: {
    gap: 18,
    marginTop: 20,
  },
  heroCard: {
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.85)',
    padding: 18,
    gap: 14,
  },
  heroCopy: {
    gap: 8,
  },
  heroTitle: {
    color: '#8B5336',
    fontSize: 24,
    fontWeight: '800',
  },
  heroDescription: {
    color: '#AE826D',
    fontSize: 14,
    lineHeight: 22,
  },
  heroVisual: {
    minHeight: 150,
    borderRadius: 24,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 18,
    paddingBottom: 6,
  },
  heroMascot: {
    width: 124,
    height: 124,
  },
  heroAction: {
    alignSelf: 'flex-start',
    borderRadius: 16,
    backgroundColor: '#F4B266',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  heroActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  heroActionSecondary: {
    backgroundColor: '#E8C6A4',
  },
  heroActionTertiary: {
    backgroundColor: '#DDBD91',
  },
  heroActionQuaternary: {
    backgroundColor: '#CCAD83',
  },
  heroActionQuinary: {
    backgroundColor: '#B89473',
  },
  heroActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  highlightGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  highlightCard: {
    width: 104,
    borderRadius: 22,
    paddingHorizontal: 8,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 6,
  },
  highlightIcon: {
    width: 88,
    height: 62,
  },
  highlightTitle: {
    color: '#8C5639',
    fontSize: 14,
    fontWeight: '800',
  },
  sectionTitleRow: {
    gap: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#8B5336',
    fontSize: 24,
    fontWeight: '800',
  },
  sectionNote: {
    color: '#B0836C',
    fontSize: 12,
    lineHeight: 18,
  },
  sectionHeaderAction: {
    color: '#8B5336',
    fontSize: 14,
    fontWeight: '600',
  },
  horizontalList: {
    gap: 12,
    paddingRight: 10,
  },
  mediaCard: {
    width: 160,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.86)',
    overflow: 'hidden',
    gap: 8,
  },
  mediaImage: {
    width: '100%',
    height: 120,
  },
  mediaTitle: {
    color: '#8C5639',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    paddingHorizontal: 8,
  },
  mediaMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  mediaMetaText: {
    color: '#8D7C6F',
    fontSize: 10,
  },
  weeklyRankingList: {
    gap: 14,
    paddingRight: 22,
  },
  weeklyRankingCard: {
    width: 238,
    borderRadius: 18,
    backgroundColor: '#F6E5C9',
    padding: 14,
    gap: 12,
  },
  weeklyRankingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weeklyRankingBadge: {
    color: '#5C331B',
    fontSize: 14,
    fontWeight: '800',
  },
  weeklyRankingMore: {
    color: '#8B5336',
    fontSize: 12,
  },
  weeklyRankingItems: {
    gap: 10,
  },
  weeklyRankingItem: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  weeklyRankingItemCover: {
    width: 46,
    height: 34,
    borderRadius: 10,
  },
  weeklyRankingItemBody: {
    flex: 1,
    gap: 2,
  },
  weeklyRankingItemTitle: {
    color: '#7D4B2F',
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '700',
  },
  weeklyRankingItemNote: {
    color: '#A6826A',
    fontSize: 10,
  },
  courseBanner: {
    width: '100%',
    height: 182,
    borderRadius: 24,
  },
  planRoot: {
    gap: 12,
  },
  planSecondaryTabs: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 24,
  },
  planSecondaryTabActiveText: {
    color: '#111111',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '600',
  },
  planSecondaryTabUnderline: {
    height: 2,
    borderRadius: 1,
    backgroundColor: '#111111',
    marginTop: 4,
  },
  planSecondaryTabIdle: {
    paddingBottom: 6,
  },
  planSecondaryTabIdleText: {
    color: '#6E6E6E',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '400',
  },
  planIllustrationCard: {
    position: 'relative',
    minHeight: 200,
    borderRadius: 28,
    backgroundColor: '#F6D8AF',
    overflow: 'hidden',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
  },
  planIllustrationSky: {
    position: 'absolute',
    top: 18,
    left: 26,
    width: 104,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F9E8D1',
  },
  planIllustrationDesk: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 58,
    backgroundColor: '#E5C18E',
  },
  planLampBase: {
    position: 'absolute',
    left: 20,
    bottom: 44,
    width: 74,
    height: 18,
    borderRadius: 12,
    backgroundColor: '#F0A44C',
  },
  planLaptopBody: {
    position: 'absolute',
    left: 92,
    bottom: 54,
    width: 128,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#FFF6EC',
    padding: 8,
  },
  planLaptopScreen: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: '#D6E8F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planLaptopHeart: {
    width: 26,
    height: 22,
    borderRadius: 12,
    backgroundColor: '#F6B9A7',
  },
  planSun: {
    position: 'absolute',
    right: 34,
    top: 18,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFF0BC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planSunCore: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F4B266',
  },
  planElephantHero: {
    position: 'absolute',
    right: 36,
    bottom: 34,
    width: 112,
    height: 112,
  },
  planCupStack: {
    position: 'absolute',
    right: 148,
    bottom: 50,
    alignItems: 'center',
    gap: 3,
  },
  planCupTop: {
    width: 20,
    height: 18,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  planCupBottom: {
    width: 24,
    height: 10,
    borderRadius: 8,
    backgroundColor: '#C48A66',
  },
  planMoodImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 5,
    borderRadius: 16,
  },
  planSwitchRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: -16,
    marginBottom: 28,
    marginRight: 21,
  },
  planSwitchButton: {
    padding: 0,
  },
  planSwitchButtonImage: {
    width: 76,
    height: 30,
  },
  planRecommendationHeading: {
    color: '#111111',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '400',
  },
  planCarouselViewport: {
    position: 'relative',
    height: 336,
    marginTop: 4,
  },
  planRecommendationCard: {
    position: 'absolute',
    left: 92,
    top: 6,
    width: 206,
    height: 320,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#AF8A67',
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  planRecommendationCardLeft: {
    left: -78,
    top: 26,
    width: 154,
    height: 286,
    transform: [{ scale: 0.88 }, { rotate: '-7deg' }],
  },
  planRecommendationCardCenter: {
    left: 92,
    top: 6,
    width: 206,
    height: 320,
  },
  planRecommendationCardRight: {
    right: -84,
    top: 28,
    width: 154,
    height: 286,
    transform: [{ scale: 0.88 }, { rotate: '7deg' }],
  },
  planRecommendationCardPressable: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
  },
  planRecommendationStudyBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    transform: [{ translateY: 5 }, { rotate: '-2.44deg' }, { scale: 1.08 }],
  },
  planRecommendationKnowledgeBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    transform: [{ translateY: 1 }, { scale: 1.10 }],
  },
  planRecommendationExamBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    transform: [{ translateX: 3 }, { translateY: 4 }, { scale: 1.04 }],
  },
  planRecommendationGlow: {
    position: 'absolute',
    right: -12,
    top: 56,
    width: 104,
    height: 104,
    borderRadius: 52,
    opacity: 0.9,
  },
  planRecommendationBadgeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  planRecommendationDotRed: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#E88278',
  },
  planRecommendationDotOrange: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#F2B166',
  },
  planRecommendationTitle: {
    marginTop: 10,
    color: '#2E211A',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  planRecommendationMascot: {
    alignSelf: 'flex-end',
    width: 88,
    height: 88,
    marginTop: -6,
    marginBottom: -2,
  },
  planRecommendationDescription: {
    marginTop: 4,
    color: '#6C5344',
    fontSize: 13,
    lineHeight: 19,
  },
  planTargetSettingRoot: {
    gap: 12,
    paddingBottom: 6,
  },
  planTargetSettingHero: {
    minHeight: 114,
    borderRadius: 24,
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    overflow: 'hidden',
  },
  planTargetSettingMascot: {
    width: 72,
    height: 72,
    marginLeft: 3,
    marginTop: 9,
  },
  planTargetHeaderImage: {
    flex: 1,
    height: 70,
    marginLeft: -27,
    zIndex: 1,
  },
  planTargetDecorRight: {
    position: 'absolute',
    right: -20,
    top: -5,
    width: 112,
    height: 112,
  },
  planTargetDecorLeft: {
    position: 'absolute',
    left: 16,
    top: 22,
    width: 77,
    height: 91,
  },
  planTargetSettingCard: {
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 16,
    gap: 12,
  },
  planTargetSettingCardBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  planTargetSettingCardTitle: {
    color: '#7A3C10',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    textAlign: 'center',
  },
  planTargetGoalItem: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  planTargetGoalLabel: {
    width: 64,
    height: 16,
  },
  planTargetGoalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  planTargetGoalValue: {
    color: '#7A3C10',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  planTargetGoalValueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  planTargetGoalIcon: {
    width: 20,
    height: 20,
  },
  planTargetGoalAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  planTargetGoalDetailLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 60,
    gap: 4,
  },
  planTargetGoalDetailLabelIcon: {
    width: 20,
    height: 20,
  },
  planTargetGoalActionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 60,
    gap: 4,
  },
  planTargetGoalActionIcon: {
    width: 20,
    height: 20,
  },
  planTargetGoalActionText: {
    color: '#A9A9A9',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  planTargetGoalArrow: {
    width: 14,
    height: 14,
    marginLeft: 2,
    tintColor: '#A9A9A9',
  },
  planTargetGoalDetailsWrap: {
    overflow: 'hidden',
    paddingTop: 8,
    paddingBottom: 10,
  },
  planTargetGoalDetails: {
    gap: 10,
  },
  planTargetGoalDivider: {
    width: '100%',
    height: 1,
    marginBottom: 14,
  },
  planTargetGoalDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingRight: 18,
  },
  planTargetGoalDetailLabel: {
    width: 40,
    color: '#A17A60',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 0,
  },
  planTargetGoalDetailValue: {
    flex: 1,
    color: '#7A3C10',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'right',
  },
  planTargetGoalActionList: {
    flex: 1,
    gap: 4,
  },
  planTargetGoalActionLine: {
    color: '#7A3C10',
    fontSize: 12,
    lineHeight: 18,
  },
  planTargetSettingButton: {
    marginTop: 4,
    height: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planTargetSettingButtonImage: {
    width: 210,
    height: 55,
  },
  planTargetQuoteCard: {
    width: '100%',
    aspectRatio: 362 / 80,
  },
  planTargetBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  planTargetBottomCard: {
    flex: 1,
    minHeight: 102,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  planTargetBottomCardWithBg: {
    backgroundColor: 'transparent',
    overflow: 'hidden',
    minHeight: 173,
  },
  planTargetBottomCardBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  planTargetCaseContent: {
    width: '100%',
    height: 77,
  },
  planTargetResultStack: {
    width: '100%',
    gap: 6,
  },
  planTargetResultTitle: {
    width: '100%',
    height: 18,
  },
  planTargetResultDesc: {
    width: '100%',
    height: 36,
  },
  planTargetBottomCardTitle: {
    color: '#1F1F1F',
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  planTargetBottomCardSubtitle: {
    color: '#8B6A57',
    fontSize: 12,
    lineHeight: 18,
  },
  communityPage: {
    gap: 14,
    paddingTop: 10,
    paddingBottom: 24,
  },
  communityTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  communityTopIcon: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    gap: 3,
  },
  communityTopIconImage: {
    width: 20,
    height: 20,
  },
  communityTopIconBar: {
    width: 12,
    height: 2,
    borderRadius: 999,
    backgroundColor: '#9F6330',
  },
  communityTopIconBarShort: {
    width: 8,
    height: 2,
    borderRadius: 999,
    backgroundColor: '#9F6330',
  },
  communityTopTitle: {
    color: '#4F3423',
    fontSize: 24,
    fontWeight: '700',
  },
  communityTopPlus: {
    color: '#9F6330',
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '500',
  },
  communityPublishButton: {
    minWidth: 24,
    minHeight: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  communityEntryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  communityEntryCard: {
    flex: 1,
    minHeight: 74,
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingTop: 10,
    overflow: 'hidden',
  },
  communityEntryLabel: {
    color: '#70513B',
    fontSize: 12,
    fontWeight: '700',
  },
  communityEntryBubble: {
    position: 'absolute',
    top: 18,
    right: -10,
    width: 36,
    height: 24,
    borderRadius: 20,
    opacity: 0.2,
  },
  communityEntryMascot: {
    position: 'absolute',
    right: 4,
    bottom: 2,
    width: 38,
    height: 38,
  },
  communityEntryImageCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  communityEntryImage: {
    width: '100%',
    height: '100%',
  },
  communitySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  communitySectionTitle: {
    color: '#A06731',
    fontSize: 14,
    fontWeight: '700',
  },
  communitySectionAction: {
    color: '#E3A146',
    fontSize: 13,
    fontWeight: '700',
  },
  communityPostList: {
    gap: 14,
  },
  communityPostCard: {
    borderRadius: 18,
    backgroundColor: '#FFF8F4',
    padding: 14,
    shadowColor: '#D7B49C',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  communityPostCardImage: {
    padding: 0,
    overflow: 'hidden',
  },
  communityPostCardImageInner: {
    width: '100%',
    height: '100%',
  },
  communityPostHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  communityPostAuthorBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  communityAvatarWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4D8B5',
  },
  communityAvatar: {
    width: 26,
    height: 26,
  },
  communityAuthorName: {
    color: '#47362B',
    fontSize: 16,
    fontWeight: '700',
  },
  communityAuthorTime: {
    color: '#B4A39A',
    fontSize: 12,
    marginTop: 2,
  },
  communityFollowChip: {
    minWidth: 52,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#D89A4A',
    backgroundColor: '#FBE8CA',
  },
  communityFollowChipFilled: {
    minWidth: 58,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E2B776',
    backgroundColor: '#F7E5C9',
  },
  communityFollowChipText: {
    color: '#C3822D',
    fontSize: 12,
    fontWeight: '700',
  },
  communityFollowChipFilledText: {
    color: '#B47D34',
    fontSize: 12,
    fontWeight: '700',
  },
  communityBodyText: {
    color: '#463B37',
    fontSize: 15,
    lineHeight: 22,
  },
  communityBodyWrap: {
    marginBottom: 10,
    gap: 2,
  },
  communityBodyActionText: {
    alignSelf: 'flex-end',
    color: '#B6AAA3',
    fontSize: 13,
    lineHeight: 18,
  },
  communitySingleLandscape: {
    height: 132,
    borderRadius: 14,
    overflow: 'hidden',
  },
  communitySinglePortrait: {
    width: 86,
    height: 132,
    borderRadius: 12,
    overflow: 'hidden',
  },
  communitySingleImage: {
    width: '100%',
    height: '100%',
  },
  communitySingleLandscapeImage: {
    borderRadius: 14,
  },
  communitySinglePortraitImage: {
    borderRadius: 12,
  },
  communityFiveGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  communityFiveGridItem: {
    width: 92,
    height: 84,
    borderRadius: 10,
  },
  communityFiveGridItemWide: {
    width: 92,
  },
  communityPostFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  communityStatGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  communityStatIcon: {
    color: '#AAA2A0',
    fontSize: 14,
  },
  communityStatText: {
    color: '#7C6C65',
    fontSize: 13,
    marginRight: 8,
  },
  communityMoreIcon: {
    color: '#B3A9A4',
    fontSize: 20,
    lineHeight: 20,
  },
  profilePage: {
    gap: 14,
    paddingTop: 180,
    paddingBottom: 24,
  },
  profileBackgroundContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    zIndex: -1,
  },
  profileBackgroundImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -121,
    bottom: -91,
  },
  profileBackgroundGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  profileLoginCard: {
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    overflow: 'hidden',
  },
  profileLoginBg: {
    width: '100%',
    height: 88,
    justifyContent: 'center',
  },
  profileLoginContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
  },
  profileLoginMascot: {
    width: 56,
    height: 52,
  },
  profileLoginCopy: {
    flex: 1,
  },
  profileLoginTitle: {
    color: '#2D1F17',
    fontSize: 18,
    fontWeight: '700',
  },
  profileLoginChevron: {
    width: 14,
    height: 14,
  },
  profileLoginDecor: {
    width: '100%',
    aspectRatio: 336 / 53,
  },
  profileSectionHeaderWithBar: {
    width: 72,
    height: 25,
    position: 'relative',
    justifyContent: 'flex-start',
  },
  profileSectionTitleBar: {
    position: 'absolute',
    top: 10,
    left: 0,
    width: 72,
    height: 15,
  },
  profileSectionTitle: {
    color: '#2D1F17',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    zIndex: 1,
  },
  profileAnalysisCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    padding: 12,
  },
  profileAnalysisChartImage: {
    width: '100%',
    height: 180,
    borderRadius: 18,
  },
  profileHistoryScroll: {
    marginHorizontal: -16,
  },
  profileHistoryScrollContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  profileHistorySlide: {
    width: 285,
    height: 270,
    borderRadius: 20,
  },
  profileQuickEntryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  profileQuickEntryCard: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  profileQuickEntryIcon: {
    width: 28,
    height: 28,
  },
  profileQuickEntryLabel: {
    color: '#5B4336',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  profileUtilityList: {
    borderRadius: 22,
    backgroundColor: '#FFF8F4',
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  profileUtilityRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0DED2',
  },
  profileUtilityContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileUtilityIcon: {
    width: 22,
    height: 22,
  },
  profileUtilityLabel: {
    color: '#4C3B31',
    fontSize: 15,
    lineHeight: 20,
  },
  profileUtilityChevron: {
    width: 14,
    height: 14,
  },
  profileHero: {
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.86)',
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  profileAvatar: {
    width: 64,
    height: 64,
  },
  profileCopy: {
    flex: 1,
    gap: 4,
  },
  profileName: {
    color: '#8A5336',
    fontSize: 18,
    fontWeight: '800',
  },
  profileSubline: {
    color: '#B0836C',
    fontSize: 12,
    lineHeight: 18,
  },
  profileArrow: {
    width: 42,
    height: 50,
  },
  achievementRow: {
    flexDirection: 'row',
    gap: 12,
  },
  achievementCard: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.86)',
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 10,
  },
  achievementIcon: {
    width: 34,
    height: 34,
  },
  achievementValue: {
    color: '#8A5336',
    fontSize: 22,
    fontWeight: '800',
  },
  achievementLabel: {
    color: '#B0836C',
    fontSize: 12,
  },
  profileBanner: {
    minHeight: 180,
    borderRadius: 28,
    overflow: 'hidden',
    padding: 22,
    justifyContent: 'flex-end',
  },
  profileBannerTitle: {
    color: '#7C4F39',
    fontSize: 24,
    fontWeight: '800',
  },
  profileBannerText: {
    marginTop: 8,
    color: '#A17661',
    fontSize: 13,
    lineHeight: 20,
    maxWidth: '85%',
  },
  bottomTabs: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 16,
    borderRadius: 55,
    backgroundColor: '#FFC47B',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
  },
  bottomTabsMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
    gap: 12,
  },
  bottomTabsSideGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  bottomTabsIpButton: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomTabsIpIcon: {
    width: 39,
    height: 39,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
    height: 56,
    borderRadius: 999,
  },
  tabIndicator: {
    position: 'absolute',
    top: 4,
    left: 0,
    width: 56,
    height: 56,
    borderRadius: 999,
    zIndex: 0,
  },
  tabIndicatorLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 999,
  },
  tabButtonActive: {
    backgroundColor: '#CDEAFA',
  },
  tabButtonActiveWarm: {
    backgroundColor: '#FFE2CD',
  },
  tabIcon: {
    width: 24,
    height: 24,
  },
  tabLabel: {
    color: '#000000',
    fontSize: 10,
    fontWeight: '400',
    marginTop: 2,
  },
  firstTaskModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 60,
    elevation: 60,
  },
  firstTaskModalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(71, 49, 35, 0.28)',
  },
  firstTaskModalSheet: {
    width: '100%',
    marginTop: 'auto',
    position: 'relative',
  },
  firstTaskModalMascotFloat: {
    position: 'absolute',
    top: -69,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  firstTaskModalMascot: {
    width: 88,
    height: 88,
  },
  firstTaskModalCard: {
    width: '100%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: 'transparent',
    overflow: 'hidden',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 36,
    shadowColor: '#C18B62',
    shadowOpacity: 0.24,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -6 },
    elevation: 12,
  },
  firstTaskModalCardBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  firstTaskModalHandle: {
    alignSelf: 'center',
    width: 46,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#E4C4A9',
  },
  firstTaskModalTopRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  firstTaskModalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF3E7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstTaskModalCloseIcon: {
    width: 14,
    height: 14,
  },
  firstTaskModalHeroRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  firstTaskModalHeroCopy: {
    flex: 1,
    marginLeft: 10,
  },
  firstTaskModalTitleBubble: {
    width: '100%',
    height: 48,
  },
  firstTaskModalSubtitle: {
    marginTop: 8,
    color: '#7C6454',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  firstTaskModalTaskList: {
    width: '100%',
    marginTop: 18,
    gap: 10,
  },
  firstTaskModalTaskCard: {
    width: '100%',
    minHeight: 64,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#DAB28C',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  firstTaskModalTaskLeading: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#FDF0E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstTaskModalTaskIcon: {
    width: 22,
    height: 22,
  },
  firstTaskModalTaskCopy: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  firstTaskModalTaskTitle: {
    color: '#2F2219',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
  firstTaskModalTaskPoints: {
    marginTop: 2,
    color: '#6C594C',
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
  },
  firstTaskModalTaskPointsValue: {
    color: '#F19A23',
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  firstTaskModalSkipButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 1,

    width: 48,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstTaskModalSkipImage: {
    width: 39,
    height: 17,
  },
  firstTaskModalCompletedChip: {
    width: 70,
    height: 25,
    borderRadius: 13,
    backgroundColor: 'transparent',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstTaskModalCompletedChipBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  firstTaskModalCompletedChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E0825A',
  },
  firstTaskModalTodoChip: {
    width: 80,
    height: 31,
  },
  firstTaskModalIncompleteChip: {
    width: 70,
    height: 25,
    borderRadius: 13,
    backgroundColor: 'transparent',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstTaskModalIncompleteChipBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  firstTaskModalIncompleteChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  firstTaskModalBottomCloseButton: {
    position: 'relative',
    alignSelf: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF3E7',
    alignItems: 'center',
    justifyContent: 'center',
    top: -80,
  },
  firstTaskModalCelebrate: {
    width: 156,
    height: 100,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  firstTaskModalBtnMine: {
    width: 50,
    height: 50,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
    transform: [{ translateY: 55 }],
  },
  skipConfirmSheet: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  skipConfirmCard: {
    width: '100%',
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    alignItems: 'center',
    shadowColor: 'transparent',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
    overflow: 'visible',
  },
  skipConfirmCardImage: {
    width: '100%',
    aspectRatio: 384 / 277,
  },
  skipConfirmCloseButton: {
    position: 'absolute',
    top: '4%',
    right: '4%',
    width: '10%',
    height: '12%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  skipConfirmTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#3D2C1E',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  skipConfirmMascot: {
    position: 'absolute',
    top: -56,
    width: 96,
    height: 96,
    zIndex: 1,
  },
  skipConfirmCelebrate: {
    width: 200,
    height: 48,
    resizeMode: 'contain',
    marginBottom: 16,
  },
  skipConfirmButtons: {
    position: 'absolute',
    bottom: '3%',
    left: '6%',
    right: '6%',
    flexDirection: 'row',
    gap: 14,
    transform: [{ translateY: -43 }],
  },
  skipConfirmCancelButton: {
    flex: 0.65,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    transform: [{ translateX: 4 }],
  },
  skipConfirmCancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'transparent',
  },
  skipConfirmConfirmButton: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    transform: [{ translateX: -5 }],
  },
  skipConfirmConfirmButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: 'transparent',
  },
  planMoodEchoContainer: {
    alignItems: 'center',
    marginVertical: 16,
    paddingHorizontal: 20,
  },
  // 翻牌卡：Pressable 容器，决定卡片外框尺寸
  planMoodEchoCardPressable: {
    width: 320,
    height: 188,
    position: 'relative',
  },
  // 翻牌卡：单面（正面或背面），绝对定位重叠
  planMoodEchoCardFace: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  planMoodEchoImage: {
    width: '100%',
    height: '100%',
  },
  // 文案叠加区：背面图"标题下方、波浪线上方"的中间区域
  // 原图 1432x848，标题在 y≈110，波浪线在 y≈340-380（高度 40-45%）
  // 波浪线左端 x≈500（约 35% 卡片宽度），文案区左对齐到波浪线左端
  planMoodEchoBackTextWrap: {
    position: 'absolute',
    top: '20%',
    left: '35%',
    marginLeft: 15,
    right: '8%',
    bottom: '52%',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  planMoodEchoBackText: {
    fontSize: 9,
    lineHeight: 13,
    color: '#4A3B32',
    textAlign: 'left',
    fontFamily: 'Akshar',
    fontWeight: '500',
  },
});
