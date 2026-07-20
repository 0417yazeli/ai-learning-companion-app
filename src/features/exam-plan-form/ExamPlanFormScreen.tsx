import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const MOBILE_CANVAS_WIDTH = 402;

// 返回按钮图片资源（由 1细节/Frame.png 复制到本文件 assets/ 下）
const headerBackIcon = require('./assets/header-back.png');
// 右侧装饰图标（由 1细节/1.png 复制到本文件 assets/ 下）
const headerRightIcon = require('./assets/header-right-icon.png');
// 跳转行箭头图标（由 1细节/2.png 复制到本文件 assets/ 下）
const actionRowArrowIcon = require('./assets/action-row-arrow.png');

// 动画时长统一为 800ms
const HERO_ANIM_DURATION = 800;

export type ExamPlanFormValues = {
  examDate: Date;
  examSubject: string;
  targetScore: string;
};

type ExamPlanFormScreenProps = {
  values: ExamPlanFormValues;
  onChange: (values: ExamPlanFormValues) => void;
  onBackToTabs?: () => void;
  onOpenExamPlanResult?: () => void;
  // 从 Result 页返回时设为 true，跳过所有入场动画
  disableEnterAnimation?: boolean;
};

const assets = {
  mascotHugDog: require('../../../assets/exam-plan/profile2.png'),
  mascot5: require('../../../assets/exam-plan/profile1.png'),
  actionRowsBg: require('../../../assets/exam-plan/action-rows-bg.png'),
} as const;

type ActionRow = {
  key: string;
  title: string;
  subtitle: string;
  isActive: boolean;
};

const actionRows: readonly ActionRow[] = [
  { key: 'review', title: '查看生成的考试复习进度规划', subtitle: '根据用户性格生成专属建议', isActive: false },
  { key: 'keypoints', title: '查看分析考试重点难点', subtitle: '制定专属于你的答题策略', isActive: false },
  { key: 'mindmap', title: '查看思维导图知识框架', subtitle: '辅助记忆和理解', isActive: false },
] as const;

