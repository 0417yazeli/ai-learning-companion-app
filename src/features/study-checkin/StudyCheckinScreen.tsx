import { useMemo, useState } from 'react';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const MOBILE_CANVAS_WIDTH = 402;

type StudyCheckinScreenProps = {
  onBackToTabs?: () => void;
  checkedInToday?: boolean;
};

const assets = {
  back: require('../../../assets/checkin/header-back.png'),
  share: require('../../../assets/checkin/header-share.png'),
  background: require('../../../assets/checkin/bgc.png'),
  profile: require('../../../assets/checkin/profile.png'),
  blue: require('../../../assets/checkin/blue.png'),
  yellow: require('../../../assets/checkin/yellow.png'),
  streakCard: require('../../../assets/checkin/streak-card.png'),
  totalCard: require('../../../assets/checkin/total-card.png'),
  calendarCard: require('../../../assets/checkin/calendar-card.png'),
  frame9: require('../../../assets/checkin/frame-9.png'),
} as const;

const checkinThemes = [
  {
    key: 'happy',
    quote: '你难道不想放手一博吗？———《盗梦空间》',
    detail: '',
    mark: assets.yellow,
  },
  {
    key: 'steady',
    quote: 'Learning Never Ends.',
    detail: '',
    mark: assets.blue,
  },
] as const;

export function StudyCheckinScreen({ onBackToTabs, checkedInToday = false }: StudyCheckinScreenProps) {
  const [themeIndex, setThemeIndex] = useState(0);

  const activeTheme = useMemo(() => checkinThemes[themeIndex] ?? checkinThemes[0], [themeIndex]);

  return (
    <View style={styles.page}>
      <View style={styles.deviceShell}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="返回一级页面"
              onPress={onBackToTabs}
              style={styles.iconButton}
            >
              <Image source={assets.back} style={styles.backIcon} resizeMode="contain" />
            </Pressable>
            <Text style={styles.headerTitle}>学习日历</Text>
          </View>

          <ImageBackground source={assets.background} resizeMode="cover" style={styles.heroCard} imageStyle={styles.heroCardImage}>
            <View style={styles.heroTopRow}>
              <View>
                <Text style={styles.heroDateLabel}>连续签到3天</Text>
                <View style={styles.heroDateRow}>
                  <Text style={styles.heroDateValue}>12</Text>
                  <Text style={styles.heroDateUnit}>th</Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="切换打卡卡片"
                onPress={() => setThemeIndex((value) => (value + 1) % checkinThemes.length)}
                style={styles.shareButton}
              >
                <Image source={assets.share} style={styles.shareIcon} resizeMode="contain" />
              </Pressable>
            </View>

            <View style={styles.heroCopyWrap}>
              <Text style={styles.heroQuote}>{activeTheme.quote}</Text>
              <Text style={styles.heroDetail}>{activeTheme.detail}</Text>
            </View>

            <View style={styles.heroBottomRow}>
              <View style={styles.switchButton}>
                <Image source={assets.frame9} style={styles.switchButtonImage} resizeMode="contain" />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="换一换打卡卡片"
                  onPress={() => setThemeIndex((value) => (value + 1) % checkinThemes.length)}
                  style={styles.switchButtonPressable}
                />
              </View>
            </View>
          </ImageBackground>

          <View style={styles.statsRow}>
            <Image source={assets.streakCard} style={styles.statCardImage} resizeMode="contain" />
            <Image source={assets.totalCard} style={styles.statCardImage} resizeMode="contain" />
          </View>

          <Image source={assets.calendarCard} style={styles.calendarCardImage} resizeMode="contain" />

        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F7F1E0',
    alignItems: 'center',
  },
  deviceShell: {
    flex: 1,
    width: '100%',
    maxWidth: MOBILE_CANVAS_WIDTH,
  },
  scrollContent: {
    paddingTop: 102,
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 14,
  },
  header: {
    position: 'relative',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    width: 24,
    height: 24,
    marginTop: 3,
  },
  shareButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareIcon: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#7A604D',
    fontSize: 18,
    fontWeight: '700',
  },
  heroCard: {
    aspectRatio: 422 / 362,
    borderRadius: 24,
    overflow: 'hidden',
    padding: 16,
    justifyContent: 'space-between',
  },
  heroCardImage: {
    transform: [{ translateY: -115 }],
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroDateLabel: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '500',
  },
  heroDateRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  heroDateValue: {
    marginTop: 2,
    color: '#000000',
    fontSize: 44,
    fontWeight: '300',
    textShadowColor: 'rgba(0,0,0,0.12)',
    textShadowRadius: 8,
    transform: [{ scaleX: 0.85 }],
  },
  heroDateUnit: {
    marginTop: -10,
    color: '#000000',
    fontSize: 22,
    fontWeight: '300',
    transform: [{ translateY: -5 }],
  },
  heroCopyWrap: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },
  heroQuote: {
    color: '#5C5A52',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    transform: [{ translateY: -10 }],
  },
  heroDetail: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  heroChinese: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    textAlign: 'center',
  },
  heroBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  switchButton: {
    width: 109,
    height: 48,
    transform: [{ translateX: 115 }, { translateY: -10 }],
  },
  switchButtonImage: {
    width: '100%',
    height: '100%',
  },
  switchButtonPressable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
  switchButtonText: {
    color: '#6B6258',
    fontSize: 13,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCardImage: {
    flex: 1,
    aspectRatio: 175 / 110,
  },
  calendarCardImage: {
    width: '100%',
    aspectRatio: 724 / 578,
    marginTop: -14,
  },
});
