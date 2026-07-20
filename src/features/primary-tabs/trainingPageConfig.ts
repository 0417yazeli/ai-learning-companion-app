import type { TrainingAssetKey } from './trainingAssetMap';

type LayoutBox = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
  gap?: number;
};

type TypographyToken = {
  fontFamily: string;
  fontSize: number;
  fontWeight: '400' | '500' | '600' | '700';
  lineHeight: number;
  color: string;
};

type TrainingCardConfig = {
  key: string;
  title: string;
  subtitle: string;
  assetKey: TrainingAssetKey;
  layout: LayoutBox;
  tone: string;
  interaction: {
    key: string;
    accessibilityLabel: string;
    actionType: 'navigate' | 'open-sheet' | 'coming-soon';
  };
};

export const trainingPageConfig = {
  tabs: [
    { key: 'video', label: '视频', accessibilityLabel: '切换到视频内容' },
    { key: 'training', label: '训练', accessibilityLabel: '切换到训练内容' },
  ],
  search: {
    placeholder: '搜索题库/训练营/真题',
    accessibilityLabel: '训练页搜索框',
    layout: { x: 20, y: 108, width: 362, height: 48, radius: 24 },
  },
  featureCards: [
    {
      key: 'subject-challenge',
      title: '学科闯关',
      subtitle: '分层闯关训练',
      assetKey: 'subjectChallenge',
      layout: { x: 20, y: 184, width: 112, height: 108, radius: 20, gap: 8 },
      tone: '#FFE7DC',
      interaction: { key: 'subject-challenge', accessibilityLabel: '打开学科闯关', actionType: 'navigate' },
    },
    {
      key: 'points-ranking',
      title: '积分排名',
      subtitle: '查看实时榜单',
      assetKey: 'pointsRanking',
      layout: { x: 145, y: 184, width: 112, height: 108, radius: 20, gap: 8 },
      tone: '#FBE6A3',
      interaction: { key: 'points-ranking', accessibilityLabel: '打开积分排名', actionType: 'navigate' },
    },
    {
      key: 'exam-training',
      title: '考试真题训练',
      subtitle: '历年真题练习',
      assetKey: 'examTraining',
      layout: { x: 270, y: 184, width: 112, height: 108, radius: 20, gap: 8 },
      tone: '#DCECF9',
      interaction: { key: 'exam-training', accessibilityLabel: '打开考试真题训练', actionType: 'navigate' },
    },
    {
      key: 'mock-exam',
      title: '真题模拟',
      subtitle: '模拟整卷测评',
      assetKey: 'mockExam',
      layout: { x: 20, y: 304, width: 174, height: 96, radius: 20, gap: 8 },
      tone: '#FDE6F6',
      interaction: { key: 'mock-exam', accessibilityLabel: '打开真题模拟', actionType: 'navigate' },
    },
    {
      key: 'smart-paper',
      title: '智能组卷',
      subtitle: '按目标自动组卷',
      assetKey: 'smartPaper',
      layout: { x: 208, y: 304, width: 174, height: 96, radius: 20, gap: 8 },
      tone: '#E4F7E7',
      interaction: { key: 'smart-paper', accessibilityLabel: '打开智能组卷', actionType: 'coming-soon' },
    },
  ] as const satisfies readonly TrainingCardConfig[],
  banner: {
    title: '翻开第一页，点亮新世界！',
    description: '今天的你，是未来的开拓者',
    ctaText: 'WOW AMAZING~',
    backgroundAssetKey: 'bannerBackground' as const,
    assetKey: 'bannerMascot' as const,
    layout: { x: 20, y: 420, width: 362, height: 130, radius: 24, gap: 10 },
    interaction: { key: 'banner-cta', accessibilityLabel: '翻开第一页横幅', actionType: 'coming-soon' as const },
  },
  secondaryCards: [
    {
      key: 'training-sprint',
      title: '训练冲刺',
      subtitle: '最近 7 天提升计划',
      assetKey: 'sprintEntry',
      layout: { x: 20, y: 596, width: 175, height: 71, radius: 24, gap: 8 },
      tone: '#FFE4CC',
      interaction: { key: 'training-sprint', accessibilityLabel: '打开训练冲刺', actionType: 'navigate' },
    },
    {
      key: 'shop-recommendation',
      title: '归纳推荐',
      subtitle: '精选归纳与重点整理',
      assetKey: 'shopEntry',
      layout: { x: 208, y: 596, width: 175, height: 71, radius: 24, gap: 8 },
      tone: '#E2F0FF',
      interaction: { key: 'shop-recommendation', accessibilityLabel: '打开店铺推荐', actionType: 'open-sheet' },
    },
  ] as const satisfies readonly TrainingCardConfig[],
  records: {
    title: '好友学习记录',
    layout: { x: 20, y: 716, width: 362, height: 298, gap: 12 },
    items: [
      { key: 'record-1', avatarAssetKey: 'recordAvatar1' as const, avatarBackground: '#F1E2FF', name: 'Lucy', text: 'Lucy今日完成了英语闯关' },
      { key: 'record-2', avatarAssetKey: 'recordAvatar2' as const, avatarBackground: '#DCECF9', name: 'Caaary', text: 'Caaary今日完成了英语闯关' },
      { key: 'record-3', avatarAssetKey: 'recordAvatar3' as const, avatarBackground: '#FFDDB4', name: 'Minbie', text: 'Minbie今日完成了数学闯关' },
    ],
  },
  layout: {
    pagePaddingHorizontal: 20,
    pagePaddingTop: 60,
    pagePaddingBottom: 148,
    sectionGap: 20,
    cardRadius: 20,
  },
  typography: {
    tabActive: { fontFamily: 'Inter', fontSize: 20, fontWeight: '600', lineHeight: 24, color: '#111111' },
    tabInactive: { fontFamily: 'Akshar', fontSize: 20, fontWeight: '400', lineHeight: 24, color: '#7D7D7D' },
    sectionTitle: { fontFamily: 'Inter', fontSize: 22, fontWeight: '600', lineHeight: 28, color: '#111111' },
    cardTitle: { fontFamily: 'Inter', fontSize: 16, fontWeight: '600', lineHeight: 20, color: '#111111' },
    cardSubtitle: { fontFamily: 'Inter', fontSize: 12, fontWeight: '400', lineHeight: 16, color: '#5E5E5E' },
  } as const satisfies Record<string, TypographyToken>,
  colors: {
    pageBackground: '#F7F4EF',
    searchBackground: '#FFFFFF',
    bannerBackground: '#FFD29B',
    recordBackground: '#FFFFFF',
    primaryText: '#111111',
    secondaryText: '#5E5E5E',
  },
} as const;
