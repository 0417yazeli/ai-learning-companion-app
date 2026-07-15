import { useEffect, useMemo, useRef, useState } from 'react';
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
import { BlurView } from 'expo-blur';

import {
  getNextPlanIndex,
  getPlanCardLayoutState,
  getPreviousPlanIndex,
  PLAN_CARD_MOTION,
  PLAN_CAROUSEL_AUTOPLAY_MS,
} from './planCarousel';
import { communityEntryCards, communityPosts, type CommunityPostImageLayout, type CommunityPostKey } from './communityPageData';
import { profileHistoryColumns, profileQuickEntries, profileUtilityItems, type ProfileHistoryColumn, type ProfileUtilityItem } from './profilePageData';
import { trainingAssetMap } from './trainingAssetMap';
import { trainingPageConfig } from './trainingPageConfig';

type TabKey = 'study' | 'plan' | 'community' | 'profile';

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
  calm: [
    require('../../../assets/mood/echo/难过图案.png'),
    require('../../../assets/mood/echo/难过文字.png'),
  ],
};
type StudyMode = 'video' | 'training';
type PlanSecondaryMode = 'ai-path' | 'target-setting' | 'mood-picker';
type MoodPickerKey = 'happy' | 'worry' | 'tired' | 'calm';
const MOBILE_CANVAS_WIDTH = 402;

type PrimaryTabsScreenProps = {
  onBackToAuth?: () => void;
  onOpenOnboarding?: () => void;
  onOpenMood?: () => void;
  onOpenExamPlan?: () => void;
  onOpenCheckin?: () => void;
  onOpenDailyTask?: () => void;
  onOpenPersona?: () => void;
};

const assets = {
  background: require('../../../assets/primary-tabs/bgc1.png'),
  cityHero: require('../../../assets/primary-tabs/bgc2.png'),
  deskHero: require('../../../assets/primary-tabs/bgc3.png'),
  target: require('../../../assets/primary-tabs/TARGET.png'),
  result: require('../../../assets/primary-tabs/RESULT.png'),
  tabStudy: require('../../../assets/primary-tabs/button1.png'),
  tabStudyActive: require('../../../assets/primary-tabs/button1-active.png'),
  tabPlan: require('../../../assets/primary-tabs/button2.png'),
  tabPlanActive: require('../../../assets/primary-tabs/button2-active.png'),
  tabCommunity: require('../../../assets/primary-tabs/button3.png'),
  tabCommunityActive: require('../../../assets/primary-tabs/button3-active.png'),
  tabProfile: require('../../../assets/primary-tabs/button4.png'),
  tabProfileActive: require('../../../assets/primary-tabs/button4-active.png'),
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
  course1: require('../../../assets/primary-tabs/course1.png'),
  course2: require('../../../assets/primary-tabs/course2.png'),
  course3: require('../../../assets/primary-tabs/course3.png'),
  course4: require('../../../assets/primary-tabs/course4.png'),
  communityJessica: require('../../../assets/community-page/post-jessica.png'),
  communityMinbie1: require('../../../assets/community-page/post-minbie-1.png'),
  communityMinbie2: require('../../../assets/community-page/post-minbie-2.png'),
  communityMinbie3: require('../../../assets/community-page/post-minbie-3.png'),
  communityMinbie4: require('../../../assets/community-page/post-minbie-4.png'),
  communityMinbie5: require('../../../assets/community-page/post-minbie-5.png'),
  communityCaaary: require('../../../assets/community-page/post-caaary.png'),
  profileAnalysisChart: require('../../../assets/profile-page/profile-analysis-chart.png'),
  profileAnalysisTitle: require('../../../assets/profile-page/profile-analysis-title.png'),
  profileBottomIllustration: require('../../../assets/profile-page/profile-bottom-illustration.png'),
  profileChevronRight: require('../../../assets/profile-page/profile-chevron-right.png'),
  profileHistoryCourseColumn: require('../../../assets/profile-page/profile-history-course-column.png'),
  profileHistoryVideoColumn: require('../../../assets/profile-page/profile-history-video-column.png'),
  profileLoginAvatarPlaceholder: require('../../../assets/profile-page/profile-login-avatar-placeholder.png'),
  profileMascotSmall: require('../../../assets/profile-page/profile-mascot-small.png'),
  profileUtilityBookmark: require('../../../assets/profile-page/profile-utility-bookmark.png'),
  profileUtilityFeedback: require('../../../assets/profile-page/profile-utility-feedback.png'),
  profileUtilityPoints: require('../../../assets/profile-page/profile-utility-points.png'),
  profileUtilityResume: require('../../../assets/profile-page/profile-utility-resume.png'),
  profileUtilityShare: require('../../../assets/profile-page/profile-utility-share.png'),
  profileUtilityTaskCenter: require('../../../assets/profile-page/profile-utility-task-center.png'),
  firstTaskTitleBubble: require('../../../assets/first-task-popup/Group 1103.png'),
  firstTaskMascot: require('../../../assets/first-task-popup/Group 33 (1) 1.png'),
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
  skipConfirmCard: require('../../../assets/first-task-skip/Group 1286.png'),
  skipConfirmMascot: require('../../../assets/first-task-skip/Group 33 (1) 1.png'),
  skipConfirmClose: require('../../../assets/first-task-skip/Vector.png'),
  skipConfirmCelebrate: require('../../../assets/first-task-skip/Group 589.png'),
  skipConfirmTextBanner: require('../../../assets/first-task-skip/完成新手任务，快速解锁全部功能！.png'),
} as const;

const tabs = [
  { key: 'study', label: '学习', icon: assets.tabStudy, activeIcon: assets.tabStudyActive },
  { key: 'plan', label: '计划', icon: assets.tabPlan, activeIcon: assets.tabPlanActive },
  { key: 'community', label: '社区', icon: assets.tabCommunity, activeIcon: assets.tabCommunityActive },
  { key: 'profile', label: '我的', icon: assets.tabProfile, activeIcon: assets.tabProfileActive },
] as const;
const leftTabs = tabs.slice(0, 2);
const rightTabs = tabs.slice(2);

