import { cleanup, fireEvent, render, waitFor } from '@testing-library/react-native';

import { CalendarPicker } from '../CalendarPicker';

describe('CalendarPicker', () => {
  afterEach(async () => {
    await cleanup();
  });

  it('shows the month of the selected date and highlights the selected day', async () => {
    const selectedDate = new Date(2025, 9, 11); // 2025 年 10 月 11 日
    const { getByLabelText, getByText } = await render(
      <CalendarPicker selectedDate={selectedDate} onSelectDate={() => undefined} />,
    );

    await waitFor(() => {
      expect(getByText('2025 年 10 月')).toBeTruthy();
    });

    const selectedDay = getByLabelText('选择 2025 年 10 月 11 日');
    expect(selectedDay.props.accessibilityState?.selected).toBe(true);
  });

  it('navigates to the next month and back, then emits the picked date', async () => {
    const onSelectDate = jest.fn();
    const selectedDate = new Date(2025, 9, 11);
    const { getByLabelText, getByText } = await render(
      <CalendarPicker selectedDate={selectedDate} onSelectDate={onSelectDate} />,
    );

    fireEvent.press(getByLabelText('下个月'));
    await waitFor(() => {
      expect(getByText('2025 年 11 月')).toBeTruthy();
    });

    fireEvent.press(getByLabelText('上个月'));
    await waitFor(() => {
      expect(getByText('2025 年 10 月')).toBeTruthy();
    });

    fireEvent.press(getByLabelText('选择 2025 年 10 月 25 日'));

    expect(onSelectDate).toHaveBeenCalledTimes(1);
    const picked = onSelectDate.mock.calls[0][0] as Date;
    expect(picked.getFullYear()).toBe(2025);
    expect(picked.getMonth()).toBe(9);
    expect(picked.getDate()).toBe(25);
  });

  it('switches to the tapped out-of-month day and selects it', async () => {
    const onSelectDate = jest.fn();
    const selectedDate = new Date(2025, 9, 11);
    const { getByLabelText, getByText } = await render(
      <CalendarPicker selectedDate={selectedDate} onSelectDate={onSelectDate} />,
    );

    // 2025 年 10 月 1 日是星期三，所以日历第一行的星期日/星期一格是 9 月 28/29 日
    fireEvent.press(getByLabelText('选择 2025 年 9 月 29 日'));

    expect(onSelectDate).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(getByText('2025 年 9 月')).toBeTruthy();
    });
  });
});
