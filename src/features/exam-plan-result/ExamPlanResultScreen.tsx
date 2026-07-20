import { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const MOBILE_CANVAS_WIDTH = 402;
const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MAIN_CARD_MIN_HEIGHT = Math.round(SCREEN_HEIGHT * 0.85);

const assets = {
  mascotHugDog: require('../../../assets/exam-plan/profile2.png'),
  // 顶部装饰图（由 1细节/Group 1858.png 复制到本文件 assets/ 下）
  topDecor: require('./assets/top-decor.png'),
  // 返回按钮图片资源（由 1细节/Frame.png 复制到本文件 assets/ 下）
  headerBack: require('./assets/header-back.png'),
  // 对话气泡整块替换图（由 1细节/Group 1442.png 复制到本文件 assets/ 下）
  bubble: require('./assets/bubble-replacement.png'),
} as const;

type ExamPlanResultScreenProps = {
  onBackToForm?: () => void;
};

export function ExamPlanResultScreen({ onBackToForm }: ExamPlanResultScreenProps) {
  // 2. 标题"考试复习进度规划"：上滑 + 淺入（延时 200ms）
  const titleTranslateY = useRef(new Animated.Value(20)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  // 3. 小艾图标：上滑 + 淺入（延时 400ms），浮动呼吸由 mascotBob 独立承担
  const mascotEnterTranslateY = useRef(new Animated.Value(30)).current;
  const mascotEnterOpacity = useRef(new Animated.Value(0)).current;
  // 4. 对话气泡：从右侧滑入 + 淺入（延时 600ms）
  const bubbleTranslateX = useRef(new Animated.Value(40)).current;
  const bubbleOpacity = useRef(new Animated.Value(0)).current;
  // 5. 主体米白大圆角卡片：缩放淺入（延时 800ms）
  const mainCardScale = useRef(new Animated.Value(0.92)).current;
  const mainCardOpacity = useRef(new Animated.Value(0)).current;
  // 6. 信息概览 2 条 bullet 逐行淺入（基础延时 1000ms，行间错位 200ms）
  const bulletStaggerDelay = 200;
  const bulletAnimDuration = 400;
  const bullet1TranslateY = useRef(new Animated.Value(15)).current;
  const bullet1Opacity = useRef(new Animated.Value(0)).current;
  const bullet2TranslateY = useRef(new Animated.Value(15)).current;
  const bullet2Opacity = useRef(new Animated.Value(0)).current;
  // 7. 小标题"学习阶段规划"：上滑 + 淺入（延时 1400ms）
  const subtitleTranslateY = useRef(new Animated.Value(15)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  // 8. 表格卡：从右侧滑入 + 淺入（延时 1600ms）
  const tableCardTranslateX = useRef(new Animated.Value(60)).current;
  const tableCardOpacity = useRef(new Animated.Value(0)).current;
  // 9. 表头 4 列逐列淺入（基础延时 1800ms，列间错位 100ms，单列 400ms）
  const headerStaggerDelay = 100;
  const headerAnimDuration = 400;
  const headerCol1TranslateY = useRef(new Animated.Value(12)).current;
  const headerCol1Opacity = useRef(new Animated.Value(0)).current;
  const headerCol2TranslateY = useRef(new Animated.Value(12)).current;
  const headerCol2Opacity = useRef(new Animated.Value(0)).current;
  const headerCol3TranslateY = useRef(new Animated.Value(12)).current;
  const headerCol3Opacity = useRef(new Animated.Value(0)).current;
  const headerCol4TranslateY = useRef(new Animated.Value(12)).current;
  const headerCol4Opacity = useRef(new Animated.Value(0)).current;
  // 10. 表格分隔线：宽度从 0 绘制到 100%（延时 2200ms，时长 500ms）
  const dividerWidth = useRef(new Animated.Value(0)).current;
  // 11. 表格内容行：上滑 + 淺入（延时 2400ms，时长 400ms）
  const bodyRowTranslateY = useRef(new Animated.Value(15)).current;
  const bodyRowOpacity = useRef(new Animated.Value(0)).current;
  // 12. Home Indicator：宽度从 0 中心展开到 144px（延时 2600ms，时长 400ms）
  const homeIndicatorWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 2. 标题：延时 200ms 后上滑 + 淺入
    const titleTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(titleTranslateY, {
          toValue: 0,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 200);

    // 3. 小艾图标：延时 400ms 后上滑 + 淺入
    const mascotEnterTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(mascotEnterTranslateY, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(mascotEnterOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 400);

    // 4. 对话气泡：延时 600ms 后从右侧滑入 + 淺入
    const bubbleTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(bubbleTranslateX, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(bubbleOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 600);

    // 5. 主体米白大圆角卡片：延时 800ms 后缩放淺入
    const mainCardTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(mainCardScale, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(mainCardOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 800);

    // 6. 信息概览：2 条 bullet 逐行淺入
    const animateBullet = (tY: Animated.Value, op: Animated.Value) => {
      Animated.parallel([
        Animated.timing(tY, {
          toValue: 0,
          duration: bulletAnimDuration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(op, {
          toValue: 1,
          duration: bulletAnimDuration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    };
    const bullet1Timer = setTimeout(() => animateBullet(bullet1TranslateY, bullet1Opacity), 1000);
    const bullet2Timer = setTimeout(
      () => animateBullet(bullet2TranslateY, bullet2Opacity),
      1000 + bulletStaggerDelay,
    );

    // 7. 小标题"学习阶段规划"：延时 1400ms 后上滑 + 淺入
    const subtitleTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(subtitleTranslateY, {
          toValue: 0,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(subtitleOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 1400);

    // 8. 表格卡：延时 1600ms 后从右侧滑入 + 淺入
    const tableCardTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(tableCardTranslateX, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(tableCardOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 1600);

    // 9. 表头 4 列逐列淺入
    const animateHeaderCol = (tY: Animated.Value, op: Animated.Value) => {
      Animated.parallel([
        Animated.timing(tY, {
          toValue: 0,
          duration: headerAnimDuration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(op, {
          toValue: 1,
          duration: headerAnimDuration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    };
    const headerCol1Timer = setTimeout(() => animateHeaderCol(headerCol1TranslateY, headerCol1Opacity), 1800);
    const headerCol2Timer = setTimeout(
      () => animateHeaderCol(headerCol2TranslateY, headerCol2Opacity),
      1800 + headerStaggerDelay,
    );
    const headerCol3Timer = setTimeout(
      () => animateHeaderCol(headerCol3TranslateY, headerCol3Opacity),
      1800 + headerStaggerDelay * 2,
    );
    const headerCol4Timer = setTimeout(
      () => animateHeaderCol(headerCol4TranslateY, headerCol4Opacity),
      1800 + headerStaggerDelay * 3,
    );

    // 10. 表格分隔线：延时 2200ms 后宽度从 0 绘制到 100%
    const dividerTimer = setTimeout(() => {
      Animated.timing(dividerWidth, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false, // width 动画不支持原生驱动
      }).start();
    }, 2200);

    // 11. 表格内容行：延时 2400ms 后上滑 + 淺入
    const bodyRowTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(bodyRowTranslateY, {
          toValue: 0,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(bodyRowOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 2400);

    // 12. Home Indicator：延时 2600ms 后宽度从 0 中心展开到 144px
    const homeIndicatorTimer = setTimeout(() => {
      Animated.timing(homeIndicatorWidth, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false, // width 动画需要 JS 驱动
      }).start();
    }, 2600);

    return () => {
      clearTimeout(titleTimer);
      clearTimeout(mascotEnterTimer);
      clearTimeout(bubbleTimer);
      clearTimeout(mainCardTimer);
      clearTimeout(bullet1Timer);
      clearTimeout(bullet2Timer);
      clearTimeout(subtitleTimer);
      clearTimeout(tableCardTimer);
      clearTimeout(headerCol1Timer);
      clearTimeout(headerCol2Timer);
      clearTimeout(headerCol3Timer);
      clearTimeout(headerCol4Timer);
      clearTimeout(dividerTimer);
      clearTimeout(bodyRowTimer);
      clearTimeout(homeIndicatorTimer);
    };
  }, [titleOpacity, titleTranslateY, mascotEnterOpacity, mascotEnterTranslateY, bubbleOpacity, bubbleTranslateX, mainCardOpacity, mainCardScale, bullet1Opacity, bullet1TranslateY, bullet2Opacity, bullet2TranslateY, subtitleOpacity, subtitleTranslateY, tableCardOpacity, tableCardTranslateX, headerCol1Opacity, headerCol1TranslateY, headerCol2Opacity, headerCol2TranslateY, headerCol3Opacity, headerCol3TranslateY, headerCol4Opacity, headerCol4TranslateY, dividerWidth, bodyRowOpacity, bodyRowTranslateY, homeIndicatorWidth]);

  return (
    <View style={styles.page}>
      <View style={styles.deviceShell}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* 顶部区域：浅天蓝色背景 + Group 1858 装饰图 */}
          <View style={styles.topSection}>
            <Image source={assets.topDecor} style={styles.topDecorImage} resizeMode="contain" />

            {/* Header: 棕色返回箭头 */}
            <View style={styles.headerRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="返回"
                onPress={onBackToForm}
                style={styles.backButton}
              >
                <Image
                  source={assets.headerBack}
                  style={styles.backIconImage}
                  resizeMode="contain"
                />
              </Pressable>
            </View>

            {/* 居中标题（上滑淺入） */}
            <Animated.Text
              style={[
                styles.title,
                { transform: [{ translateY: titleTranslateY }], opacity: titleOpacity },
              ]}
            >
              考试复习进度规划
            </Animated.Text>

            {/* 小艾图标 + 对话气泡 */}
            <View style={styles.mascotBubbleRow}>
              {/* 小艾图标：外层承载入场动画（translateY + opacity），内层承载浮动呼吸 */}
              <Animated.View
                style={[
                  styles.mascotWrap,
                  {
                    transform: [{ translateY: mascotEnterTranslateY }],
                    opacity: mascotEnterOpacity,
                  },
                ]}
              >
                <Image source={assets.mascotHugDog} style={styles.mascot} resizeMode="contain" />
              </Animated.View>
              {/* 对话气泡：从右侧滑入 + 淺入，包裹替换图一起动画 */}
              <Animated.View
                style={[
                  styles.bubbleWrap,
                  {
                    transform: [{ translateX: bubbleTranslateX }],
                    opacity: bubbleOpacity,
                  },
                ]}
              >
                <Image source={assets.bubble} style={styles.bubbleImage} resizeMode="contain" />
              </Animated.View>
            </View>
          </View>

          {/* 主体区域：米白色大圆角卡片（≥75% 屏幕高度）（缩放淺入） */}
          <Animated.View
            style={[
              styles.mainCard,
              { transform: [{ scale: mainCardScale }], opacity: mainCardOpacity },
            ]}
          >
            <LinearGradient
              colors={['#F1E2FF', '#DCECF9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.placeholderPanel}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.placeholderContent}
              >
                {/* 信息概览：两条带棕色圆点的信息 */}
                <View style={styles.bulletList}>
                  <Animated.View
                    style={[
                      styles.bulletItem,
                      {
                        transform: [{ translateY: bullet1TranslateY }],
                        opacity: bullet1Opacity,
                      },
                    ]}
                  >
                    <View style={styles.bulletDot} />
                    <Text style={styles.bulletText}>剩余时间: 1 天</Text>
                  </Animated.View>
                  <Animated.View
                    style={[
                      styles.bulletItem,
                      {
                        transform: [{ translateY: bullet2TranslateY }],
                        opacity: bullet2Opacity,
                      },
                    ]}
                  >
                    <View style={styles.bulletDot} />
                    <Text style={styles.bulletText}>考试科目：计算机组成原理</Text>
                  </Animated.View>
                </View>

                {/* 小标题（上滑淺入） */}
                <Animated.Text
                  style={[
                    styles.subtitle,
                    { transform: [{ translateY: subtitleTranslateY }], opacity: subtitleOpacity },
                  ]}
                >
                  学习阶段规划
                </Animated.Text>

                {/* 表格卡片（白色超大圆角）（右侧滑入 + 淺入） */}
                <Animated.View
                  style={[
                    styles.tableCard,
                    { transform: [{ translateX: tableCardTranslateX }], opacity: tableCardOpacity },
                  ]}
                >
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tableScrollContent}
                    style={styles.tableScrollView}
                  >
                    <View>
                      {/* 表头 */}
                      <View style={styles.tableHeaderRow}>
                        <Animated.View
                          style={[
                            styles.tableHeaderCell,
                            { width: 100 },
                            {
                              transform: [{ translateY: headerCol1TranslateY }],
                              opacity: headerCol1Opacity,
                            },
                          ]}
                        >
                          <Text style={styles.tableHeaderText}>阶段</Text>
                        </Animated.View>
                        <Animated.View
                          style={[
                            styles.tableHeaderCell,
                            { width: 170 },
                            {
                              transform: [{ translateY: headerCol2TranslateY }],
                              opacity: headerCol2Opacity,
                            },
                          ]}
                        >
                          <Text style={styles.tableHeaderText}>时间周期</Text>
                        </Animated.View>
                        <Animated.View
                          style={[
                            styles.tableHeaderCell,
                            { width: 180 },
                            {
                              transform: [{ translateY: headerCol3TranslateY }],
                              opacity: headerCol3Opacity,
                            },
                          ]}
                        >
                          <Text style={styles.tableHeaderText}>核心任务</Text>
                        </Animated.View>
                        <Animated.View
                          style={[
                            styles.tableHeaderCell,
                            { width: 250 },
                            {
                              transform: [{ translateY: headerCol4TranslateY }],
                              opacity: headerCol4Opacity,
                            },
                          ]}
                        >
                          <Text style={styles.tableHeaderText}>具体执行建议</Text>
                        </Animated.View>
                      </View>
                      <Animated.View
                        style={[
                          styles.tableDividerAnimated,
                          {
                            width: dividerWidth.interpolate({
                              inputRange: [0, 1],
                              outputRange: ['0%', '100%'],
                            }),
                          },
                        ]}
                      />

                      {/* 内容行（上滑淺入） */}
                      <Animated.View
                        style={[
                          styles.tableBodyRow,
                          {
                            transform: [{ translateY: bodyRowTranslateY }],
                            opacity: bodyRowOpacity,
                          },
                        ]}
                      >
                        <View style={[styles.tableCell, { width: 100 }]}>
                          <Text style={styles.tableCellText}>紧急突击与重点突破</Text>
                        </View>
                        <View style={[styles.tableCell, { width: 170 }]}>
                          <Text style={styles.tableCellText}>2025-10-10 至 2025-10-11（考前）</Text>
                        </View>
                        <View style={[styles.tableCell, { width: 180 }]}>
                          <Text style={styles.tableCellText}>掌握核心概念，完成高频考点速记与真题模拟</Text>
                        </View>
                        <View style={[styles.tableCell, { width: 250 }]}>
                          <Text style={styles.tableCellText}>
                            优先复习数据表示与运算、存储系统、CPU 结构、指令周期等高频核心知识点。使用图表、思维导图等视觉化工具快速记忆关键流程。观看 10-15 分钟短视频讲解难点，强化视觉记忆。进行一套限时模拟测试，立即订正并分析错误原因。睡前回顾记忆卡片，巩固记忆。
                          </Text>
                        </View>
                      </Animated.View>
                    </View>
                  </ScrollView>

                  {/* 纤细横向滚动条 */}
                  <View style={styles.scrollBarTrack}>
                    <View style={styles.scrollBarThumb} />
                  </View>
                </Animated.View>
              </ScrollView>
            </LinearGradient>
            <Animated.View
              style={[
                styles.homeIndicator,
                {
                  width: homeIndicatorWidth.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 144],
                  }),
                },
              ]}
            />
          </Animated.View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#DCECF9',
  },
  deviceShell: {
    flex: 1,
    width: '100%',
    maxWidth: MOBILE_CANVAS_WIDTH,
    alignSelf: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 0,
  },

  // 顶部区域
  topSection: {
    backgroundColor: '#DCECF9',
    paddingTop: 47,
    paddingBottom: 24,
    paddingHorizontal: 20,
    position: 'relative',
  },
  // 顶部装饰图（Group 1858.png）
  topDecorImage: {
    position: 'absolute',
    top: 8,
    right: 0,
    width: 460,
    height: 260,
  },
  headerRow: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 22,
    color: '#8D5D4A',
    fontWeight: '600',
  },
  // 返回按钮图片（Frame.png）：24×24
  backIconImage: {
    width: 24,
    height: 24,
  },
  title: {
    color: '#000000',
    fontSize: 16,
    fontFamily: 'Akshar',
    fontWeight: '400',
    textAlign: 'center',
    // 原 4 - 上移 30 - 再 7
    marginTop: -33,
    marginBottom: 20,
  },
  mascotBubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  mascotWrap: {
    width: 100,
    height: 100,
    // 小艾 IP 单独下移 35px（不影响对话气泡）
    marginTop: 35,
    // 让小艾底部与 mainCard 顶部相接，无间隙
    marginBottom: -24,
  },
  mascot: {
    width: 100,
    height: 100,
  },
  bubbleWrap: {
    flex: 1,
    marginLeft: 8,
    // 整体往左 30px + 再 60px
    marginRight: 90,
    marginBottom: 8,
    position: 'relative',
  },
  bubble: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    shadowColor: '#8D5D4A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 2,
  },
  // 对话气泡整块替换图（Group 1442.png）：原 231×45，放大 30% → 300×59
  bubbleImage: {
    width: 300,
    height: 59,
  },
  bubbleTail: {
    position: 'absolute',
    left: -4,
    bottom: 14,
    width: 10,
    height: 10,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '45deg' }],
  },
  bubbleText: {
    color: '#000000',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '400',
  },

  // 主体区域：米白色大圆角卡片（≥75% 屏幕高度）
  mainCard: {
    flex: 1,
    minHeight: MAIN_CARD_MIN_HEIGHT,
    backgroundColor: '#FFF8F3',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
    gap: 8,
  },
  // 内容占位面板：淡紫 → 淡蓝 超大圆角（与外卡片保持 16px 均匀内边距）
  placeholderPanel: {
    flex: 1,
    width: '100%',
    borderRadius: 40,
  },
  placeholderContent: {
    padding: 16,
    gap: 10,
  },

  // 信息概览：棕色圆点列表
  bulletList: {
    gap: 8,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8D5D4A',
  },
  bulletText: {
    color: '#000000',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '400',
    flexShrink: 1,
  },

  // 小标题
  subtitle: {
    color: '#000000',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '700',
    marginTop: 2,
  },

  // 表格卡片（白色超大圆角）
  tableCard: {
    flex: 1,
    minHeight: 550,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 12,
  },
  tableScrollView: {
    flex: 1,
  },
  tableScrollContent: {
    paddingHorizontal: 2,
    flexGrow: 1,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 4,
  },
  tableHeaderCell: {
    paddingVertical: 4,
  },
  tableHeaderText: {
    color: '#A8D0E6',
    fontSize: 12,
    fontFamily: 'Akshar',
    fontWeight: '600',
  },
  tableDivider: {
    height: 1,
    backgroundColor: '#A8D0E6',
    marginTop: 4,
    marginBottom: 8,
  },
  // Animated.View 专用的覆盖样式：通过 interpolate 把 dividerWidth(0~1) 映射为 0% → 100%
  tableDividerAnimated: {
    height: 1,
    backgroundColor: '#A8D0E6',
    marginTop: 4,
    marginBottom: 8,
  },
  tableBodyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tableCell: {
    paddingVertical: 2,
  },
  tableCellText: {
    color: '#000000',
    fontSize: 12,
    fontFamily: 'Akshar',
    fontWeight: '400',
    lineHeight: 18,
  },

  // 纤细横向滚动条
  scrollBarTrack: {
    height: 2,
    backgroundColor: '#E8F0F5',
    marginTop: 10,
    borderRadius: 1,
    width: '100%',
    overflow: 'hidden',
  },
  scrollBarThumb: {
    height: 2,
    width: '40%',
    backgroundColor: '#A8D0E6',
    borderRadius: 1,
  },

  // Home Indicator（极窄底边距）
  homeIndicator: {
    width: 144,
    height: 5,
    borderRadius: 55,
    backgroundColor: '#020000',
    alignSelf: 'center',
  },
});