const firstTaskPopupItems = [
  { key: 'profile', title: '查看人物画像', points: '+20', icon: assets.firstTaskIconProfile, completed: true },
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
  {
    key: 'top3',
    badge: '热门排行 TOP3',
    title: '本周课程排行',
    items: [
      { key: 'r1', cover: assets.icon13, title: '心理学：我知无不言，它好不可靠', note: '华中师范大学' },
      { key: 'r2', cover: assets.icon14, title: '心理学与生活', note: '南京大学' },
      { key: 'r3', cover: assets.icon15, title: '大学英语自学课程', note: '北京科技大学' },
    ],
  },
  {
    key: 'new',
    badge: '新课榜',
    title: '本周课程排行',
    items: [
      { key: 'n1', cover: assets.icon16, title: '新媒体运营入门', note: '复旦大学' },
      { key: 'n2', cover: assets.icon17, title: 'Excel 数据分析', note: '浙江大学' },
      { key: 'n3', cover: assets.result, title: '高效复盘方法论', note: '中国人民大学' },
    ],
  },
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

const targetSettingQuotes = [
  { key: 'wang-qun', quote: '失败只有一种，那就是半途而废。', author: '——王群' },
  { key: 'li-ji', quote: '凡事预则立，不预则废。', author: '——《礼记·中庸》' },
  { key: 'xun-zi', quote: '不积跬步，无以至千里；不积小流，无以成江海。', author: '——荀子' },
  { key: 'gao-er-ji', quote: '一个人追求的目标越高，他的才力就发展得越快，对社会就越有益。', author: '——高尔基' },
  { key: 'li-kai-fu', quote: '把时间用在进步上，而不是抱怨上。', author: '——李开复' },
] as const;

const moodPickerPages = [
  {
    key: 'happy',
    title: '开心',
    titleEn: 'Feeling Happy',
    ellipse: require('../../../assets/mood/happy/Ellipse 745.png'),
    character: require('../../../assets/mood/happy/Group 1663.png'),
    defaultCopy: '保持这份快乐，让它像涟漪一样传递给更多人吧~',
  },
  {
    key: 'worry',
    title: '烦恼',
    titleEn: 'Feeling Annoyance',
    ellipse: require('../../../assets/mood/worry/Ellipse 745.png'),
    character: require('../../../assets/mood/worry/Group 1664.png'),
    defaultCopy: '烦恼像云朵，看着很大却终会飘散。深呼吸，我们一步步拆解它！',
  },
  {
    key: 'tired',
    title: '疲惫',
    titleEn: 'Feeling Tired',
    ellipse: require('../../../assets/mood/tired/Ellipse 745.png'),
    character: require('../../../assets/mood/tired/Group 1665.png'),
    defaultCopy: '辛苦的你像充电中的手机，需要暂停才能满格复活',
  },
  {
    key: 'calm',
    title: '平静',
    titleEn: 'Feeling Calm',
    ellipse: require('../../../assets/mood/calm/Ellipse 745.png'),
    character: require('../../../assets/mood/calm/Group 1683.png'),
    defaultCopy: '没关系的，我在这里陪你慢慢等乌云过去。',
  },
] as const satisfies ReadonlyArray<{
  key: MoodPickerKey;
  title: string;
  titleEn: string;
  ellipse: number;
  character: number;
  defaultCopy: string;
}>;

export function PrimaryTabsScreen({
  onBackToAuth,
  onOpenOnboarding,
  onOpenMood,
  onOpenExamPlan,
  onOpenCheckin,
  onOpenDailyTask,
  onOpenPersona,
}: PrimaryTabsScreenProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('study');
  const [isFirstTaskModalVisible, setIsFirstTaskModalVisible] = useState(false);
  const firstTaskModalTranslateY = useRef(new Animated.Value(520)).current;
  const [isSkipConfirmVisible, setIsSkipConfirmVisible] = useState(false);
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
    if (!isStudyTab) {
      return;
    }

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
      return <PlanTab />;
    }
    if (activeTab === 'community') {
      return <CommunityTab />;
    }
    return <ProfileTab />;
  }, [activeTab]);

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

        <BlurView testID="primary-bottom-tabs" intensity={34} tint="light" style={styles.bottomTabs}>
          <View testID="bottom-tabs-main-row" style={styles.bottomTabsMainRow}>
            <View testID="bottom-tabs-left-group" style={styles.bottomTabsSideGroup}>
              {leftTabs.map((tab) => {
                const isActive = tab.key === activeTab;

                return (
                  <Pressable
                    key={tab.key}
                    accessibilityRole="button"
                    accessibilityLabel={`切换到${tab.label}页`}
                    onPress={() => handleTabPress(tab.key)}
                    style={styles.tabButton}
                  >
                    <Image
                      source={isActive ? tab.activeIcon : tab.icon}
                      style={isStudyTab ? styles.studyTabIcon : styles.tabIcon}
                      resizeMode="contain"
                    />
                    <Text
                      style={[
                        isStudyTab ? styles.studyTabLabel : styles.tabLabel,
                        isActive ? (isStudyTab ? styles.studyTabLabelActive : styles.tabLabelActive) : null,
                      ]}
                    >
                      {tab.label}
                    </Text>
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
              <Image source={assets.mascotMain} style={styles.bottomTabsIpIcon} resizeMode="contain" />
            </Pressable>

            <View testID="bottom-tabs-right-group" style={styles.bottomTabsSideGroup}>
              {rightTabs.map((tab) => {
                const isActive = tab.key === activeTab;

                return (
                  <Pressable
                    key={tab.key}
                    accessibilityRole="button"
                    accessibilityLabel={`切换到${tab.label}页`}
                    onPress={() => handleTabPress(tab.key)}
                    style={styles.tabButton}
                  >
                    <Image
                      source={isActive ? tab.activeIcon : tab.icon}
                      style={isStudyTab ? styles.studyTabIcon : styles.tabIcon}
                      resizeMode="contain"
                    />
                    <Text
                      style={[
                        isStudyTab ? styles.studyTabLabel : styles.tabLabel,
                        isActive ? (isStudyTab ? styles.studyTabLabelActive : styles.tabLabelActive) : null,
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </BlurView>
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
                <View testID="first-task-modal-card" style={styles.firstTaskModalCard}>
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
                    <Image source={assets.firstTaskMascot} style={styles.firstTaskModalMascot} resizeMode="contain" />
                    <View style={styles.firstTaskModalHeroCopy}>
                      <Image source={assets.firstTaskTitleBubble} style={styles.firstTaskModalTitleBubble} resizeMode="contain" />
                      <Text style={styles.firstTaskModalSubtitle}>完成下方任务，解锁你的专属成长画像</Text>
                    </View>
                  </View>
                  <View testID="first-task-modal-task-list" style={styles.firstTaskModalTaskList}>
                    {firstTaskPopupItems.map((item) => (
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
                        {item.completed ? (
                          <View style={styles.firstTaskModalCompletedChip}>
                            <Text style={styles.firstTaskModalCompletedChipText}>已完成</Text>
                          </View>
                        ) : (
                          <View style={styles.firstTaskModalIncompleteChip}>
                            <Text style={styles.firstTaskModalIncompleteChipText}>未完成</Text>
                          </View>
                        )}
                      </Pressable>
                    ))}
                  </View>
                  <Image source={assets.firstTaskCelebrate} style={styles.firstTaskModalCelebrate} resizeMode="contain" />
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
                  <Image source={assets.skipConfirmMascot} style={styles.skipConfirmMascot} resizeMode="contain" />
                  <Pressable
                    testID="skip-confirm-close"
                    accessibilityRole="button"
                    accessibilityLabel="关闭确认跳过弹窗"
                    onPress={closeSkipConfirm}
                    style={styles.skipConfirmCloseButton}
                  >
                    <Image source={assets.skipConfirmClose} style={styles.skipConfirmCloseImage} resizeMode="contain" />
                  </Pressable>
                  <Text style={styles.skipConfirmTitle}>是否确认跳过新手任务？</Text>
                  <Image source={assets.skipConfirmCelebrate} style={styles.skipConfirmCelebrate} resizeMode="contain" />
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
                <Text style={isActive ? styles.studyModeActive : styles.studyModeText}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.studySearchBar}>
        <Text style={styles.studySearchIcon}>Q</Text>
        <Text style={styles.studySearchPlaceholder}>
          {isTrainingMode ? trainingPageConfig.search.placeholder : '搜索'}
        </Text>
        <Image source={assets.mascotTiny} style={styles.studySearchMascot} resizeMode="contain" />
      </View>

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
                <View style={styles.studyGoalExamTabs}>
                  <View style={styles.studyGoalExamTabActive}>
                    <Text style={styles.studyGoalExamTabActiveText}>考试</Text>
                  </View>
                  <View style={styles.studyGoalExamTab}>
                    <Text style={styles.studyGoalExamTabText}>英语四级</Text>
                  </View>
                </View>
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
                  <Modal transparent animationType="fade" visible={showCheckinPopup}>
                    <View style={styles.checkinPopupOverlay}>
                      <View style={styles.checkinPopupCard}>
                        <View style={styles.checkinPopupIconWrap}>
                          <Text style={styles.checkinPopupIcon}>✓</Text>
                        </View>
                        <Text style={styles.checkinPopupTitle}>打卡成功</Text>
                        <Text style={styles.checkinPopupDesc}>今日打卡成功</Text>
                        <Pressable
                          onPress={() => setShowCheckinPopup(false)}
                          style={styles.checkinPopupButton}
                        >
                          <Text style={styles.checkinPopupButtonText}>知道了</Text>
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
              const handler =
                item.key === 'sync' ? onOpenOnboarding : item.key === 'course' ? onOpenMood : onOpenExamPlan;

              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="button"
                  accessibilityLabel={item.accessibilityLabel}
                  onPress={handler}
                  style={[styles.studyQuickActionCard, { backgroundColor: item.tone }]}
                >
                  <Text style={styles.studyQuickActionTitle}>{item.title}</Text>
                  <Image source={item.icon} style={styles.studyQuickActionIcon} resizeMode="contain" />
                </Pressable>
              );
            })}
          </View>

          <View style={styles.studySectionHeader}>
            <Text style={styles.studySectionTitle}>视频推荐</Text>
            <Text style={styles.studySectionMore}>更多</Text>
          </View>

          <View style={styles.studyVideoGrid}>
            {videoCards.map((card, index) => (
              <View
                key={card.key}
                style={[
                  styles.studyVideoCard,
                  index === 0 ? styles.studyVideoCardTallLeft : null,
                  index === 1 ? styles.studyVideoCardTallRight : null,
                  index > 1 ? styles.studyVideoCardShort : null,
                ]}
              >
                <Image source={card.image} style={styles.studyVideoImage} resizeMode="cover" />
                <Text style={styles.studyVideoTitle}>{card.title}</Text>
                <Text style={styles.studyVideoSchool}>{card.note}</Text>
                <View style={styles.studyVideoMetaRow}>
                  <Text style={styles.studyVideoMetaText}>{card.stats}</Text>
                  <Text style={styles.studyVideoMetaText}>{card.likes}</Text>
                </View>
              </View>
            ))}
          </View>

          <Text style={styles.studyBlockTitle}>本周课程排行</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.studyRankingList}
            accessibilityLabel="本周课程排行滑动列表"
          >
            {weeklyRankingCards.map((card) => (
              <View key={card.key} style={styles.studyRankingCard}>
                <View style={styles.studyRankingHeader}>
                  <Text style={styles.studyRankingBadge}>{card.badge}</Text>
                  <Text style={styles.studyRankingMore}>更多</Text>
                </View>
                {card.items.map((item) => (
                  <View key={item.key} style={styles.studyRankingItem}>
                    <Image source={item.cover} style={styles.studyRankingCover} resizeMode="cover" />
                    <View style={styles.studyRankingCopy}>
                      <Text style={styles.studyRankingTitle}>{item.title}</Text>
                      <Text style={styles.studyRankingNote}>{item.note}</Text>
                    </View>
                  </View>
                ))}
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
  const primaryCards = [
    trainingPageConfig.featureCards.find((card) => card.key === 'subject-challenge'),
    trainingPageConfig.featureCards.find((card) => card.key === 'points-ranking'),
    trainingPageConfig.featureCards.find((card) => card.key === 'smart-paper'),
    trainingPageConfig.featureCards.find((card) => card.key === 'mock-exam'),
  ].filter(Boolean);

  const sprintCard = trainingPageConfig.secondaryCards.find((card) => card.key === 'training-sprint');
  const recommendationCard = trainingPageConfig.secondaryCards.find((card) => card.key === 'shop-recommendation');

  return (
    <View style={styles.trainingRoot}>
      <View style={styles.trainingFeatureCanvas}>
        {primaryCards.map((card) => {
          if (!card) {
            return null;
          }

          const isSubject = card.key === 'subject-challenge';
          const isRanking = card.key === 'points-ranking';
          const isSmartPaper = card.key === 'smart-paper';
          const isMockExam = card.key === 'mock-exam';

          return (
            <View
              key={card.key}
              testID={`training-card-${card.key}`}
              style={[
                styles.trainingFloatingCard,
                isSubject ? styles.trainingCardSubject : null,
                isRanking ? styles.trainingCardRanking : null,
                isSmartPaper ? styles.trainingCardSmartPaper : null,
                isMockExam ? styles.trainingCardMockExam : null,
              ]}
            >
              {isSubject ? (
                <>
                  <Text style={styles.trainingSubjectTitle}>{card.title}</Text>
                  <Text style={styles.trainingSubjectSubtitle}>AI根据近期做题为你推荐的闯关</Text>
                  <View style={styles.trainingSubjectButton}>
                    <Text style={styles.trainingSubjectButtonText}>进入</Text>
                  </View>
                </>
              ) : null}

              {isRanking ? (
                <>
                  <Image source={assets.mascotMedal} style={styles.trainingRankingMascot} resizeMode="contain" />
                  <Text style={styles.trainingRankingTitle}>{card.title}</Text>
                  <View style={styles.trainingRankingCloud} />
                </>
              ) : null}

              {isSmartPaper ? (
                <>
                  <Image source={trainingAssetMap[card.assetKey]} style={styles.trainingSmartPaperIcon} resizeMode="contain" />
                  <Text style={styles.trainingSmartPaperTitle}>{card.title}</Text>
                </>
              ) : null}

              {isMockExam ? (
                <>
                  <Text style={styles.trainingMockExamSubtitle}>考试真题训练，智能模拟测试</Text>
                  <View style={styles.trainingMockExamButton}>
                    <Text style={styles.trainingMockExamButtonText}>开始</Text>
                  </View>
                  <Text style={styles.trainingMockExamTitle}>真题模拟</Text>
                </>
              ) : null}
            </View>
          );
        })}
      </View>

      <View style={styles.trainingBanner}>
        <View style={styles.trainingBannerCopy}>
          <Text style={styles.trainingBannerEyebrow}>{trainingPageConfig.banner.eyebrow}</Text>
          <Text style={styles.trainingBannerTitle}>{trainingPageConfig.banner.title}</Text>
          <Text style={styles.trainingBannerDescription}>{trainingPageConfig.banner.description}</Text>
          <View style={styles.trainingBannerButton}>
            <Text style={styles.trainingBannerButtonText}>{trainingPageConfig.banner.ctaText}</Text>
          </View>
        </View>
        <View style={styles.trainingBannerVisual}>
          <Image
            source={trainingAssetMap[trainingPageConfig.banner.decorationAssetKey]}
            style={styles.trainingBannerDecoration}
            resizeMode="contain"
          />
          <Image
            source={trainingAssetMap[trainingPageConfig.banner.assetKey]}
            style={styles.trainingBannerMascot}
            resizeMode="contain"
          />
        </View>
      </View>

      <View style={styles.trainingSecondaryRow}>
        {sprintCard ? (
          <View
            style={[
              styles.trainingSecondaryCard,
              {
                backgroundColor: '#DDF0BA',
                width: sprintCard.layout.width,
                minHeight: sprintCard.layout.height,
              },
            ]}
          >
            <Text style={styles.trainingSecondaryAccentTitle}>{sprintCard.title}</Text>
            <Text style={styles.trainingSecondaryAccentSubtitle}>{sprintCard.subtitle}</Text>
            <View style={[styles.trainingSecondaryActionChip, styles.trainingSecondaryActionChipGreen]}>
              <Text style={styles.trainingSecondaryActionChipText}>开始</Text>
            </View>
            <Image source={trainingAssetMap[sprintCard.assetKey]} style={styles.trainingSecondaryIcon} resizeMode="contain" />
          </View>
        ) : null}
        {recommendationCard ? (
          <View
            style={[
              styles.trainingSecondaryCard,
              styles.trainingSecondaryRecommendationCard,
              {
                backgroundColor: '#F8E0C5',
                width: recommendationCard.layout.width,
                minHeight: recommendationCard.layout.height,
              },
            ]}
          >
            <Text style={[styles.trainingSecondaryAccentTitle, styles.trainingSecondaryRecommendationTitle]}>归纳推荐</Text>
            <Text style={[styles.trainingSecondaryAccentSubtitle, styles.trainingSecondaryRecommendationSubtitle]}>
              精选归纳与重点整理
            </Text>
            <View style={[styles.trainingSecondaryActionChip, styles.trainingSecondaryActionChipOrange]}>
              <Text style={styles.trainingSecondaryActionChipText}>查看</Text>
            </View>
            <Image source={trainingAssetMap[recommendationCard.assetKey]} style={styles.trainingSecondaryIcon} resizeMode="contain" />
          </View>
        ) : null}
      </View>

      <View style={styles.trainingRecordsCard}>
        <Text style={styles.trainingRecordsTitle}>{trainingPageConfig.records.title}</Text>
        {trainingPageConfig.records.items.map((item) => (
          <View key={item.key} style={styles.trainingRecordItem}>
            <Image source={trainingAssetMap[item.avatarAssetKey]} style={styles.trainingRecordAvatar} resizeMode="contain" />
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

function PlanTab() {
  const isTestEnvironment = process.env.NODE_ENV === 'test';
  const [planMode, setPlanMode] = useState<PlanSecondaryMode>('ai-path');
  const openMoodPicker = () => {
    setPlanMode('mood-picker');
  };
  const [isMoodConfirmModalVisible, setIsMoodConfirmModalVisible] = useState(false);
  const [currentMoodIndex, setCurrentMoodIndex] = useState(0);
  const [confirmedMoodKey, setConfirmedMoodKey] = useState<string | null>(null);
  const [echoSlideIndex, setEchoSlideIndex] = useState(0);

  useEffect(() => {
    if (planMode === 'ai-path' && confirmedMoodKey) {
      const timer = setInterval(() => {
        setEchoSlideIndex((prev) => (prev === 0 ? 1 : 0));
      }, 2600);
      return () => clearInterval(timer);
    }
  }, [planMode, confirmedMoodKey]);

  const closeMoodPicker = () => {
    setPlanMode('ai-path');
  };
  const [activeIndex, setActiveIndex] = useState(1);
  const [previousIndex, setPreviousIndex] = useState(1);
  const [activeQuoteIndex, setActiveQuoteIndex] = useState(0);
  const [isShortGoalExpanded, setIsShortGoalExpanded] = useState(false);
  const [isLongGoalExpanded, setIsLongGoalExpanded] = useState(false);
  const [moodCopyByKey, setMoodCopyByKey] = useState<Record<MoodPickerKey, string>>({
    happy: moodPickerPages[0].defaultCopy,
    worry: moodPickerPages[1].defaultCopy,
    tired: moodPickerPages[2].defaultCopy,
    calm: moodPickerPages[3].defaultCopy,
  });
  const activeQuote = targetSettingQuotes[activeQuoteIndex];
  const dragX = useRef(new Animated.Value(0)).current;
  const transitionProgress = useRef(new Animated.Value(1)).current;
  const quoteFlipProgress = useRef(new Animated.Value(0)).current;
  const shortGoalProgress = useRef(new Animated.Value(0)).current;
  const longGoalProgress = useRef(new Animated.Value(0)).current;
  const autoplayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const activeIndexRef = useRef(1);
  const activeQuoteIndexRef = useRef(0);
  const isQuoteAnimatingRef = useRef(false);
  const getWrappedQuoteIndex = (nextIndex: number) => (nextIndex + targetSettingQuotes.length) % targetSettingQuotes.length;
  const rotateQuoteBy = (step: 1 | -1) => {
    if (isQuoteAnimatingRef.current) {
      return;
    }

    const nextIndex = getWrappedQuoteIndex(activeQuoteIndexRef.current + step);

    if (nextIndex === activeQuoteIndexRef.current) {
      return;
    }

    if (isTestEnvironment) {
      setActiveQuoteIndex(nextIndex);
      return;
    }

    isQuoteAnimatingRef.current = true;
    quoteFlipProgress.stopAnimation();
    quoteFlipProgress.setValue(0);

    Animated.sequence([
      Animated.timing(quoteFlipProgress, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(quoteFlipProgress, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setActiveQuoteIndex(nextIndex);
      }

      isQuoteAnimatingRef.current = false;
    });
  };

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
    activeQuoteIndexRef.current = activeQuoteIndex;
  }, [activeQuoteIndex]);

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
      quoteFlipProgress.stopAnimation();
      dragX.stopAnimation();
      shortGoalProgress.stopAnimation();
      longGoalProgress.stopAnimation();
    },
    [dragX, transitionProgress, quoteFlipProgress, shortGoalProgress, longGoalProgress],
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
  const quoteTopOpacity = quoteFlipProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.14],
  });
  const quoteTopRotateX = quoteFlipProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-22deg'],
  });
  const quoteTopTranslateY = quoteFlipProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -30],
  });
  const quoteTopScale = quoteFlipProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.88],
  });
  const quoteSecondOpacity = quoteFlipProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 0.98],
  });
  const quoteSecondTranslateY = quoteFlipProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [14, -2],
  });
  const quoteSecondScale = quoteFlipProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 0.99],
  });
  const renderQuotePaperLines = (testID: string) => (
    <View testID={testID} pointerEvents="none" style={styles.planQuotePaperLines}>
      <View style={styles.planQuotePaperLine} />
      <View style={styles.planQuotePaperLine} />
      <View style={styles.planQuotePaperLine} />
    </View>
  );
  const updateMoodCopy = (key: MoodPickerKey, value: string) => {
    setMoodCopyByKey((current) => ({
      ...current,
      [key]: value,
    }));
  };

  return (
    <View style={styles.planRoot}>
      <View style={styles.planSecondaryTabs}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="切换到AI路径规划内容"
          onPress={() => setPlanMode('ai-path')}
          style={planMode === 'ai-path' ? styles.planSecondaryTabActive : styles.planSecondaryTabIdle}
        >
          <Text style={planMode === 'ai-path' ? styles.planSecondaryTabActiveText : styles.planSecondaryTabIdleText}>
            AI路径规划
          </Text>
          {planMode === 'ai-path' ? <View style={styles.planSecondaryTabUnderline} /> : null}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="切换到目标设定内容"
          onPress={() => setPlanMode('target-setting')}
          style={planMode === 'target-setting' ? styles.planSecondaryTabActive : styles.planSecondaryTabIdle}
        >
          <Text style={planMode === 'target-setting' ? styles.planSecondaryTabActiveText : styles.planSecondaryTabIdleText}>
            目标设定
          </Text>
          {planMode === 'target-setting' ? <View style={styles.planSecondaryTabUnderline} /> : null}
        </Pressable>
      </View>

      {planMode === 'ai-path' ? (
        <>
          <View style={styles.planIllustrationCard}>
            <View style={styles.planIllustrationSky} />
            <View style={styles.planIllustrationDesk} />
            <View style={styles.planLampBase} />
            <View style={styles.planLaptopBody}>
              <View style={styles.planLaptopScreen}>
                <View style={styles.planLaptopHeart} />
              </View>
            </View>
            <View style={styles.planSun}>
              <View style={styles.planSunCore} />
            </View>
            <Image source={assets.mascotMain} style={styles.planElephantHero} resizeMode="contain" />
            <View style={styles.planCupStack}>
              <View style={styles.planCupTop} />
              <View style={styles.planCupBottom} />
            </View>
            
          </View>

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
                {moodCopyByKey[confirmedMoodKey as keyof typeof moodCopyByKey]}
              </Text>
            </View>
          )}

          <Text style={styles.planRecommendationHeading}>学习推荐</Text>

          <View style={styles.planCarouselViewport}>
            {planRecommendationCards.map((card, index) => {
              const previousLayoutState = getPlanCardLayoutState(index, previousIndex, planRecommendationCards.length);
              const layoutState = getPlanCardLayoutState(index, activeIndex, planRecommendationCards.length);
              const isCenter = layoutState === 'center';
              const cardPressHandler =
                layoutState === 'left' ? showPreviousCard : layoutState === 'right' ? showNextCard : undefined;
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
                    <View style={[styles.planRecommendationGlow, { backgroundColor: card.tone[1] }]} />
                    <View style={styles.planRecommendationBadgeRow}>
                      <View style={styles.planRecommendationDotRed} />
                      <View style={styles.planRecommendationDotOrange} />
                    </View>
                    <Text style={styles.planRecommendationTitle}>{card.title}</Text>
                    <Image source={assets.mascotMain} style={styles.planRecommendationMascot} resizeMode="contain" />
                    <Text numberOfLines={isCenter ? 3 : 2} style={styles.planRecommendationDescription}>
                      {card.description}
                    </Text>
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>
        </>
      ) : planMode === 'mood-picker' ? (
        <View style={styles.planMoodPickerRoot}>
          <View style={styles.planMoodPickerHeader}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="返回AI路径规划页"
              onPress={closeMoodPicker}
              style={styles.planMoodPickerBackButton}
            >
              <Text style={styles.planMoodPickerBackButtonText}>返回</Text>
            </Pressable>
            <View style={styles.planMoodPickerTitleBlock}>
              <Text style={styles.planMoodPickerTitle}>今日心情</Text>
              <Text style={styles.planMoodPickerTitleEn}>Mood Today</Text>
            </View>
          </View>
          <ScrollView
            testID="plan-mood-pager"
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            contentContainerStyle={styles.planMoodPagerContent}
            style={styles.planMoodPager}
            onMomentumScrollEnd={(e) => {
              const contentOffsetX = e.nativeEvent.contentOffset.x;
              const viewWidth = e.nativeEvent.layoutMeasurement.width;
              const newIndex = Math.round(contentOffsetX / viewWidth);
              setCurrentMoodIndex(newIndex);
            }}
          >
            {moodPickerPages.map((page) => (
              <View key={page.key} testID={`plan-mood-screen-${page.key}`} style={styles.planMoodPickerCard}>
                <View style={styles.planMoodSlideArtwork}>
                  <Image source={page.ellipse} style={styles.planMoodSlideEllipse} resizeMode="contain" />
                  <Image source={page.character} style={styles.planMoodSlideCharacter} resizeMode="contain" />
                </View>
                <View style={styles.planMoodSlideTitleBlock}>
                  <Text style={styles.planMoodSlideTitle}>{page.title}</Text>
                  <Text style={styles.planMoodSlideSubtitle}>{page.titleEn}</Text>
                </View>
                <TextInput
                  testID={`plan-mood-input-${page.key}`}
                  accessibilityLabel={`编辑${page.title}心情文案`}
                  multiline
                  placeholder="写下你现在的感受"
                  placeholderTextColor="#AD937C"
                  style={styles.planMoodInput}
                  value={moodCopyByKey[page.key]}
                  onChangeText={(value) => updateMoodCopy(page.key, value)}
                />
              </View>
            ))}
          </ScrollView>
          <Pressable 
            accessibilityRole="button" 
            accessibilityLabel="确定今日心情" 
            style={styles.planMoodConfirmButton}
            onPress={() => setIsMoodConfirmModalVisible(true)}
          >
            <Text style={styles.planMoodConfirmButtonText}>确定</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.planTargetSettingRoot}>
          <View style={styles.planTargetSettingHero}>
            <Image source={assets.mascotMain} style={styles.planTargetSettingMascot} resizeMode="contain" />
            <View style={styles.planTargetSettingCopy}>
              <Text style={styles.planTargetSettingGreeting}>Hi，Jessica</Text>
              <Text style={styles.planTargetSettingSubtitle}>快来设定你的目标</Text>
              <Text style={styles.planTargetSettingDescription}>把它拆解成每月可执行的计划</Text>
            </View>
          </View>

          <View style={styles.planTargetSettingCard}>
            <Text style={styles.planTargetSettingCardTitle}>小汪根据你的选择为你定制了个性化目标</Text>

            <View style={styles.planTargetGoalItem}>
              <Text style={styles.planTargetGoalLabel}>短期目标</Text>
              <View style={styles.planTargetGoalRow}>
                <Text style={styles.planTargetGoalValue}>考试</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isShortGoalExpanded ? '收起短期目标详情' : '查看短期目标详情'}
                  onPress={() => setIsShortGoalExpanded((current) => !current)}
                  style={styles.planTargetGoalAction}
                >
                  <Text style={styles.planTargetGoalActionText}>{isShortGoalExpanded ? '收起' : '查看详情'}</Text>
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
                    <View testID="short-goal-divider" style={styles.planTargetGoalDivider} />
                    <View style={styles.planTargetGoalDetailRow}>
                      <Text style={styles.planTargetGoalDetailLabel}>时间段</Text>
                      <Text style={styles.planTargetGoalDetailValue}>当天</Text>
                    </View>
                    <View style={styles.planTargetGoalDetailRow}>
                      <Text style={styles.planTargetGoalDetailLabel}>行动</Text>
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
              <Text style={styles.planTargetGoalLabel}>长期目标</Text>
              <View style={styles.planTargetGoalRow}>
                <Text style={styles.planTargetGoalValue}>英语四级</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isLongGoalExpanded ? '收起长期目标详情' : '查看长期目标详情'}
                  onPress={() => setIsLongGoalExpanded((current) => !current)}
                  style={styles.planTargetGoalAction}
                >
                  <Text style={styles.planTargetGoalActionText}>{isLongGoalExpanded ? '收起' : '查看详情'}</Text>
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
                    <View testID="long-goal-divider" style={styles.planTargetGoalDivider} />
                    <View style={styles.planTargetGoalDetailRow}>
                      <Text style={styles.planTargetGoalDetailLabel}>时间段</Text>
                      <Text style={styles.planTargetGoalDetailValue}>200天</Text>
                    </View>
                    <View style={styles.planTargetGoalDetailRow}>
                      <Text style={styles.planTargetGoalDetailLabel}>行动</Text>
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
              <Text style={styles.planTargetSettingButtonText}>修改当前目标</Text>
            </Pressable>
          </View>

          <View style={styles.planQuoteStackShell}>
            <View
              testID="quote-card-back-4"
              style={[styles.planQuoteStackCard, styles.planQuotePaperCard, styles.planQuoteStackCardBackFourth]}
            />
            <View
              testID="quote-card-back-3"
              style={[styles.planQuoteStackCard, styles.planQuotePaperCard, styles.planQuoteStackCardBackThird]}
            />
            <View
              testID="quote-card-back-2"
              style={[styles.planQuoteStackCard, styles.planQuotePaperCard, styles.planQuoteStackCardBackFar]}
            />
            <Animated.View
              testID="quote-card-back-1"
              style={[
                styles.planQuoteStackCard,
                styles.planQuotePaperCard,
                styles.planQuoteStackCardBackNear,
                {
                  opacity: quoteSecondOpacity,
                  transform: [{ translateY: quoteSecondTranslateY }, { scale: quoteSecondScale }],
                },
              ]}
            >
              {renderQuotePaperLines('quote-card-back-1-lines')}
            </Animated.View>
            <Animated.View
              testID="quote-card-top"
              style={[
                styles.planQuoteStackCard,
                styles.planQuotePaperCard,
                styles.planQuoteStackCardTop,
                {
                  opacity: quoteTopOpacity,
                  transform: [
                    { perspective: 1200 },
                    { rotateX: quoteTopRotateX },
                    { translateY: quoteTopTranslateY },
                    { scale: quoteTopScale },
                  ],
                },
              ]}
            >
              {renderQuotePaperLines('quote-card-top-lines')}
              <Text style={styles.planTargetQuoteText}>{activeQuote.quote}</Text>
              <View style={styles.planTargetQuoteFooter}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="换一换目标引言"
                  onPress={() => rotateQuoteBy(1)}
                  style={styles.planTargetQuoteRefresh}
                >
                  <Text style={styles.planTargetQuoteRefreshText}>换一换</Text>
                </Pressable>
                <Text style={styles.planTargetQuoteAuthor}>{activeQuote.author}</Text>
              </View>
            </Animated.View>
          </View>

          <View style={styles.planTargetBottomRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="打开目标案例参考" style={styles.planTargetBottomCard}>
              <Text style={styles.planTargetBottomCardTitle}>目标案例参考</Text>
              <Text style={styles.planTargetBottomCardSubtitle}>期中考试英语作文</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="打开成果展示" style={styles.planTargetBottomCard}>
              <Text style={styles.planTargetBottomCardTitle}>成果展示</Text>
              <Text style={styles.planTargetBottomCardSubtitle}>上周80%用户完成目标计划</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Mood Confirm Modal */}
      <Modal
        visible={isMoodConfirmModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsMoodConfirmModalVisible(false)}
      >
        <View style={styles.planMoodConfirmModalOverlay}>
          <View style={styles.planMoodConfirmModalContent}>
            <Text style={styles.planMoodConfirmModalTitle}>确认今日心情</Text>
            
            <View style={styles.planMoodConfirmModalPreview}>
              <Text style={styles.planMoodConfirmModalPreviewText}>
                {moodCopyByKey[moodPickerPages[currentMoodIndex].key] || '写下你现在的感受'}
              </Text>
            </View>

            <View style={styles.planMoodConfirmModalActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="取消心情确认"
                style={styles.planMoodConfirmModalCancelButton}
                onPress={() => setIsMoodConfirmModalVisible(false)}
              >
                <Text style={styles.planMoodConfirmModalCancelText}>取消</Text>
              </Pressable>
              
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="确认心情并返回AI路径规划"
                style={styles.planMoodConfirmModalConfirmButton}
                onPress={() => {
                  setConfirmedMoodKey(moodPickerPages[currentMoodIndex].key);
                  setEchoSlideIndex(0);
                  setIsMoodConfirmModalVisible(false);
                  closeMoodPicker();
                }}
              >
                <Text style={styles.planMoodConfirmModalConfirmText}>确认</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function getCommunityEntryAsset(key: 'partner' | 'study-room' | 'career' | 'help') {
  if (key === 'partner') {
    return assets.mascotMain;
  }

  if (key === 'study-room') {
    return assets.mascotSeat;
  }

  if (key === 'career') {
    return assets.mascotCoach;
  }

  return assets.mascotBook;
}

function getCommunityPostImages(key: CommunityPostKey) {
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

function renderCommunityImageBlock(postKey: CommunityPostKey, layout: CommunityPostImageLayout) {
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
  const [expandedPosts, setExpandedPosts] = useState<Record<CommunityPostKey, boolean>>({
    jessica: false,
    minbie: false,
    caaary: false,
  });

  const toggleExpandedPost = (postKey: CommunityPostKey) => {
    setExpandedPosts((current) => ({
      ...current,
      [postKey]: !current[postKey],
    }));
  };

  return (
    <View testID="community-screen" accessibilityLabel="社区页内容" style={styles.communityPage}>
      <View style={styles.communityTopBar}>
        <View accessibilityLabel="社区页左侧图标" style={styles.communityTopIcon}>
          <View style={styles.communityTopIconBar} />
          <View style={styles.communityTopIconBarShort} />
        </View>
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
            style={[styles.communityEntryCard, { backgroundColor: card.tone }]}
          >
            <Text style={styles.communityEntryLabel}>{card.label}</Text>
            <View style={[styles.communityEntryBubble, { backgroundColor: card.accent }]} />
            <Image source={getCommunityEntryAsset(card.key)} style={styles.communityEntryMascot} resizeMode="contain" />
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
        {communityPosts.map((post) => (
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

function getProfileUtilityIcon(key: ProfileUtilityItem['key']) {
  if (key === 'task-center') {
    return assets.profileUtilityTaskCenter;
  }

  if (key === 'points') {
    return assets.profileUtilityPoints;
  }

  if (key === 'resume') {
    return assets.profileUtilityResume;
  }

  if (key === 'share-app') {
    return assets.profileUtilityShare;
  }

  return assets.profileUtilityFeedback;
}

function getProfileQuickEntryIcon(key: 'persona' | 'favorites' | 'mistakes' | 'summary') {
  if (key === 'persona') {
    return assets.profileUtilityTaskCenter;
  }

  if (key === 'favorites') {
    return assets.profileUtilityBookmark;
  }

  if (key === 'mistakes') {
    return assets.profileUtilityPoints;
  }

  return assets.profileUtilityResume;
}

function ProfileTab() {
  return (
    <View testID="profile-screen" accessibilityLabel="我的页内容" style={styles.profilePage}>
      <Text testID="profile-page-title" accessibilityRole="header" style={styles.profilePageTitle}>
        我的
      </Text>

      <View style={styles.profileArtworkCard}>
        <View style={styles.profileArtworkSun} />
        <View style={styles.profileArtworkDesk} />
        <View style={styles.profileArtworkBubbleLarge} />
        <View style={styles.profileArtworkBubbleSmall} />
        <View style={styles.profileArtworkNotebook}>
          <View style={styles.profileArtworkNotebookLine} />
          <View style={styles.profileArtworkNotebookLine} />
          <View style={styles.profileArtworkNotebookLineShort} />
        </View>
        <View style={styles.profileArtworkCopy}>
          <Text style={styles.profileArtworkEyebrow}>成长档案</Text>
          <Text style={styles.profileArtworkTitle}>学习旅程都收在这里</Text>
          <Text style={styles.profileArtworkText}>登录后可查看学情分析、历史记录与常用工具。</Text>
        </View>
        <Image source={assets.profileMascotSmall} style={styles.profileArtworkMascot} resizeMode="contain" />
      </View>

      <View testID="profile-login-card" style={styles.profileLoginCard}>
        <View style={styles.profileLoginInfo}>
          <Image source={assets.profileLoginAvatarPlaceholder} style={styles.profileLoginAvatar} resizeMode="cover" />
          <View style={styles.profileLoginCopy}>
            <Text style={styles.profileLoginTitle}>立即登录/注册</Text>
            <Text style={styles.profileLoginSubtitle}>同步学习进度、保存记录并解锁完整个人主页</Text>
          </View>
        </View>
        <Image source={assets.profileChevronRight} style={styles.profileLoginChevron} resizeMode="contain" />
      </View>

      <View style={styles.profileQuickEntryBar}>
        {profileQuickEntries.map((item) => (
          <View
            key={item.key}
            testID={`profile-quick-entry-${item.key}`}
            accessibilityLabel={`我的页入口${item.label}`}
            style={styles.profileQuickEntryCard}
          >
            <Image source={getProfileQuickEntryIcon(item.key)} style={styles.profileQuickEntryIcon} resizeMode="contain" />
            <Text style={styles.profileQuickEntryLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <View testID="profile-analysis-section" style={styles.profileAnalysisCard}>
        <View style={styles.profileSectionHeaderCompact}>
          <Text style={styles.profileSectionTitle}>学情分析</Text>
          <Image source={assets.profileAnalysisTitle} style={styles.profileAnalysisTitleImage} resizeMode="contain" />
        </View>
        <Text style={styles.profileAnalysisSubtitle}>阶段学习概览</Text>
        <Image
          source={assets.profileAnalysisChart}
          testID="profile-analysis-chart"
          style={styles.profileAnalysisChart}
          resizeMode="contain"
        />
      </View>

      <View style={styles.profileSectionHeader}>
        <Text style={styles.profileSectionTitle}>历史记录</Text>
        <Text style={styles.profileSectionNote}>最近学习内容</Text>
      </View>

      <View style={styles.profileHistoryRow}>
        {profileHistoryColumns.map((column) => (
          <View key={column.key} testID={`profile-history-column-${column.key}`} style={styles.profileHistoryColumnCard}>
            <Image source={getProfileHistoryColumnAsset(column.key)} style={styles.profileHistoryColumnHero} resizeMode="cover" />
            <Text style={styles.profileHistoryColumnTitle}>{column.title}</Text>
            <View style={styles.profileHistoryList}>
              {column.items.map((item) => (
                <View key={item.key} style={styles.profileHistoryItem}>
                  <View style={styles.profileHistoryDateBadge}>
                    <Text style={styles.profileHistoryDateMonth}>8月</Text>
                    <Text style={styles.profileHistoryDateDay}>{item.date}</Text>
                  </View>
                  <View style={styles.profileHistoryItemCopy}>
                    <Text numberOfLines={1} style={styles.profileHistoryItemTitle}>
                      {item.title}
                    </Text>
                    <Text numberOfLines={1} style={styles.profileHistoryItemMeta}>
                      {item.progress}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.profileSectionHeader}>
        <Text style={styles.profileSectionTitle}>常用功能</Text>
        <Text style={styles.profileSectionNote}>常见服务入口</Text>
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

      <Image
        source={assets.profileBottomIllustration}
        testID="profile-bottom-illustration"
        style={styles.profileBottomIllustration}
        resizeMode="contain"
      />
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
  studyModeActive: {
    color: '#000000',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '600',
  },
  studyModeText: {
    color: '#000000',
    fontSize: 20,
    lineHeight: 29,
    fontWeight: '400',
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
    color: '#F0A44C',
    fontSize: 12,
    lineHeight: 16,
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
    gap: 8,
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
    width: 118,
    minHeight: 118,
    borderRadius: 10,
    backgroundColor: '#FFF7EE',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 0,
    paddingBottom: 10,
  },
  studyGoalExamTabs: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  studyGoalExamTabActive: {
    flex: 1,
    height: 27,
    borderTopLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: '#F5A126',
    alignItems: 'center',
    justifyContent: 'center',
  },
  studyGoalExamTab: {
    flex: 1,
    height: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  studyGoalExamTabActiveText: {
    color: '#FFFFFF',
    fontSize: 10,
    lineHeight: 14,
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
    top: 52,
    right: 31,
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
    width: 96,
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
  },
  checkinPopupCard: {
    width: 280,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  checkinPopupIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#5CB85C',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  checkinPopupIcon: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
  },
  checkinPopupTitle: {
    color: '#3B2818',
    fontSize: 18,
    fontWeight: '700',
  },
  checkinPopupDesc: {
    color: '#9C8A7A',
    fontSize: 14,
    fontWeight: '500',
  },
  checkinPopupButton: {
    marginTop: 12,
    width: 160,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F0B86C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkinPopupButtonText: {
    color: '#5B3E2A',
    fontSize: 15,
    fontWeight: '600',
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
  },
  studyQuickActionIcon: {
    width: 72,
    height: 48,
    position: 'absolute',
    right: 0,
    bottom: 0,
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
    minHeight: 210,
    borderRadius: 12,
    backgroundColor: '#FFEEDB',
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
    gap: 10,
  },
  studyRankingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  studyRankingBadge: {
    color: '#000000',
    fontSize: 14,
    lineHeight: 20,
  },
  studyRankingMore: {
    color: '#3B2C1F',
    fontSize: 10,
    lineHeight: 14,
  },
  studyRankingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  studyRankingCover: {
    width: 52,
    height: 40,
    borderRadius: 8,
  },
  studyRankingCopy: {
    flex: 1,
    gap: 2,
  },
  studyRankingTitle: {
    color: '#1F1F1F',
    fontSize: 12,
    lineHeight: 17,
  },
  studyRankingNote: {
    color: '#7C7C7C',
    fontSize: 10,
    lineHeight: 14,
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
    left: 0,
    top: 0,
    width: 167,
    height: 149,
    backgroundColor: '#F6C7A9',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 18,
  },
  trainingCardRanking: {
    left: 204,
    top: 2,
    width: 158,
    height: 84,
    backgroundColor: '#D5E7F5',
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  trainingCardSmartPaper: {
    left: 0,
    top: 192,
    width: 152,
    height: 84,
    backgroundColor: '#F3C6A8',
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  trainingCardMockExam: {
    left: 178,
    top: 108,
    width: 166,
    height: 149,
    backgroundColor: '#DCC8F0',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 18,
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
    minHeight: 156,
    borderRadius: 28,
    backgroundColor: '#FFD29B',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  trainingBannerCopy: {
    flex: 1,
    maxWidth: '62%',
  },
  trainingBannerEyebrow: {
    color: '#8A5336',
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  trainingBannerTitle: {
    marginTop: 6,
    color: '#111111',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
  },
  trainingBannerDescription: {
    marginTop: 6,
    color: '#5E5E5E',
    fontSize: 12,
    lineHeight: 18,
  },
  trainingBannerButton: {
    marginTop: 14,
    alignSelf: 'flex-start',
    borderRadius: 18,
    backgroundColor: '#F0A44C',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  trainingBannerButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  trainingBannerVisual: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  trainingBannerDecoration: {
    width: 44,
    height: 44,
    position: 'absolute',
    top: 8,
    right: 8,
  },
  trainingBannerMascot: {
    width: 104,
    height: 104,
  },
  trainingSecondaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
  },
  trainingSecondaryCard: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    overflow: 'hidden',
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
  trainingSecondaryActionChipGreen: {
    backgroundColor: '#A7C84F',
  },
  trainingSecondaryActionChipOrange: {
    backgroundColor: '#F1A05A',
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
  trainingRecordsCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 16,
    gap: 12,
  },
  trainingRecordsTitle: {
    color: '#111111',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  trainingRecordItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trainingRecordAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  trainingRecordBody: {
    flex: 1,
    gap: 2,
  },
  trainingRecordName: {
    color: '#111111',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  trainingRecordText: {
    color: '#5E5E5E',
    fontSize: 12,
    lineHeight: 17,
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
  planSecondaryTabActive: {
    gap: 4,
  },
  planSecondaryTabActiveText: {
    color: '#111111',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '600',
  },
  planSecondaryTabUnderline: {
    width: 62,
    height: 3,
    borderRadius: 999,
    backgroundColor: '#111111',
  },
  planSecondaryTabIdle: {
    paddingBottom: 7,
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
    marginTop: 8,
    marginRight: 4,
  },
  planSwitchButton: {
    borderRadius: 20,
    backgroundColor: '#FFF7EE',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E0D0BC',
  },
  planSwitchButtonText: {
    color: '#9F6540',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  planMoodPickerRoot: {
    borderRadius: 28,
    backgroundColor: '#F7EFE4',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    gap: 16,
  },
  planMoodPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  planMoodPickerTitleBlock: {
    gap: 2,
  },
  planMoodPickerBackButton: {
    borderRadius: 18,
    backgroundColor: '#FFF7EE',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E0D0BC',
  },
  planMoodPickerBackButtonText: {
    color: '#9F6540',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  planMoodPickerTitle: {
    color: '#111111',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '600',
  },
  planMoodPickerTitleEn: {
    color: '#9F6540',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  planMoodPager: {
    marginHorizontal: -20,
  },
  planMoodPagerContent: {
    paddingHorizontal: 20,
  },
  planMoodPickerCard: {
    borderRadius: 24,
    backgroundColor: '#FFF9F2',
    borderWidth: 1,
    borderColor: '#E8D8C6',
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 16,
    width: MOBILE_CANVAS_WIDTH - 40,
  },
  planMoodSlideArtwork: {
    height: 232,
    borderRadius: 24,
    backgroundColor: '#F7EFE4',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  planMoodSlideEllipse: {
    position: 'absolute',
    width: 278,
    height: 210,
    top: 16,
    opacity: 0.92,
  },
  planMoodSlideCharacter: {
    width: 172,
    height: 156,
  },
  planMoodSlideTitleBlock: {
    gap: 4,
  },
  planMoodSlideTitle: {
    color: '#2F241A',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  planMoodSlideSubtitle: {
    color: '#9F6540',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  planMoodInput: {
    minHeight: 118,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8D8C6',
    backgroundColor: '#FFFDF8',
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#5C4737',
    fontSize: 14,
    lineHeight: 22,
    textAlignVertical: 'top',
  },
  planMoodConfirmButton: {
    alignSelf: 'center',
    minWidth: 196,
    borderRadius: 22,
    backgroundColor: '#F2B36C',
    paddingHorizontal: 28,
    paddingVertical: 14,
    shadowColor: '#C27C39',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  planMoodConfirmButtonText: {
    color: '#4B2E19',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  planMoodPickerDescription: {
    color: '#7E6753',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  planRecommendationHeading: {
    color: '#111111',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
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
    backgroundColor: '#FFD29B',
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  planTargetSettingMascot: {
    width: 72,
    height: 72,
  },
  planTargetSettingCopy: {
    flex: 1,
    gap: 2,
  },
  planTargetSettingGreeting: {
    color: '#A9673A',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  planTargetSettingSubtitle: {
    color: '#1F1F1F',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  planTargetSettingDescription: {
    color: '#7C614F',
    fontSize: 12,
    lineHeight: 18,
  },
  planTargetSettingCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 16,
    gap: 12,
  },
  planTargetSettingCardTitle: {
    color: '#1F1F1F',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  planTargetGoalItem: {
    borderRadius: 18,
    backgroundColor: '#FFF4E8',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  planTargetGoalLabel: {
    color: '#A17A60',
    fontSize: 12,
    lineHeight: 16,
  },
  planTargetGoalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  planTargetGoalValue: {
    color: '#1F1F1F',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  planTargetGoalAction: {
    borderRadius: 999,
    backgroundColor: '#FFE1C0',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  planTargetGoalActionText: {
    color: '#9A633E',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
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
    borderBottomWidth: 1,
    borderBottomColor: '#D9B89F',
    marginBottom: 14,
  },
  planTargetGoalDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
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
    color: '#1F1F1F',
    fontSize: 12,
    lineHeight: 18,
  },
  planTargetGoalActionList: {
    flex: 1,
    gap: 4,
  },
  planTargetGoalActionLine: {
    color: '#1F1F1F',
    fontSize: 12,
    lineHeight: 18,
  },
  planTargetSettingButton: {
    marginTop: 4,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F0A44C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planTargetSettingButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  planQuoteStackShell: {
    position: 'relative',
    height: 152,
    marginBottom: 2,
  },
  planQuoteStackCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
  },
  planQuotePaperCard: {
    backgroundColor: '#F8F1E6',
    borderWidth: 2,
    borderColor: '#B98A67',
  },
  planQuotePaperLines: {
    ...StyleSheet.absoluteFill,
    paddingHorizontal: 18,
    paddingTop: 22,
    gap: 18,
  },
  planQuotePaperLine: {
    height: 1,
    backgroundColor: '#E7D9C8',
  },
  planQuoteStackCardBackFourth: {
    top: 24,
    left: 20,
    right: 20,
    bottom: 0,
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    opacity: 0.48,
  },
  planQuoteStackCardBackThird: {
    top: 18,
    left: 15,
    right: 15,
    bottom: 6,
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    opacity: 0.62,
  },
  planQuoteStackCardBackFar: {
    top: 12,
    left: 10,
    right: 10,
    bottom: 12,
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    opacity: 0.76,
  },
  planQuoteStackCardBackNear: {
    top: 6,
    left: 5,
    right: 5,
    bottom: 18,
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 0,
    opacity: 0.9,
  },
  planQuoteStackCardTop: {
    top: 0,
    bottom: 24,
    gap: 12,
  },
  planTargetQuoteText: {
    color: '#6E5648',
    fontSize: 14,
    lineHeight: 21,
  },
  planTargetQuoteFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  planTargetQuoteRefresh: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  planTargetQuoteRefreshText: {
    color: '#9A633E',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  planTargetQuoteAuthor: {
    color: '#7A5A49',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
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
    paddingTop: 10,
    paddingBottom: 24,
  },
  profilePageTitle: {
    color: '#2D1F17',
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  profileArtworkCard: {
    minHeight: 168,
    borderRadius: 24,
    backgroundColor: '#F7D8AF',
    paddingHorizontal: 16,
    paddingVertical: 16,
    overflow: 'hidden',
  },
  profileArtworkSun: {
    position: 'absolute',
    top: 18,
    right: 32,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FFE9A9',
  },
  profileArtworkDesk: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 44,
    backgroundColor: '#E5C18F',
  },
  profileArtworkBubbleLarge: {
    position: 'absolute',
    top: 28,
    left: 118,
    width: 78,
    height: 38,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 246, 230, 0.72)',
  },
  profileArtworkBubbleSmall: {
    position: 'absolute',
    top: 38,
    left: 208,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 246, 230, 0.65)',
  },
  profileArtworkNotebook: {
    position: 'absolute',
    left: 18,
    bottom: 28,
    width: 80,
    height: 58,
    borderRadius: 16,
    backgroundColor: '#FFF7EC',
    paddingHorizontal: 12,
    paddingTop: 14,
    gap: 8,
    transform: [{ rotate: '-8deg' }],
  },
  profileArtworkNotebookLine: {
    width: '100%',
    height: 2,
    borderRadius: 999,
    backgroundColor: '#E4D3C1',
  },
  profileArtworkNotebookLineShort: {
    width: '68%',
    height: 2,
    borderRadius: 999,
    backgroundColor: '#E4D3C1',
  },
  profileArtworkCopy: {
    maxWidth: '58%',
    gap: 6,
  },
  profileArtworkEyebrow: {
    color: '#9A633D',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  profileArtworkTitle: {
    color: '#2D1F17',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  profileArtworkText: {
    color: '#735D4E',
    fontSize: 12,
    lineHeight: 18,
  },
  profileArtworkMascot: {
    position: 'absolute',
    right: 18,
    bottom: 20,
    width: 132,
    height: 132,
  },
  profileLoginCard: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    shadowColor: '#D7B49C',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  profileLoginInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileLoginAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  profileLoginCopy: {
    flex: 1,
    gap: 4,
  },
  profileLoginTitle: {
    color: '#2D1F17',
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '700',
  },
  profileLoginSubtitle: {
    color: '#866B5A',
    fontSize: 12,
    lineHeight: 18,
  },
  profileLoginChevron: {
    width: 14,
    height: 14,
  },
  profileSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  profileSectionHeaderCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  profileSectionTitle: {
    color: '#2D1F17',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  profileSectionNote: {
    color: '#B0836C',
    fontSize: 12,
    lineHeight: 16,
  },
  profileQuickEntryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    gap: 8,
    borderRadius: 18,
    backgroundColor: '#FFF7EF',
    paddingHorizontal: 12,
    paddingVertical: 14,
    shadowColor: '#D8B18C',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  profileQuickEntryCard: {
    flex: 1,
    minHeight: 84,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  profileQuickEntryIcon: {
    width: 26,
    height: 26,
  },
  profileQuickEntryLabel: {
    color: '#5B4336',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    textAlign: 'center',
  },
  profileAnalysisCard: {
    borderRadius: 22,
    backgroundColor: '#FFF8F4',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    gap: 8,
  },
  profileAnalysisTitleImage: {
    width: 68,
    height: 18,
  },
  profileAnalysisSubtitle: {
    color: '#B0836C',
    fontSize: 12,
    lineHeight: 16,
  },
  profileAnalysisChart: {
    width: '100%',
    height: 170,
    borderRadius: 18,
  },
  profileHistoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  profileHistoryColumnCard: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: '#FFF8F4',
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
  },
  profileHistoryColumnHero: {
    width: '100%',
    height: 76,
    borderRadius: 14,
  },
  profileHistoryColumnTitle: {
    color: '#5B4336',
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
  profileHistoryList: {
    gap: 10,
  },
  profileHistoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileHistoryDateBadge: {
    width: 42,
    borderRadius: 12,
    backgroundColor: '#FFF1E3',
    paddingVertical: 6,
    alignItems: 'center',
    gap: 1,
  },
  profileHistoryDateMonth: {
    color: '#D19A63',
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '600',
  },
  profileHistoryDateDay: {
    color: '#7A5038',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  profileHistoryItemCopy: {
    flex: 1,
    gap: 3,
  },
  profileHistoryItemTitle: {
    color: '#4C3B31',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  profileHistoryItemMeta: {
    color: '#B08A72',
    fontSize: 10,
    lineHeight: 14,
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
    width: 28,
    height: 28,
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
  profileBottomIllustration: {
    width: '100%',
    height: 244,
    marginTop: 10,
    alignSelf: 'center',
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
    borderRadius: 32,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.38)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 10,
    shadowColor: '#D6A98E',
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  bottomTabsMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    gap: 16,
  },
  bottomTabsSideGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  bottomTabsIpButton: {
    width: 68,
    height: 68,
    marginTop: -26,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D6A98E',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
  },
  bottomTabsIpIcon: {
    width: 42,
    height: 42,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    gap: 6,
    paddingVertical: 6,
  },
  tabIcon: {
    width: 24,
    height: 24,
  },
  studyTabIcon: {
    width: 24,
    height: 24,
  },
  tabLabel: {
    color: '#B29080',
    fontSize: 12,
    fontWeight: '700',
  },
  studyTabLabel: {
    color: '#000000',
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '400',
  },
  tabLabelActive: {
    color: '#F0A44C',
  },
  studyTabLabelActive: {
    color: '#000000',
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
  },
  firstTaskModalCard: {
    width: '100%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: '#FFF8F1',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 36,
    shadowColor: '#C18B62',
    shadowOpacity: 0.24,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -6 },
    elevation: 12,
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
  firstTaskModalMascot: {
    width: 88,
    height: 88,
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
    width: 56,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E0825A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstTaskModalCompletedChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  firstTaskModalTodoChip: {
    width: 80,
    height: 31,
  },
  firstTaskModalIncompleteChip: {
    width: 56,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFF3EC',
    borderWidth: 1,
    borderColor: '#F5C4A8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstTaskModalIncompleteChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E0825A',
  },
  firstTaskModalBottomCloseButton: {
    alignSelf: 'center',
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  firstTaskModalCelebrate: {
    width: 156,
    height: 100,
    alignSelf: 'flex-end',
    marginTop: 12,
  },
  skipConfirmSheet: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  skipConfirmCard: {
    width: '100%',
    backgroundColor: '#FEF8F3',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 68,
    paddingBottom: 24,
    alignItems: 'center',
    shadowColor: '#D6A98E',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
    overflow: 'visible',
  },
  skipConfirmCloseButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  skipConfirmCloseImage: {
    width: 14,
    height: 14,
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
    flexDirection: 'row',
    gap: 14,
    width: '100%',
    paddingHorizontal: 8,
  },
  skipConfirmCancelButton: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: '#D9C5B8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  skipConfirmCancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#A0897C',
  },
  skipConfirmConfirmButton: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F5A08D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipConfirmConfirmButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  planMoodConfirmModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  planMoodConfirmModalContent: {
    width: 300,
    backgroundColor: '#FAF7F2',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  planMoodConfirmModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A3B32',
    marginBottom: 20,
  },
  planMoodConfirmModalPreview: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  planMoodConfirmModalPreviewText: {
    fontSize: 14,
    color: '#6E5C50',
    lineHeight: 20,
  },
  planMoodConfirmModalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  planMoodConfirmModalCancelButton: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8E2D9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  planMoodConfirmModalCancelText: {
    fontSize: 16,
    color: '#6E5C50',
    fontWeight: '500',
  },
  planMoodConfirmModalConfirmButton: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FF7F50',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  planMoodConfirmModalConfirmText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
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
});
