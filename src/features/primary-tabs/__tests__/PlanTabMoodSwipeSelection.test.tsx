import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react-native';

import { PrimaryTabsScreen } from '../PrimaryTabsScreen';

jest.mock('expo-blur', () => ({
  BlurView: ({ children, ...props }: { children?: React.ReactNode }) => {
    const React = require('react');
    const { View: MockView } = require('react-native');
    return React.createElement(MockView, props, children);
  },
}));

describe('PlanTab 今日心情滑动选择', () => {
  afterEach(async () => {
    await cleanup();
  });

  it('uses the currently swiped mood card even if the user only swipes and does not edit', async () => {
    const { getByRole, getByText, queryByText, getByTestId } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} />,
    );

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '打开今日心情页' })));

    await waitFor(() => {
      expect(getByTestId('plan-mood-pager')).toBeTruthy();
    });

    await act(async () => {
      fireEvent(getByTestId('plan-mood-pager'), 'scrollEndDrag', {
        nativeEvent: {
          contentOffset: { x: 0, y: 0 },
          targetContentOffset: { x: 724, y: 0 },
        },
      });
      fireEvent.press(getByRole('button', { name: '确定今日心情' }));
    });

    await waitFor(() => {
      expect(getByText('确认今日心情')).toBeTruthy();
      expect(getByText('辛苦的你像充电中的手机，需要暂停才能满格复活')).toBeTruthy();
      expect(queryByText('保持这份快乐，让它像涟漪一样传递给更多人吧~')).toBeNull();
    });
  });
});
