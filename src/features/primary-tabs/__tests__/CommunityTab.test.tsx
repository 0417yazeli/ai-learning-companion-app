import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { PrimaryTabsScreen } from '../PrimaryTabsScreen';

jest.mock('expo-blur', () => ({
  BlurView: ({ children, ...props }: { children?: React.ReactNode }) => {
    const React = require('react');
    const { View: MockView } = require('react-native');
    return React.createElement(MockView, props, children);
  },
}));

describe('CommunityTab', () => {
  it('renders the locked static community page after switching to the 社区 tab', async () => {
    const { getByRole, getByTestId, getByText, queryByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到社区页' })));

    await waitFor(() => {
      expect(getByTestId('community-screen')).toBeTruthy();
      expect(getByTestId('community-header-title')).toHaveTextContent('社区');
      expect(getByTestId('community-entry-card-partner')).toHaveTextContent('我的搭子');
      expect(getByTestId('community-entry-card-study-room')).toHaveTextContent('自习室');
      expect(getByTestId('community-entry-card-career')).toHaveTextContent('职通车');
      expect(getByTestId('community-entry-card-help')).toHaveTextContent('互助站');
      expect(getByTestId('community-section-current')).toHaveTextContent('当前显示：互助站');
      expect(getByTestId('community-section-action')).toHaveTextContent('显示全部');
      expect(getByTestId('community-post-jessica')).toBeTruthy();
      expect(getByTestId('community-post-minbie')).toBeTruthy();
      expect(getByTestId('community-post-caaary')).toBeTruthy();
      expect(getByText('Study or sleep?')).toBeTruthy();
      expect(getByRole('button', { name: '关注 Jessica' })).toBeTruthy();
      expect(getByRole('button', { name: '已关注 Minbie' })).toBeTruthy();
    });

    expect(queryByText('嗨，今天也要同步成长')).toBeNull();
    expect(queryByText('AI 学习陪伴 App · 四个一级页面首版')).toBeNull();
    expect(queryByText('搜索课程、计划、社区话题')).toBeNull();
    expect(queryByText('同步中')).toBeNull();
  });

  it('keeps the existing bottom navigation labels visible on the community page', async () => {
    const { getByRole, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到社区页' })));

    await waitFor(() => {
      expect(getByText('学习')).toBeTruthy();
      expect(getByText('计划')).toBeTruthy();
      expect(getByText('社区')).toBeTruthy();
      expect(getByText('我的')).toBeTruthy();
    });
  });

  it('expands and collapses the second long post inside the same card', async () => {
    const { getByRole, getByTestId, getByText, queryByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到社区页' })));

    await waitFor(() => {
      expect(getByTestId('community-post-minbie')).toBeTruthy();
      expect(getByRole('button', { name: '展开 Minbie 的帖子正文' })).toBeTruthy();
    });

    expect(queryByText('收起')).toBeNull();

    fireEvent.press(getByRole('button', { name: '展开 Minbie 的帖子正文' }));

    await waitFor(() => {
      expect(getByRole('button', { name: '收起 Minbie 的帖子正文' })).toBeTruthy();
      expect(getByText(/《爱因斯坦的梦》/)).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '收起 Minbie 的帖子正文' }));

    await waitFor(() => {
      expect(getByRole('button', { name: '展开 Minbie 的帖子正文' })).toBeTruthy();
    });
  });

  it('expands and collapses the third long post and renders image assets', async () => {
    const { getByRole, getByTestId, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到社区页' })));

    await waitFor(() => {
      expect(getByTestId('community-image-jessica-0')).toBeTruthy();
      expect(getByTestId('community-image-minbie-0')).toBeTruthy();
      expect(getByTestId('community-image-minbie-4')).toBeTruthy();
      expect(getByTestId('community-image-caaary-0')).toBeTruthy();
      expect(getByRole('button', { name: '展开 Caaary 的帖子正文' })).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '展开 Caaary 的帖子正文' }));

    await waitFor(() => {
      expect(getByRole('button', { name: '收起 Caaary 的帖子正文' })).toBeTruthy();
      expect(getByText(/从方法论的角度来讨论外语/)).toBeTruthy();
    });
  });
});
