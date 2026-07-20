import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const IS_TEST = process.env.NODE_ENV === 'test';

/* 容器尺寸兜底值（响应式测量前 / test 环境用） */
const DEFAULT_CONTAINER_WIDTH = 402;
const DEFAULT_CONTAINER_HEIGHT = 500;

/* 沙堆布局参数 */
const SANDPILE_PADDING_X = 0;
const SANDPILE_PADDING_BOTTOM = 80;
const SANDPILE_GAP_X = 6;
const SANDPILE_GAP_Y = 8;

/* 动画参数 */
const STAGGER_MS = 90;
const FALL_DURATION_MS = 520;
const SELECT_DURATION_MS = 300;

/* 文字大小参数 */
const FONT_SCALE = 0.42;
const FONT_MAX = 24;

/* 形状统一参数 */
const MAX_CHIP_HEIGHT = 60;
const BORDER_RADIUS_SCALE = 0.35;

/* 关闭按钮 */
const CLOSE_BUTTON_SIZE = 24;

/* 多选 + 顶部悬浮参数 */
const MAX_SELECTED = 3;
const SELECT_HORIZONTAL_GAP = 12;
const SELECT_TOP_INSET = 4; /* 距离 chipsArea 顶部的留白（避免贴死） */

type PhysicsChip = {
  key: string;
  label: string;
  color: string;
  width: number;
  height: number;
  rotate: string;
};

type EnrichedChip = PhysicsChip & {
  fontSize: number;
  renderWidth: number;
  borderRadius: number;
};

type Slot = {
  key: string;
  x: number;
  y: number;
  rotate: string;
  chip: PhysicsChip;
  fontSize: number;
  renderWidth: number;
  borderRadius: number;
  appearDelay: number;
};

type SelectedOffset = { dx: number; dy: number };

function enrichChip(chip: PhysicsChip): EnrichedChip {
  const targetHeight = Math.min(chip.height, MAX_CHIP_HEIGHT);
  const fontSize = Math.min(targetHeight * FONT_SCALE, FONT_MAX);
  const textWidth = chip.label.length * fontSize;
  const padding = 28;
  const renderWidth = Math.max(chip.width, Math.ceil(textWidth + padding));
  const borderRadius = targetHeight * BORDER_RADIUS_SCALE;
  return {
    ...chip,
    height: targetHeight,
    fontSize,
    renderWidth,
    borderRadius,
  };
}

function pyramidCounts(n: number): number[] {
  if (n <= 0) return [];
  if (n === 1) return [1];
  const r = Math.ceil(Math.sqrt(n));
  const weights: number[] = [];
  for (let i = 0; i < r; i++) weights.push(r - i);
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const counts: number[] = [];
  let remaining = n;
  for (let i = 0; i < r; i++) {
    if (i === r - 1) {
      counts.push(remaining);
      break;
    }
    const ideal = Math.max(1, Math.round((n * weights[i]) / totalWeight));
    const count = Math.max(1, Math.min(remaining - (r - i - 1), ideal));
    counts.push(count);
    remaining -= count;
  }
  return counts;
}

function fitRowsToWidth(
  chips: readonly EnrichedChip[],
  innerWidth: number,
): EnrichedChip[][] {
  const targetCounts = pyramidCounts(chips.length);
  const targetRows: EnrichedChip[][] = [];
  let idx = 0;
  for (const c of targetCounts) {
    targetRows.push(chips.slice(idx, idx + c));
    idx += c;
  }
  const finalRows: EnrichedChip[][] = [];
  for (const row of targetRows) {
    let sub: EnrichedChip[] = [];
    let subWidth = 0;
    for (const chip of row) {
      const need =
        subWidth === 0 ? chip.renderWidth : subWidth + SANDPILE_GAP_X + chip.renderWidth;
      if (need > innerWidth && sub.length > 0) {
        finalRows.push(sub);
        sub = [chip];
        subWidth = chip.renderWidth;
      } else {
        sub.push(chip);
        subWidth = need;
      }
    }
    if (sub.length > 0) finalRows.push(sub);
  }
  return finalRows;
}

