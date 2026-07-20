export type CommunityEntryCard = {
  key: 'partner' | 'study-room' | 'career' | 'help';
  label: '我的搭子' | '自习室' | '职通车' | '互助站';
  tone: string;
  accent: string;
};

export type CommunityPostImageLayout = 'single-landscape' | 'five-grid' | 'single-portrait';
export type CommunityPostKey = 'jessica' | 'minbie' | 'caaary';

export type CommunityPost = {
  key: CommunityPostKey | string;
  author: string;
  time: string;
  body: string;
  followLabel: '关注' | '已关注';
  likes: string;
  comments: string;
  imageLayout: CommunityPostImageLayout;
  canExpand?: boolean;
  imageOnly?: boolean;
  imageAspectRatio?: number;
};

export const communityEntryCards: CommunityEntryCard[] = [
  { key: 'partner', label: '我的搭子', tone: '#F6E4EF', accent: '#B787A7' },
  { key: 'study-room', label: '自习室', tone: '#F4E5D7', accent: '#7CA2D0' },
  { key: 'career', label: '职通车', tone: '#E7F0DE', accent: '#7EA56B' },
  { key: 'help', label: '互助站', tone: '#F7DDD8', accent: '#E58B8C' },
];

export const communityPosts: CommunityPost[] = [
  {
    key: 'banner',
    imageOnly: true,
    imageAspectRatio: 378 / 288,
  },
  {
    key: 'minbie-replaced',
    imageOnly: true,
    imageAspectRatio: 378 / 382,
  },
  {
    key: 'caaary-replaced',
    imageOnly: true,
    imageAspectRatio: 378 / 373,
  },
];
