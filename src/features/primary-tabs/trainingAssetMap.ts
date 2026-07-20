import type { ImageSourcePropType } from 'react-native';

export const trainingAssetMap = {
  subjectChallenge: require('../../../assets/primary-tabs/icon10.png'),
  subjectChallengeBackground: require('../../../assets/primary-tabs/learning-subject-challenge-bg.png'),
  pointsRankingBackground: require('../../../assets/primary-tabs/learning-points-ranking-bg.png'),
  smartPaperBackground: require('../../../assets/primary-tabs/learning-smart-paper-bg.png'),
  mockExamBackground: require('../../../assets/primary-tabs/learning-mock-exam-bg.png'),
  pointsRanking: require('../../../assets/primary-tabs/icon11.png'),
  examTraining: require('../../../assets/primary-tabs/icon12.png'),
  mockExam: require('../../../assets/primary-tabs/icon13.png'),
  smartPaper: require('../../../assets/primary-tabs/icon14.png'),
  bannerBackground: require('../../../assets/primary-tabs/learning-banner-bg.png'),
  bannerMascot: require('../../../assets/primary-tabs/learning-mascot-torch.png'),
  bannerDecoration: require('../../../assets/primary-tabs/learning-banner-decoration.png'),
  bannerDecorationRight: require('../../../assets/primary-tabs/learning-banner-decoration.png'),
  sprintEntry: require('../../../assets/primary-tabs/icon46.png'),
  shopEntry: require('../../../assets/primary-tabs/icon47.png'),
  sprintCardBackground: require('../../../assets/primary-tabs/learning-sprint-card-bg.png'),
  summaryCardBackground: require('../../../assets/primary-tabs/learning-summary-card-bg.png'),
  sprintTitle: require('../../../assets/primary-tabs/learning-sprint-title.png'),
  summaryTitle: require('../../../assets/primary-tabs/learning-summary-title.png'),
  subjectChallengeTitle: require('../../../assets/primary-tabs/learning-title-subject-challenge.png'),
  smartPaperTitle: require('../../../assets/primary-tabs/learning-title-smart-paper.png'),
  mockExamTitle: require('../../../assets/primary-tabs/learning-title-mock-exam.png'),
  pointsRankingTitle: require('../../../assets/primary-tabs/learning-title-points-ranking.png'),
  recordAvatar1: require('../../../assets/primary-tabs/learning-record-avatar-1.png'),
  recordAvatar2: require('../../../assets/primary-tabs/learning-record-avatar-2.png'),
  recordAvatar3: require('../../../assets/primary-tabs/learning-record-avatar-3.png'),
  trophyDecoration: require('../../../assets/primary-tabs/learning-trophy-decoration.png'),
} as const satisfies Record<string, ImageSourcePropType>;

export type TrainingAssetKey = keyof typeof trainingAssetMap;