function computeSandpileLayout(
  chips: readonly PhysicsChip[],
  containerWidth: number,
  containerHeight: number,
): Slot[] {
  const innerWidth = containerWidth - SANDPILE_PADDING_X * 2;
  const baseY = containerHeight - SANDPILE_PADDING_BOTTOM;
  const enriched = chips.map(enrichChip);
  const rows = fitRowsToWidth(enriched, innerWidth);

  const slots: Slot[] = [];
  let currentY = baseY;

  for (let rowIdx = 0; rowIdx < rows.length; rowIdx++) {
    const row = rows[rowIdx];
    const rowWidth = row.reduce(
      (sum, c, i) => sum + c.renderWidth + (i > 0 ? SANDPILE_GAP_X : 0),
      0,
    );
    const rowMaxHeight = Math.max(...row.map((c) => c.height));
    const rowStartX = (containerWidth - rowWidth) / 2;
    let currentX = rowStartX;

    for (const chip of row) {
      slots.push({
        key: chip.key,
        x: currentX,
        y: currentY - chip.height,
        rotate: chip.rotate,
        chip,
        fontSize: chip.fontSize,
        renderWidth: chip.renderWidth,
        borderRadius: chip.borderRadius,
        appearDelay: slots.length * STAGGER_MS,
      });
      currentX += chip.renderWidth + SANDPILE_GAP_X;
    }

    currentY -= rowMaxHeight + SANDPILE_GAP_Y;
  }

  return slots;
}

/* 多个选中 chip 的悬浮位置：水平排开 + 顶部贴边 */
function computeSelectedOffsets(
  selectedSlots: readonly Slot[],
  containerWidth: number,
): Map<string, SelectedOffset> {
  const map = new Map<string, SelectedOffset>();
  if (selectedSlots.length === 0) return map;

  /* Y 目标：让最高 chip 的顶部贴 chipsArea 顶部（顶部留白 SELECT_TOP_INSET） */
  const maxHeight = Math.max(...selectedSlots.map((s) => s.chip.height));
  const targetCenterY = maxHeight / 2 + SELECT_TOP_INSET;

  /* X 目标：所有选中 chip 水平排成一排，整行居中 */
  const totalChipWidth = selectedSlots.reduce(
    (sum, s) => sum + s.renderWidth,
    0,
  );
  const totalGap = (selectedSlots.length - 1) * SELECT_HORIZONTAL_GAP;
  const totalRowWidth = totalChipWidth + totalGap;
  const rowStartX = (containerWidth - totalRowWidth) / 2;

  let cursorX = rowStartX;
  for (const slot of selectedSlots) {
    const targetCenterX = cursorX + slot.renderWidth / 2;
    const currentCenterX = slot.x + slot.renderWidth / 2;
    const currentCenterY = slot.y + slot.chip.height / 2;
    map.set(slot.key, {
      dx: targetCenterX - currentCenterX,
      dy: targetCenterY - currentCenterY,
    });
    cursorX += slot.renderWidth + SELECT_HORIZONTAL_GAP;
  }
  return map;
}

