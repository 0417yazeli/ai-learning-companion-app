import { StyleSheet } from 'react-native';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react-native';

import { PrimaryTabsScreen } from '../PrimaryTabsScreen';

jest.mock('expo-blur', () => ({
  BlurView: ({ children, ...props }: { children?: React.ReactNode }) => {
    const React = require('react');
    const { View: MockView } = require('react-native');
    return React.createElement(MockView, props, children);
  },
}));

describe('PlanTab 今日心情选择', () => {
  afterEach(async () => {
    await cleanup();
  });

  it('shows a default 开心 mood echo on the AI path page before clicking 换一换 and enlarges only the echo image by 20%', async () => {
    const { getByRole, getByTestId } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} />,
    );

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));

    await waitFor(() => {
      expect(getByTestId('plan-mood-echo-note').props.children).toBe(
        '保持这份快乐，让它像涟漪一样传递给更多人吧~',
      );
    });

    const echoImageStyle = StyleSheet.flatten(getByTestId('plan-mood-echo-image').props.style) as {
      width?: number;
      height?: number;
    } | null;

    expect(echoImageStyle?.width).toBe(240);
    expect(echoImageStyle?.height).toBe(144);
  });

  it('confirms the interacted mood card instead of always falling back to 开心', async () => {
    const { getByRole, getByText, getByTestId, queryByText, unmount } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} />,
    );

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '打开今日心情页' })));

    await waitFor(() => {
      expect(getByTestId('plan-mood-input-tired')).toBeTruthy();
    });

    fireEvent(getByTestId('plan-mood-input-tired'), 'focus');
    fireEvent.changeText(getByTestId('plan-mood-input-tired'), '今天真的有点累，但我还想继续坚持。');

    await act(async () => {
      fireEvent.press(getByRole('button', { name: '确定今日心情' }));
    });

    await waitFor(() => {
      expect(getByText('确认今日心情')).toBeTruthy();
      expect(getByText('今天真的有点累，但我还想继续坚持。')).toBeTruthy();
      expect(queryByText('保持这份快乐，让它像涟漪一样传递给更多人吧~')).toBeNull();
    });

    unmount();
  });
});
