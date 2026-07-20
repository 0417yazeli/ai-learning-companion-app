import { useRef, useState, useEffect } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from 'react-native';

const MOBILE_CANVAS_WIDTH = 402;
const INITIAL_PAGE_WIDTH = Dimensions.get('window').width > MOBILE_CANVAS_WIDTH ? MOBILE_CANVAS_WIDTH : Dimensions.get('window').width;

export type MoodKey = 'happy' | 'worry' | 'calm' | 'tired';

type MoodPage = {
  key: MoodKey;
  ip: any;
  titleZh: string;
  titleEn: string;
  backgroundColor: string;
  buttonColor: string;
  defaultText: string;
};

const moodPages: readonly MoodPage[] = [
  {
    key: 'happy',
    ip: require('../../../assets/mood-picker/profile1.png'),
    titleZh: '开心',
    titleEn: 'Feeling Happy',
    backgroundColor: '#FFE7CD',
    buttonColor: '#F59622',
    defaultText: '保持这份快乐，让它像涟漪一样传递给更多人吧～',
  },
  {
    key: 'worry',
    ip: require('../../../assets/mood-picker/profile2.png'),
    titleZh: '烦恼',
    titleEn: 'Feeling Annoyance',
    backgroundColor: '#FFC5C6',
    buttonColor: '#E87174',
    defaultText: '烦恼像云朵，看着很大却终会飘散。深呼吸，我们一步步拆解它！',
  },
  {
    key: 'calm',
    ip: require('../../../assets/mood-picker/profile3.png'),
    titleZh: '平静',
    titleEn: 'Feeling Calm',
    backgroundColor: '#EDE2FF',
    buttonColor: '#C479E7',
    defaultText: '没关系的，我在这里陪你慢慢等乌云过去。',
  },
  {
    key: 'tired',
    ip: require('../../../assets/mood-picker/profile4.png'),
    titleZh: '疲惫',
    titleEn: 'Feeling tired',
    backgroundColor: '#D7EDFF',
    buttonColor: '#5687E2',
    defaultText: '辛苦的你像充电中的手机，需要暂停才能满格复活',
  },
];

const confirmModalImage = require('../../../assets/mood-picker/mood-confirm-modal.png');

type MoodPickerScreenProps = {
  onBackToPlan?: (tab?: string) => void;
  onConfirm?: (payload: { moodKey: MoodKey; text: string }) => void;
};