const formatChineseDate = (date: Date) => `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;

// 工具：判断同一天
const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// 工具：生成指定年月的日历网格（6 行 x 7 列，缺位用 null 占位）
type CalendarCell = { date: Date | null; inCurrentMonth: boolean };
const buildMonthGrid = (year: number, month: number): CalendarCell[] => {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay(); // 0 (Sun) - 6 (Sat)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: CalendarCell[] = [];
  // 前置占位
  for (let i = 0; i < startWeekday; i++) {
    cells.push({ date: null, inCurrentMonth: false });
  }
  // 当月日期
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), inCurrentMonth: true });
  }
  // 补齐到 6 行 = 42 格
  while (cells.length < 42) {
    cells.push({ date: null, inCurrentMonth: false });
  }
  return cells;
};

const WEEK_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

// 底部上拉日历面板（自实现）
type ExamDateSheetProps = {
  visible: boolean;
  value: Date;
  onClose: () => void;
  onConfirm: (date: Date) => void;
};

function ExamDateSheet({ visible, value, onClose, onConfirm }: ExamDateSheetProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 当前查看的月份
  const [viewYear, setViewYear] = useState(value.getFullYear());
  const [viewMonth, setViewMonth] = useState(value.getMonth());
  // 临时选中的日期（不立即回传，等"确定"）
  const [pending, setPending] = useState<Date>(value);

  // 弹层动画：scale + opacity（居中模态，缩放感更聚焦）
  const sheetScale = useRef(new Animated.Value(0.85)).current;
  const sheetOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // 每次打开时同步当前值
      setViewYear(value.getFullYear());
      setViewMonth(value.getMonth());
      setPending(value);
      // 缩放淡入入场
      Animated.parallel([
        Animated.timing(sheetScale, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(sheetOpacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // 缩放淡出退场
      Animated.parallel([
        Animated.timing(sheetScale, {
          toValue: 0.85,
          duration: 200,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(sheetOpacity, {
          toValue: 0,
          duration: 200,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, sheetOpacity, sheetScale, value]);

  if (!visible) return null;

  const grid = buildMonthGrid(viewYear, viewMonth);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };
  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // 任意日期均可选择（不再限制 today ~ today+1y 区间）
  const isSelectable = (_date: Date) => true;

  return (
    <View style={sheetStyles.overlay} pointerEvents="auto">
      {/* 居中模态：遮罩不可点击关闭，必须通过"取消/确定"按钮退出 */}
      <View style={sheetStyles.backdrop} />
      <Animated.View
        style={[
          sheetStyles.sheet,
          { transform: [{ scale: sheetScale }], opacity: sheetOpacity },
        ]}
      >
        {/* 标题 + 切换月份 */}
        <View style={sheetStyles.header}>
          <Pressable
            accessibilityLabel="上个月"
            onPress={goPrevMonth}
            style={sheetStyles.navButton}
            hitSlop={8}
          >
            <Text style={sheetStyles.navText}>{'‹'}</Text>
          </Pressable>
          <Text style={sheetStyles.title}>{`${viewYear} 年 ${viewMonth + 1} 月`}</Text>
          <Pressable
            accessibilityLabel="下个月"
            onPress={goNextMonth}
            style={sheetStyles.navButton}
            hitSlop={8}
          >
            <Text style={sheetStyles.navText}>{'›'}</Text>
          </Pressable>
        </View>

        {/* 星期表头 */}
        <View style={sheetStyles.weekRow}>
          {WEEK_LABELS.map((w) => (
            <View key={w} style={sheetStyles.weekCell}>
              <Text style={sheetStyles.weekText}>{w}</Text>
            </View>
          ))}
        </View>

        {/* 日期网格 6x7 */}
        <View style={sheetStyles.grid}>
          {grid.map((cell, idx) => {
            if (!cell.date) {
              return <View key={idx} style={sheetStyles.dayCellEmpty} />;
            }
            const selectable = isSelectable(cell.date);
            const selected = isSameDay(cell.date, pending);
            const isToday = isSameDay(cell.date, today);
            return (
              <Pressable
                key={idx}
                accessibilityRole="button"
                accessibilityLabel={`${cell.date.getFullYear()}年${cell.date.getMonth() + 1}月${cell.date.getDate()}日`}
                disabled={!selectable}
                onPress={() => selectable && setPending(cell.date as Date)}
                style={[
                  sheetStyles.dayCell,
                  selected && sheetStyles.dayCellSelected,
                  !selectable && sheetStyles.dayCellDisabled,
                ]}
                hitSlop={4}
              >
                <Text
                  style={[
                    sheetStyles.dayText,
                    selected && sheetStyles.dayTextSelected,
                    !selectable && sheetStyles.dayTextDisabled,
                  ]}
                >
                  {cell.date.getDate()}
                </Text>
                {isToday && !selected ? <View style={sheetStyles.todayDot} /> : null}
              </Pressable>
            );
          })}
        </View>

        {/* 操作按钮 */}
        <View style={sheetStyles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={[sheetStyles.actionButton, sheetStyles.actionCancel]}
          >
            <Text style={sheetStyles.actionCancelText}>取消</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => onConfirm(pending)}
            style={[sheetStyles.actionButton, sheetStyles.actionConfirm]}
          >
            <Text style={sheetStyles.actionConfirmText}>确定</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

export function ExamPlanFormScreen({ values, onChange, onBackToTabs, onOpenExamPlanResult, disableEnterAnimation }: ExamPlanFormScreenProps) {
  const { examDate, examSubject } = values;

  const setExamSubject = (subject: string) => onChange({ ...values, examSubject: subject });
  const setExamDate = (date: Date) => onChange({ ...values, examDate: date });

  // 日历弹窗显隐状态
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // Hero 卡入场动画：上滑 + 淡入（800ms）
  const heroTranslateY = useRef(new Animated.Value(40)).current;
  const heroOpacity = useRef(new Animated.Value(0)).current;
  // 小艾抱小狗：呼吸缩放
  const mascotScale = useRef(new Animated.Value(1)).current;
  // 标题/副标题：逐字渐显控制
  const [textVisibleCount, setTextVisibleCount] = useState(0);
  // 黄色提示卡：上滑 + 淡入（延时 200ms）
  const hintTranslateY = useRef(new Animated.Value(40)).current;
  const hintOpacity = useRef(new Animated.Value(0)).current;
  // 白色表单卡：上滑 + 淡入（延时 400ms）
  const formTranslateY = useRef(new Animated.Value(40)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;
  // 5. 提示文字：逐字渐显
  const [helperVisibleCount, setHelperVisibleCount] = useState(0);
  // 6. 跳转列表：3 行逐行淺入（每行 200ms 错位，单行 400ms 时长）
  const helperText = '小汪正在定制专属于你的考试规划......';
  const helperFullDuration = 800;
  const rowStaggerDelay = 200;
  const rowAnimDuration = 400;
  // 级联间隔：所有动画元素按从上到下每 200ms 错位入场
  // 顺序：Hero(0) → 提示卡(200) → 表单卡(400) → 提示文字(600) → 跳转列表(800)
  const CASCADE_STEP = 200;
  const helperStartDelay = CASCADE_STEP * 3; // 600ms
  const actionListBaseDelay = CASCADE_STEP * 4; // 800ms
  const row1TranslateY = useRef(new Animated.Value(20)).current;
  const row1Opacity = useRef(new Animated.Value(0)).current;
  const row2TranslateY = useRef(new Animated.Value(20)).current;
  const row2Opacity = useRef(new Animated.Value(0)).current;
  const row3TranslateY = useRef(new Animated.Value(20)).current;
  const row3Opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 跳过入场动画（从 Result 返回时）：直接将所有动画值跳到终态
    if (disableEnterAnimation) {
      heroTranslateY.setValue(0);
      heroOpacity.setValue(1);
      mascotScale.setValue(1);
      hintTranslateY.setValue(0);
      hintOpacity.setValue(1);
      formTranslateY.setValue(0);
      formOpacity.setValue(1);
      setTextVisibleCount('考试规划根据考试时间\n安排学习计划和任务'.length);
      setHelperVisibleCount(helperText.length);
      row1TranslateY.setValue(0);
      row1Opacity.setValue(1);
      row2TranslateY.setValue(0);
      row2Opacity.setValue(1);
      row3TranslateY.setValue(0);
      row3Opacity.setValue(1);
      return;
    }

    // 1. Hero 卡整体上滑 + 淡入
    Animated.parallel([
      Animated.timing(heroTranslateY, {
        toValue: 0,
        duration: HERO_ANIM_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroOpacity, {
        toValue: 1,
        duration: HERO_ANIM_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // 2. 小艾抱小狗呼吸缩放（800ms 入场后无限循环）
    Animated.loop(
      Animated.sequence([
        Animated.timing(mascotScale, {
          toValue: 1.08,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(mascotScale, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // 3. 标题/副标题逐字渐显（800ms 内完成）
    const fullText = '考试规划根据考试时间\n安排学习计划和任务';
    const startTime = Date.now();
    const totalDuration = HERO_ANIM_DURATION;
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);
      const count = Math.ceil(progress * fullText.length);
      setTextVisibleCount(count);
      if (progress >= 1) {
        clearInterval(interval);
        setTextVisibleCount(fullText.length);
      }
    }, 40);

    // 4. 黄色提示卡：延时 200ms 后上滑 + 淡入
    const hintTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(hintTranslateY, {
          toValue: 0,
          duration: HERO_ANIM_DURATION,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(hintOpacity, {
          toValue: 1,
          duration: HERO_ANIM_DURATION,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 200);

    // 5. 白色表单卡：延时 400ms 后上滑 + 淡入
    const formTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(formTranslateY, {
          toValue: 0,
          duration: HERO_ANIM_DURATION,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(formOpacity, {
          toValue: 1,
          duration: HERO_ANIM_DURATION,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, 400);

    // 5. 提示文字：逐字渐显（800ms，延时 600ms，紧接表单卡之后）
    const helperTimer = setTimeout(() => {
      const helperStart = Date.now();
      const helperInterval = setInterval(() => {
        const elapsed = Date.now() - helperStart;
        const progress = Math.min(elapsed / helperFullDuration, 1);
        const count = Math.ceil(progress * helperText.length);
        setHelperVisibleCount(count);
        if (progress >= 1) {
          clearInterval(helperInterval);
          setHelperVisibleCount(helperText.length);
        }
      }, 40);
    }, helperStartDelay);

    // 6. 跳转列表：3 行逐行淺入（基准延时 800ms，紧接提示文字之后）
    const animateRow = (tY: Animated.Value, op: Animated.Value) => {
      Animated.parallel([
        Animated.timing(tY, {
          toValue: 0,
          duration: rowAnimDuration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(op, {
          toValue: 1,
          duration: rowAnimDuration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    };
    const row1Timer = setTimeout(() => animateRow(row1TranslateY, row1Opacity), actionListBaseDelay);
    const row2Timer = setTimeout(() => animateRow(row2TranslateY, row2Opacity), actionListBaseDelay + rowStaggerDelay);
    const row3Timer = setTimeout(() => animateRow(row3TranslateY, row3Opacity), actionListBaseDelay + rowStaggerDelay * 2);

    return () => {
      clearInterval(interval);
      clearTimeout(hintTimer);
      clearTimeout(formTimer);
      clearTimeout(helperTimer);
      clearTimeout(row1Timer);
      clearTimeout(row2Timer);
      clearTimeout(row3Timer);
    };
  }, [heroOpacity, heroTranslateY, mascotScale, hintOpacity, hintTranslateY, formOpacity, formTranslateY]);

  // 用于逐字渐显的辅助函数：只渲染前 N 个字符
  const renderProgressiveText = (fullText: string) => {
    const visible = fullText.slice(0, textVisibleCount);
    return (
      <Text>
        {visible}
      </Text>
    );
  };

  return (
    <View style={styles.page}>
      <View style={styles.deviceShell}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header: 返回按钮 + 右侧装饰图标 */}
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="返回"
              onPress={onBackToTabs}
              style={styles.backButton}
            >
              <Image
                source={headerBackIcon}
                style={styles.backIconImage}
                resizeMode="contain"
              />
            </Pressable>
            {/* 右侧装饰图标（1.png）：与返回按钮同一高度（header 高度 90，行内居中） */}
            <Image
              source={headerRightIcon}
              style={styles.headerRightIcon}
              resizeMode="contain"
            />
          </View>

          {/* 主渐变卡：标题 + 副标题 + 小艾抱小狗（带入场动画） */}
          <Animated.View
            style={[
              styles.heroCard,
              {
                transform: [{ translateY: heroTranslateY }],
                opacity: heroOpacity,
              },
            ]}
          >
            <LinearGradient
              colors={['#FFE2BD', '#E5F5FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.heroGradient}
            >
              {/* 两个装饰小球：跟随 Hero 卡做整体入场动画（位于渐变层内部右上角） */}
              <View style={[styles.heroCircle, styles.heroCircleRed]} />
              <View style={[styles.heroCircle, styles.heroCircleOrange]} />
              {/* 标题：考试规划（逐字渐显） */}
              <Text style={styles.heroTitle}>
                {renderProgressiveText('考试规划')}
              </Text>
              <View style={styles.heroBottomRow}>
                {/* 小艾抱小狗：呼吸缩放动画 */}
                <Animated.View style={{ transform: [{ scale: mascotScale }] }}>
                  <Image
                    source={assets.mascotHugDog}
                    style={styles.heroMascotHug}
                    resizeMode="cover"
                  />
                </Animated.View>
                {/* 副标题：逐字渐显 */}
                <Text style={styles.heroSubtitle}>
                  {renderProgressiveText('根据考试时间\n安排学习计划和任务')}
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* 小艾 5 装饰图 */}
          <Image
            source={assets.mascot5}
            style={styles.mascot5Decor}
            resizeMode="contain"
          />

          {/* 黄色提示卡（带延时入场动画） */}
          <Animated.View
            style={[
              styles.hintCard,
              {
                transform: [{ translateY: hintTranslateY }],
                opacity: hintOpacity,
              },
            ]}
          >
            <Text style={styles.hintText}>快来设置你的考试时间和科目吧~</Text>
          </Animated.View>

          {/* 白色表单卡：2 个输入框（考试时间 + 考试科目）（带延时入场动画） */}
          <Animated.View
            style={[
              styles.formCard,
              {
                transform: [{ translateY: formTranslateY }],
                opacity: formOpacity,
              },
            ]}
          >
            <Text style={styles.formTitle}>请输入你的学习考试时间和考试科目</Text>
            {/* 考试时间：标签外置在输入框左侧，水平对齐 */}
            <View style={styles.inputRow}>
              <Text style={styles.inputLabelOuter}>考试时间：</Text>
              <View style={[styles.inputCard, styles.inputCardFlex]}>
                <Pressable
                  testID="exam-plan-date-trigger"
                  accessibilityRole="button"
                  accessibilityLabel="选择考试时间"
                  onPress={() => setIsCalendarOpen(true)}
                  style={styles.inputValuePressable}
                  hitSlop={6}
                >
                  <Text style={styles.inputValueText}>
                    {formatChineseDate(examDate)}
                  </Text>
                </Pressable>
              </View>
            </View>
            {/* 考试科目：标签外置在输入框左侧，水平对齐 */}
            <View style={styles.inputRow}>
              <Text style={styles.inputLabelOuter}>考试科目：</Text>
              <View style={[styles.inputCard, styles.inputCardFlex]}>
                <TextInput
                  testID="exam-plan-subject-input"
                  style={styles.inputValue}
                  value={examSubject}
                  onChangeText={setExamSubject}
                  placeholder="请输入考试科目"
                  placeholderTextColor="#909090"
                  underlineColorAndroid="transparent"
                />
              </View>
            </View>
          </Animated.View>

          {/* 提示文字（逐字渐显） */}
          <Text style={styles.helperText}>
            {helperText.slice(0, helperVisibleCount)}
          </Text>

          {/* 3 个跳转行：仅 1 个可点（3 行逐行淺入） */}
          <ImageBackground
            source={assets.actionRowsBg}
            style={styles.actionRowsCard}
            imageStyle={styles.actionRowsCardImage}
            resizeMode="stretch"
          >
            {actionRows.map((row, index) => {
              // 根据行号选择对应的 Animated.Value
              const rowTranslateY =
                index === 0 ? row1TranslateY : index === 1 ? row2TranslateY : row3TranslateY;
              const rowOpacity =
                index === 0 ? row1Opacity : index === 1 ? row2Opacity : row3Opacity;
              return (
                <Animated.View
                  key={row.key}
                  // 仅第 1 行加负 margin，把全部跳转行 + 分隔线整体上移 60px
                  style={[
                    index === 0 ? styles.actionRowsOffsetUp : null,
                    {
                      transform: [{ translateY: rowTranslateY }],
                      opacity: rowOpacity,
                    },
                  ]}
                >
                  <View style={styles.actionRow}>
                    <View style={styles.actionRowContent}>
                      <Text style={styles.actionRowTitle}>{row.title}</Text>
                      <Text style={styles.actionRowSubtitle}>{row.subtitle}</Text>
                    </View>
                    {row.key === 'review' ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${row.title}入口`}
                        onPress={onOpenExamPlanResult}
                        hitSlop={8}
                        style={styles.actionRowArrowButton}
                      >
                        <Image
                          source={actionRowArrowIcon}
                          style={styles.actionRowArrowImage}
                          resizeMode="contain"
                        />
                      </Pressable>
                    ) : (
                      <Image
                        source={actionRowArrowIcon}
                        style={styles.actionRowArrowImage}
                        resizeMode="contain"
                      />
                    )}
                  </View>
                  {index < actionRows.length - 1 ? <View style={styles.divider} /> : null}
                </Animated.View>
              );
            })}
          </ImageBackground>

          {/* Home Indicator */}
          <View style={styles.homeIndicator} />
        </ScrollView>
      </View>

      {/* 底部上拉日历面板 */}
      <ExamDateSheet
        visible={isCalendarOpen}
        value={examDate}
        onClose={() => setIsCalendarOpen(false)}
        onConfirm={(date) => {
          setExamDate(date);
          setIsCalendarOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#FFF8F3',
    overflow: 'hidden',
  },
  deviceShell: {
    flex: 1,
    width: '100%',
    maxWidth: MOBILE_CANVAS_WIDTH,
    alignSelf: 'center',
  },
  scrollContent: {
    paddingTop: 8,
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 20,
  },

  // Header
  header: {
    height: 90,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    paddingTop: 47,
  },
  backButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    // 相对 header 左内边距 13 再往左 11px（-5 - 6 累计）
    marginLeft: -11,
  },
  backIcon: {
    fontSize: 22,
    color: '#000000',
    fontWeight: '500',
  },
  backIconImage: {
    width: 24,
    height: 24,
  },
  // 右侧装饰图标（1.png）：与返回按钮同高（header 行高 90，alignItems center 自动垂直居中）
  headerRightIcon: {
    width: 32,
    height: 32,
  },
  // 主渐变卡
  heroCard: {
    width: 310,
    alignSelf: 'center',
    // 整体往左偏移 14px（-10 - 4，保留 alignSelf: 'center' 通过负 marginLeft 抵消中线）
    marginLeft: -14,
    marginRight: 14,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#8D5D4A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  heroGradient: {
    minHeight: 175,
    padding: 20,
    // 使内部子节点（两个装饰小球）可以相对该容器做绝对定位
    position: 'relative',
  },
  // 装饰小球：跟随 Hero 卡做入场动画（位于 heroGradient 内部）
  heroCircle: {
    width: 24,
    height: 24,
    borderRadius: 999,
    position: 'absolute',
  },
  heroCircleRed: {
    backgroundColor: '#BE3A3A',
    // 相对 heroGradient 内部右上角定位：左 20 + 下 10 调整
    right: 34,
    top: 18,
  },
  heroCircleOrange: {
    backgroundColor: '#FDAC54', // 改为不透明，避免与红球叠加出现混合色
    right: 26,
    top: 24,
  },
  heroTitle: {
    color: '#000000',
    fontSize: 18,
    fontFamily: 'Akshar',
    fontWeight: '400',
  },
  heroBottomRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 60,
  },
  heroMascotHug: {
    width: 40,
    height: 40,
    borderRadius: 999,
  },
  heroSubtitle: {
    color: '#000000',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '400',
    textAlign: 'left',
    flex: 1,
    // 原 12 + 往右 40 + 再 30 + 再 7
    marginLeft: 89,
  },

  // 小艾装饰
  mascot5Decor: {
    position: 'absolute',
    top: 303,
    left: 0,
    width: 77,
    height: 77,
  },

  // 黄色提示卡
  hintCard: {
    width: 245,
    // 改为贴右对齐（与 Hero 卡右边距 60px 一致）
    alignSelf: 'flex-end',
    marginRight: 60,
    backgroundColor: '#FCF1E4',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 24,
    borderBottomLeftRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 20,
    shadowColor: '#8D5D4A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 2,
    zIndex: 2,
  },
  hintText: {
    fontSize: 14,
    color: '#000000',
    fontFamily: 'Akshar',
    fontWeight: '400',
  },

  // 白色表单卡
  formCard: {
    width: 266,
    // 右移让右边线与右上角 1.png 图标中心对齐
    // 1.png 中心 X = 402 - 13 - 16 = 373
    // 表单卡右边线需 = 373 → marginRight = 402 - 373 = 29
    alignSelf: 'flex-end',
    marginRight: 29,
    backgroundColor: '#FFFFFF',
    // 右上角改为直角（90°），其余三角保持 12px 圆角
    borderTopLeftRadius: 12,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    padding: 16,
    gap: 12,
    shadowColor: '#8D5D4A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 2,
  },
  formTitle: {
    color: '#000000',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '400',
    marginBottom: 4,
  },
  // 考试时间/科目输入行（水平：标签外置在左 + 输入框在右）
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputLabelOuter: {
    color: '#909090',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '400',
    flexShrink: 0,
  },
  // 让 inputCard 在 inputRow 中可拉伸
  inputCardFlex: {
    flex: 1,
  },
  inputCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DADADA',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 2,
  },
  inputLabel: {
    color: '#909090',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '400',
  },
  inputValue: {
    color: '#000000',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '400',
    padding: 0,
    borderWidth: 0,
  },
  inputValuePressable: {
    paddingVertical: 2,
  },
  inputValueText: {
    color: '#000000',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '400',
  },

  // 提示文字
  helperText: {
    color: '#824417',
    fontSize: 16,
    fontFamily: 'Akshar',
    fontWeight: '400',
    textAlign: 'center',
    marginVertical: 8,
  },

  // 3 个跳转行
  actionRowsCard: {
    width: 310,
    alignSelf: 'center',
    // 原 80 + 下移 100 - 上移 50 = 130
    paddingTop: 130,
    paddingBottom: 20,
  },
  // 把"全部跳转行 + 分隔线"在卡内反向抵消 60px（相对卡片下移的 100px，行的最终位置 = 卡片下移 100 - 行上移 60 = 卡片上 40px）
  actionRowsOffsetUp: {
    marginTop: -60,
  },
  actionRowsCardImage: {
    borderRadius: 24,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  actionRowContent: {
    flex: 1,
    gap: 4,
  },
  actionRowTitle: {
    color: '#000000',
    fontSize: 16,
    fontFamily: 'Akshar',
    fontWeight: '400',
  },
  actionRowSubtitle: {
    color: '#7C7B7B',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '400',
  },
  actionRowArrow: {
    fontSize: 16,
    color: '#7C7B7B',
    marginLeft: 12,
  },
  // 跳转行箭头图片（2.png）：与原字符宽度视觉接近
  actionRowArrowImage: {
    width: 20,
    height: 20,
    marginLeft: 12,
  },
  actionRowArrowButton: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(169, 169, 169, 0.25)',
    marginHorizontal: 20,
  },

  // Home Indicator
  homeIndicator: {
    width: 144,
    height: 5,
    borderRadius: 55,
    backgroundColor: '#020000',
    alignSelf: 'center',
    marginTop: 24,
  },
});