export function OnboardingChipPhysics({
  chips,
  onPressChip,
  onSelectionChange,
}: {
  chips: readonly PhysicsChip[];
  onPressChip?: (key: string) => void;
  onSelectionChange?: (keys: string[]) => void;
}) {
  /* 响应式：测量 chipsArea 实际宽高，未测量完前不渲染沙堆 */
  const [layoutSize, setLayoutSize] = useState<
    { width: number; height: number } | null
  >(IS_TEST ? { width: DEFAULT_CONTAINER_WIDTH, height: DEFAULT_CONTAINER_HEIGHT } : null);

  const containerWidth = layoutSize?.width ?? DEFAULT_CONTAINER_WIDTH;
  const containerHeight = layoutSize?.height ?? DEFAULT_CONTAINER_HEIGHT;

  const slots = useMemo(
    () => computeSandpileLayout(chips, containerWidth, containerHeight),
    [chips, containerWidth, containerHeight],
  );

  /* 多选状态：已选 key 列表，顺序为选中顺序 */
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  /* 通知上层 */
  useEffect(() => {
    onSelectionChange?.(selectedKeys);
  }, [selectedKeys, onSelectionChange]);

  /* 选中 chip 的 slot 列表（保持 selectedKeys 顺序） */
  const selectedSlots = useMemo(() => {
    const slotMap = new Map(slots.map((s) => [s.key, s]));
    return selectedKeys
      .map((k) => slotMap.get(k))
      .filter((s): s is Slot => s !== undefined);
  }, [selectedKeys, slots]);

  /* 选中 chip 的悬浮偏移 */
  const selectedOffsets = useMemo(
    () => computeSelectedOffsets(selectedSlots, containerWidth),
    [selectedSlots, containerWidth],
  );

  const handleChipPress = useCallback(
    (key: string) => {
      setSelectedKeys((prev) => {
        if (prev.includes(key)) {
          /* 再次点击 = 取消选择 */
          return prev.filter((k) => k !== key);
        }
        if (prev.length >= MAX_SELECTED) {
          /* 已达上限，忽略 */
          return prev;
        }
        return [...prev, key];
      });
      onPressChip?.(key);
    },
    [onPressChip],
  );

  const handleClosePress = useCallback((key: string) => {
    setSelectedKeys((prev) => prev.filter((k) => k !== key));
  }, []);

  const onContainerLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width <= 0 || height <= 0) return;
    setLayoutSize((prev) => {
      if (prev && prev.width === width && prev.height === height) return prev;
      return { width, height };
    });
  }, []);

  const ready = layoutSize !== null;
  const isFull = selectedKeys.length >= MAX_SELECTED;

  return (
    <View
      pointerEvents="box-none"
      onLayout={onContainerLayout}
      style={[
        StyleSheet.absoluteFill,
        {
          width: containerWidth,
          height: containerHeight,
          overflow: 'visible',
        },
      ]}
    >
      {ready
        ? slots.map((slot) => {
            const isSelected = selectedKeys.includes(slot.chip.key);
            const isLocked = !isSelected && isFull;
            const offset = isSelected
              ? selectedOffsets.get(slot.chip.key) ?? { dx: 0, dy: 0 }
              : { dx: 0, dy: 0 };
            return (
              <ChipView
                key={slot.key}
                slot={slot}
                isSelected={isSelected}
                isLocked={isLocked}
                offset={offset}
                onPressChip={handleChipPress}
                onPressClose={handleClosePress}
              />
            );
          })
        : null}
    </View>
  );
}

