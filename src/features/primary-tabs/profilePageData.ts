export type ProfileQuickEntry = {
  key: 'persona' | 'favorites' | 'mistakes' | 'summary';
  label: '人物画像' | '我的收藏' | '错题库' | '知识归纳';
};

export type ProfileHistoryItem = {
  key: string;
  title: string;
  progress: string;
  date: string;
};

export type ProfileHistoryColumn = {
  key: 'course' | 'video';
  title: '课程' | '视频';
  items: ProfileHistoryItem[];
};

export type ProfileUtilityItem = {
  key: 'task-center' | 'points' | 'resume' | 'share-app' | 'feedback';
  label: '任务中心' | '积分兑换' | '我的简历' | '分享APP' | '帮助与反馈';
};

export const profileQuickEntries: ProfileQuickEntry[] = [
  { key: 'persona', label: '人物画像' },
  { key: 'favorites', label: '我的收藏' },
  { key: 'mistakes', label: '错题库' },
  { key: 'summary', label: '知识归纳' },
];

export const profileHistoryColumns: ProfileHistoryColumn[] = [
  {
    key: 'course',
    title: '课程',
    items: [
      { key: 'english-course', title: '英语影视欣赏', progress: '进度0/9 | 用时1min | 8月', date: '14日' },
      { key: 'ai-course', title: '智能交互技术', progress: '进度0/9 | 用时1min | 8月', date: '14日' },
      { key: 'environment-course', title: '环境设计', progress: '进度4/9 | 用时19min | 8月', date: '11日' },
    ],
  },
  {
    key: 'video',
    title: '视频',
    items: [
      { key: 'english-video', title: '英语影视欣赏', progress: '进度4/9 | 用时18min | 8月', date: '14日' },
      { key: 'ai-video', title: '智能交互技术', progress: '进度9/9 | 用时45min | 8月', date: '12日' },
      { key: 'law-video', title: '26众和法硕通关必刷题2000题-进阶题', progress: '进度4/9 | 用时19min | 8月', date: '11日' },
    ],
  },
];

export const profileUtilityItems: ProfileUtilityItem[] = [
  { key: 'task-center', label: '任务中心' },
  { key: 'points', label: '积分兑换' },
  { key: 'resume', label: '我的简历' },
  { key: 'share-app', label: '分享APP' },
  { key: 'feedback', label: '帮助与反馈' },
];