// 底部上拉日历面板样式
const sheetStyles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  sheet: {
    width: 266,
    // 居中模态：高度由内容自适应，整体高度再缩 1/3 通过缩小 grid 字号 + 紧凑 padding 实现
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#DADADA',
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  navButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  navText: {
    fontSize: 18,
    color: '#000000',
    fontWeight: '500',
  },
  title: {
    color: '#000000',
    fontSize: 14,
    fontFamily: 'Akshar',
    fontWeight: '500',
  },
  weekRow: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  weekCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekText: {
    color: '#7C7B7B',
    fontSize: 10,
    fontFamily: 'Akshar',
    fontWeight: '400',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCellEmpty: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellSelected: {
    backgroundColor: '#FFD58A',
    borderRadius: 999,
  },
  dayCellDisabled: {
    opacity: 0.35,
  },
  dayText: {
    color: '#000000',
    fontSize: 12,
    fontFamily: 'Akshar',
    fontWeight: '400',
  },
  dayTextSelected: {
    color: '#7A4A1A',
    fontWeight: '500',
  },
  dayTextDisabled: {
    color: '#B0B0B0',
  },
  todayDot: {
    position: 'absolute',
    bottom: 4,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FDAC54',
  },
  actions: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCancel: {
    backgroundColor: '#F2EEE8',
  },
  actionCancelText: {
    color: '#000000',
    fontSize: 12,
    fontFamily: 'Akshar',
    fontWeight: '400',
  },
  actionConfirm: {
    backgroundColor: '#FDAC54',
  },
  actionConfirmText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Akshar',
    fontWeight: '500',
  },
});
