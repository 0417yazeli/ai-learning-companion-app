import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { PrimaryTabsScreen } from '../PrimaryTabsScreen';

jest.mock('expo-blur', () => ({
  BlurView: ({ children, ...props }: { children?: React.ReactNode }) => {
    const React = require('react');
    const { View: MockView } = require('react-native');
    return React.createElement(MockView, props, children);
  },
}));

describe('ProfileTab', () => {
  it('renders the requested static anchors after switching to the 我的 tab', async () => {
    const { getByRole, getByTestId, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到我的页' })));

    await waitFor(() => {
      expect(getByTestId('profile-screen')).toBeTruthy();
      expect(getByTestId('profile-page-title')).toHaveTextContent('我的');
      expect(getByTestId('profile-login-card')).toBeTruthy();

      expect(getByText('四入口')).toBeTruthy();
      expect(getByText('学情分析')).toBeTruthy();
      expect(getByText('历史记录')).toBeTruthy();
      expect(getByText('常用功能')).toBeTruthy();
      expect(getByText('任务中心')).toBeTruthy();
      expect(getByText('帮助与反馈')).toBeTruthy();
    });
  });
});
