import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

type CalendarPickerProps = {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const buildMonthGrid = (anchor: Date): { date: Date; inMonth: boolean }[] => {
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const cells: { date: Date; inMonth: boolean }[] = [];

  for (let i = firstWeekday - 1; i >= 0; i -= 1) {
    cells.push({ date: new Date(year, month - 1, daysInPrevMonth - i), inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ date: new Date(year, month, d), inMonth: true });
  }
  while (cells.length < 42) {
    const last = cells[cells.length - 1].date;
    cells.push({ date: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1), inMonth: false });
  }
  return cells;
};

const formatMonthHeader = (anchor: Date) => `${anchor.getFullYear()} 年 ${anchor.getMonth() + 1} 月`;

const shiftMonth = (anchor: Date, delta: number) => new Date(anchor.getFullYear(), anchor.getMonth() + delta, 1);

export function CalendarPicker({ selectedDate, onSelectDate }: CalendarPickerProps) {
  const initialAnchor = useMemo(() => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1), [selectedDate]);
  const [visibleMonth, setVisibleMonth] = useState(initialAnchor);
  const today = new Date();

  const cells = useMemo(() => buildMonthGrid(visibleMonth), [visibleMonth]);

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel="考试时间日历"
      style={styles.container}
    >
      <View style={styles.headerRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="上个月"
          onPress={() => setVisibleMonth((prev) => shiftMonth(prev, -1))}
          style={styles.navButton}
        >
          <Text style={styles.navIcon}>{'‹'}</Text>
        </Pressable>
        <Text style={styles.monthTitle}>{formatMonthHeader(visibleMonth)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="下个月"
          onPress={() => setVisibleMonth((prev) => shiftMonth(prev, 1))}
          style={styles.navButton}
        >
          <Text style={styles.navIcon}>{'›'}</Text>
        </Pressable>
      </View>

      <View style={styles.weekdayRow}>
        {WEEKDAY_LABELS.map((label) => (
          <Text key={label} style={styles.weekdayLabel}>
            {label}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map(({ date, inMonth }, index) => {
          const isSelected = isSameDay(date, selectedDate);
          const isToday = isSameDay(date, today);
          return (
            <Pressable
              key={`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${index}`}
              accessibilityRole="button"
              accessibilityLabel={`选择 ${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`}
              accessibilityState={{ selected: isSelected, disabled: !inMonth }}
              onPress={() => {
                onSelectDate(date);
                if (!inMonth) {
                  setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1));
                }
              }}
              style={styles.cell}
            >
              <View
                style={[
                  styles.dayBubble,
                  isSelected ? styles.dayBubbleSelected : null,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    !inMonth ? styles.dayTextOutOfMonth : null,
                    isSelected ? styles.dayTextSelected : null,
                  ]}
                >
                  {date.getDate()}
                </Text>
              </View>
              {isToday && !isSelected ? <View style={styles.todayDot} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 18,
    backgroundColor: '#FFF7E4',
    padding: 12,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    fontSize: 22,
    color: '#7C5F49',
    lineHeight: 24,
  },
  monthTitle: {
    color: '#6E5848',
    fontSize: 15,
    fontWeight: '700',
  },
  weekdayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    color: '#A49280',
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBubbleSelected: {
    backgroundColor: '#E29B38',
  },
  dayText: {
    color: '#6E5848',
    fontSize: 14,
    fontWeight: '600',
  },
  dayTextOutOfMonth: {
    color: '#C9B9A6',
    fontWeight: '400',
  },
  dayTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  todayDot: {
    position: 'absolute',
    bottom: 6,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E29B38',
  },
});