function ChipView({
  slot,
  isSelected,
  isLocked,
  offset,
  onPressChip,
  onPressClose,
}: {
  slot: Slot;
  isSelected: boolean;
  isLocked: boolean;
  offset: SelectedOffset;
  onPressChip: (key: string) => void;
  onPressClose: (key: string) => void;
}) {
  /* 入场动画 */
  const entryTranslateY = useRef(
    new Animated.Value(IS_TEST ? 0 : -260),
  ).current;
  const entryScale = useRef(new Animated.Value(IS_TEST ? 1 : 0.5)).current;
  const entryOpacity = useRef(new Animated.Value(IS_TEST ? 1 : 0)).current;

  /* 选中动画 */
  const selectTranslateX = useRef(new Animated.Value(0)).current;
  const selectTranslateY = useRef(new Animated.Value(0)).current;
  const closeOpacity = useRef(new Animated.Value(0)).current;
  const wasSelectedRef = useRef(false);

  /* 入场动画触发 */
  useEffect(() => {
    if (IS_TEST) {
      entryTranslateY.setValue(0);
      entryScale.setValue(1);
      entryOpacity.setValue(1);
      return;
    }

    const animation = Animated.parallel([
      Animated.timing(entryTranslateY, {
        toValue: 0,
        duration: FALL_DURATION_MS,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(entryScale, {
        toValue: 1,
        duration: FALL_DURATION_MS,
        easing: Easing.out(Easing.back(1.15)),
        useNativeDriver: true,
      }),
      Animated.timing(entryOpacity, {
        toValue: 1,
        duration: FALL_DURATION_MS * 0.7,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    const handle = setTimeout(() => {
      animation.start();
    }, slot.appearDelay);

    return () => {
      clearTimeout(handle);
      animation.stop();
    };
  }, [slot.appearDelay, entryTranslateY, entryScale, entryOpacity]);

  /* 选中/取消动画：使用父组件算好的 offset（顶部贴边 + 多 chip 横排） */
  useEffect(() => {
    if (IS_TEST) {
      return;
    }

    if (isSelected && !wasSelectedRef.current) {
      wasSelectedRef.current = true;
      Animated.parallel([
        Animated.timing(selectTranslateX, {
          toValue: offset.dx,
          duration: SELECT_DURATION_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(selectTranslateY, {
          toValue: offset.dy,
          duration: SELECT_DURATION_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(closeOpacity, {
          toValue: 1,
          duration: SELECT_DURATION_MS,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    } else if (isSelected && wasSelectedRef.current) {
      /* 已选中但位置变化（如新增/移除其他选中导致重排） */
      Animated.parallel([
        Animated.timing(selectTranslateX, {
          toValue: offset.dx,
          duration: SELECT_DURATION_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(selectTranslateY, {
          toValue: offset.dy,
          duration: SELECT_DURATION_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    } else if (!isSelected && wasSelectedRef.current) {
      wasSelectedRef.current = false;
      Animated.parallel([
        Animated.timing(selectTranslateX, {
          toValue: 0,
          duration: SELECT_DURATION_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(selectTranslateY, {
          toValue: 0,
          duration: SELECT_DURATION_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(closeOpacity, {
          toValue: 0,
          duration: SELECT_DURATION_MS,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [
    isSelected,
    offset.dx,
    offset.dy,
    selectTranslateX,
    selectTranslateY,
    closeOpacity,
  ]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: slot.x,
        top: slot.y,
        opacity: entryOpacity,
        zIndex: isSelected ? 100 : 0,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowRadius: 16,
        shadowOpacity: isSelected ? 0.15 : 0,
        elevation: isSelected ? 8 : 0,
        transform: [
          { translateY: entryTranslateY },
          { scale: entryScale },
          { translateX: selectTranslateX },
          { translateY: selectTranslateY },
          { rotate: slot.rotate },
        ],
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={slot.chip.label}
        disabled={isLocked}
        style={[
          styles.chipBase,
          {
            backgroundColor: slot.chip.color,
            width: slot.renderWidth,
            height: slot.chip.height,
            borderRadius: slot.borderRadius,
          },
        ]}
        onPress={() => onPressChip(slot.chip.key)}
      >
        <Text
          style={[
            styles.chipText,
            {
              fontSize: slot.fontSize,
              lineHeight: slot.fontSize * 1.15,
            },
          ]}
        >
          {slot.chip.label}
        </Text>
      </Pressable>
      {isSelected ? (
        <Animated.View
          style={{
            position: 'absolute',
            right: -CLOSE_BUTTON_SIZE / 2,
            top: -CLOSE_BUTTON_SIZE / 2,
            width: CLOSE_BUTTON_SIZE,
            height: CLOSE_BUTTON_SIZE,
            borderRadius: CLOSE_BUTTON_SIZE / 2,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: closeOpacity,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`取消选中 ${slot.chip.label}`}
            onPress={() => onPressClose(slot.chip.key)}
            hitSlop={8}
            style={{
              width: CLOSE_BUTTON_SIZE,
              height: CLOSE_BUTTON_SIZE,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                color: '#FFFFFF',
                fontSize: 16,
                lineHeight: 18,
                fontWeight: '700',
              }}
            >
              ×
            </Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  chipBase: {
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  chipText: {
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
  },
});