export function MoodPickerScreen({ onBackToPlan, onConfirm }: MoodPickerScreenProps) {
  const [pageWidth, setPageWidth] = useState(INITIAL_PAGE_WIDTH);
  const [pageIndex, setPageIndex] = useState(0);
  const [textByPage, setTextByPage] = useState<readonly string[]>(
    moodPages.map((p) => p.defaultText),
  );

  const scrollRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const liveIndexRef = useRef(0);
  const [isConfirmModalVisible, setIsConfirmModalVisible] = useState(false);
  const [pendingMood, setPendingMood] = useState<{ index: number; key: MoodKey; text: string } | null>(null);

  const updateTextForPage = (index: number, value: string) => {
    setTextByPage((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  // 避免在每次 render 时重新创建 Animated.event
  const handleScroll = useRef(
    Animated.event(
      [{ nativeEvent: { contentOffset: { x: scrollX } } }],
      { useNativeDriver: false }
    )
  ).current;

  // 使用 useEffect 监听 scrollX 的值变化，来同步 pageIndex
  useEffect(() => {
    const listenerId = scrollX.addListener(({ value }) => {
      const newIndex = Math.max(0, Math.min(moodPages.length - 1, Math.round(value / pageWidth)));
      liveIndexRef.current = newIndex;
      // 为了避免过多 render，这里只有当确定按钮或者需要用 pageIndex 渲染的地方需要时才 set
      // 目前不需要 pageIndex 触发全局重新渲染，如果需要的话可以解开：
      // setPageIndex(newIndex);
    });
    return () => {
      scrollX.removeListener(listenerId);
    };
  }, [scrollX, pageWidth]);

  const handleConfirm = (index: number) => {
    const page = moodPages[index];
    setPendingMood({ index, key: page.key, text: textByPage[index] });
    setIsConfirmModalVisible(true);
  };

  const handleFinalConfirm = () => {
    if (pendingMood) {
      onConfirm?.({ moodKey: pendingMood.key, text: pendingMood.text });
    }
    setIsConfirmModalVisible(false);
    setPendingMood(null);
    onBackToPlan?.('plan');
  };

  const handleCancelConfirm = () => {
    setIsConfirmModalVisible(false);
    setPendingMood(null);
  };

  // scrollX 驱动的颜色插值：背景、按钮颜色随滑动实时平滑过渡
  const scrollRange = moodPages.map((_, i) => i * pageWidth);

  const animatedBackgroundColor = scrollX.interpolate({
    inputRange: scrollRange,
    outputRange: moodPages.map((p) => p.backgroundColor),
  });

  return (
    <Animated.View style={[styles.page, { backgroundColor: animatedBackgroundColor }]}>
      <View 
        style={styles.deviceShell}
        onLayout={(e) => {
          setPageWidth(e.nativeEvent.layout.width);
        }}
      >
        {/* 顶部标题 */}
        <View style={styles.titleRow}>
          <Text style={styles.pageTitle}>今日份心情</Text>
        </View>

        {/* 横向 4 页滑动区：每页 IP + 标题 + 文案卡片 */}
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {moodPages.map((page, index) => (
            <View key={page.key} style={[styles.slide, { width: pageWidth }]}>
              <View style={styles.slideContent}>
                {/* IP 头像 */}
                <View style={styles.ipWrap}>
                  <Image source={page.ip} style={styles.ip} resizeMode="contain" />
                </View>

                {/* 心情标题 */}
                <View style={styles.titleBlock}>
                  <Text style={styles.titleZh}>{page.titleZh}</Text>
                  <Text style={styles.titleEn}>{page.titleEn}</Text>
                </View>

                {/* 弹性 spacer：把文案卡推到 ScrollView 底部，靠近确定按钮 */}
                <View style={styles.cardSpacer} />

                {/* 白色文案卡片（可编辑） */}
                <View style={styles.editorCard}>
                  <TextInput
                    style={styles.editorInput}
                    value={textByPage[index]}
                    onChangeText={(value) => updateTextForPage(index, value)}
                    multiline
                    textAlignVertical="top"
                    placeholder={page.defaultText}
                    placeholderTextColor="rgba(94, 70, 56, 0.45)"
                    selectionColor={page.buttonColor}
                  />
                </View>

                {/* 底部确定按钮（每页独立） */}
                <View style={styles.bottomBar}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`确认今日心情 - ${page.titleZh}`}
                    onPress={() => handleConfirm(index)}
                  >
                    <View
                      style={[
                        styles.confirmButton,
                        { backgroundColor: page.buttonColor },
                      ]}
                    >
                      <Text style={styles.confirmButtonText}>确定</Text>
                    </View>
                  </Pressable>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      {isConfirmModalVisible && (
        <View testID="mood-confirm-modal" style={styles.confirmModalBackdrop}>
          <View style={styles.confirmModalCard}>
            <View style={styles.confirmModalImageWrap}>
              <Image
                source={confirmModalImage}
                style={styles.confirmModalImage}
                resizeMode="contain"
              />
              <View style={styles.confirmModalButtonRow}>
                <Pressable
                  testID="mood-confirm-cancel"
                  accessibilityRole="button"
                  accessibilityLabel="取消确认"
                  onPress={handleCancelConfirm}
                  style={styles.confirmModalCancelButton}
                >
                  <Text style={styles.confirmModalCancelText}>取消</Text>
                </Pressable>
                <Pressable
                  testID="mood-confirm-final"
                  accessibilityRole="button"
                  accessibilityLabel="确定提交心情"
                  onPress={handleFinalConfirm}
                  style={styles.confirmModalFinalButton}
                >
                  <Text style={styles.confirmModalFinalText}>确定</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  deviceShell: {
    flex: 1,
    width: '100%',
    maxWidth: MOBILE_CANVAS_WIDTH,
    alignSelf: 'center',
    paddingTop: 47,
    paddingBottom: 24,
  },
  titleRow: {
    alignItems: 'center',
    marginBottom: 8,
  },
  pageTitle: {
    color: '#1F1F1F',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Akshar',
  },
  slide: {
    flex: 1,
    alignItems: 'center',
  },
  slideContent: {
    flex: 1,
    alignItems: 'center',
    width: '100%',
  },
  cardSpacer: {
    flex: 1,
    minHeight: 12,
  },
  ipWrap: {
    width: 216,
    height: 125,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 104, // 64 + 同步下移 40
    transform: [{ rotate: '-10deg' }], // 累计逆时针 10°
  },
  ip: {
    width: 216,
    height: 125,
  },
  titleBlock: {
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  titleZh: {
    color: '#1F1F1F',
    fontSize: 22,
    fontWeight: '400',
    fontFamily: 'Akshar',
    lineHeight: 30,
  },
  titleEn: {
    color: '#1F1F1F',
    fontSize: 22,
    fontWeight: '400',
    fontFamily: 'Akshar',
    letterSpacing: 0,
  },
  editorCard: {
    width: 322,
    height: 100,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 17,
    paddingVertical: 17,
    marginBottom: 40, // 10 + 同步上移 30
    shadowColor: '#8D5D4A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  editorInput: {
    color: '#5C4737',
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Akshar',
    textAlign: 'left',
    textAlignVertical: 'top',
    padding: 0,
  },
  bottomBar: {
    paddingTop: 12,
    alignItems: 'center',
    transform: [{ translateY: -30 }], // 同步上移 30
  },
  confirmButton: {
    width: 322,
    height: 45,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8D5D4A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Akshar',
    letterSpacing: 9, // 0.5em @ fontSize 18
  },
  confirmModalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  confirmModalCard: {
    width: 340,
    alignItems: 'center',
  },
  confirmModalImageWrap: {
    width: 340,
    height: 286,
    position: 'relative',
  },
  confirmModalImage: {
    width: 340,
    height: 286,
  },
  confirmModalButtonRow: {
    position: 'absolute',
    top: 200,  // 70% of 286 = 200.2 ≈ 200（中下部）
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  confirmModalCancelButton: {
    width: 80,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2EBE2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmModalCancelText: {
    color: '#FF8D00',
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Akshar',
  },
  confirmModalFinalButton: {
    width: 160,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F59622',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmModalFinalText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Akshar',
  },
});
