import { cleanup, fireEvent, render, waitFor } from '@testing-library/react-native';

import { FIRST_TASK_MODAL_MOTION, PrimaryTabsScreen } from '../PrimaryTabsScreen';

jest.mock('expo-blur', () => ({
  BlurView: ({ children, ...props }: { children?: React.ReactNode }) => {
    const React = require('react');
    const { View: MockView } = require('react-native');
    return React.createElement(MockView, props, children);
  },
}));

let consoleErrorSpy: jest.SpyInstance;

beforeEach(() => {
  consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    const [firstArg] = args;

    if (typeof firstArg === 'string' && firstArg.includes('overlapping act() calls')) {
      return;
    }

    jest.requireActual('console').error(...args);
  });
});

afterEach(async () => {
  consoleErrorSpy.mockRestore();
  await cleanup();
});

describe('BottomTabs', () => {
  it('uses a slower open and faster close motion profile for the first-task popup', () => {
    expect(FIRST_TASK_MODAL_MOTION.openDurationMs).toBe(360);
    expect(FIRST_TASK_MODAL_MOTION.closeDurationMs).toBe(190);
    expect(FIRST_TASK_MODAL_MOTION.openDurationMs).toBeGreaterThan(FIRST_TASK_MODAL_MOTION.closeDurationMs);
  });

  it('closes the first-task modal from both skip and close actions', async () => {
    const { getByRole, getByText, queryByText, findByTestId } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} />,
    );

    const ipButton = await findByTestId('bottom-tabs-ip-button');

    fireEvent.press(ipButton);

    await waitFor(() => {
      expect(getByText('查看人物画像')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '跳过首次任务弹窗' }));

    await waitFor(() => {
      expect(queryByText('查看人物画像')).toBeNull();
    });

    fireEvent.press(await findByTestId('bottom-tabs-ip-button'));

    await waitFor(() => {
      expect(getByText('查看人物画像')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '关闭首次任务弹窗' }));

    await waitFor(() => {
      expect(queryByText('查看人物画像')).toBeNull();
    });
  });

  it('renders the updated study bottom bar with a centered IP button and adjusted spacing anchors', async () => {
    const { getByText, getByTestId } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    expect(getByText('学习')).toBeTruthy();
    expect(getByTestId('primary-bottom-tabs')).toHaveStyle({
      left: 18,
      right: 18,
      bottom: 16,
      borderRadius: 55,
      backgroundColor: '#FFC47B',
      paddingHorizontal: 18,
      paddingTop: 12,
      paddingBottom: 12,
    });
    expect(getByTestId('bottom-tabs-main-row')).toHaveStyle({
      paddingTop: 4,
      gap: 12,
    });
    expect(getByTestId('bottom-tabs-ip-button')).toHaveStyle({
      width: 56,
      height: 56,
    });
    expect(getByTestId('bottom-tabs-left-group')).toHaveStyle({ gap: 14 });
    expect(getByTestId('bottom-tabs-right-group')).toHaveStyle({ gap: 14 });
  });

  it('renders the bottom bar with an orange background and a blue pill around the active tab', async () => {
    const { getByTestId } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    expect(getByTestId('primary-bottom-tabs')).toHaveStyle({
      backgroundColor: '#FFC47B',
    });
    expect(getByTestId('bottom-tab-indicator')).toHaveStyle({
      position: 'absolute',
      width: 56,
      height: 56,
      borderRadius: 999,
    });
    expect(getByTestId('bottom-tab-indicator-blue')).toHaveStyle({
      backgroundColor: '#CDEAFA',
    });
    expect(getByTestId('bottom-tab-indicator-warm')).toHaveStyle({
      backgroundColor: '#FFE2CD',
    });
  });

  it('moves the active pill from 学习 to 社区 after switching tabs', async () => {
    const { getByLabelText, getByTestId } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);
    fireEvent.press(getByLabelText('切换到社区页'));

    await waitFor(() => {
      // 跨组：暖色层透明度 = 1，冷色层 = 0
      expect(getByTestId('bottom-tab-indicator-warm')).toHaveStyle({
        backgroundColor: '#FFE2CD',
        opacity: 1,
      });
      expect(getByTestId('bottom-tab-indicator-blue')).toHaveStyle({
        backgroundColor: '#CDEAFA',
        opacity: 0,
      });
    });
  });

  it('switches the indicator to warm tone when activating a right-group tab', async () => {
    const { getByLabelText, getByTestId } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    // 初始：蓝色
    expect(getByTestId('bottom-tab-indicator-blue')).toHaveStyle({ opacity: 1 });
    expect(getByTestId('bottom-tab-indicator-warm')).toHaveStyle({ opacity: 0 });

    fireEvent.press(getByLabelText('切换到我的页'));

    await waitFor(() => {
      expect(getByTestId('bottom-tab-indicator-warm')).toHaveStyle({ opacity: 1 });
      expect(getByTestId('bottom-tab-indicator-blue')).toHaveStyle({ opacity: 0 });
    });
  });

  it('keeps the warm tone when sliding within the right group', async () => {
    const { getByLabelText, getByTestId } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    // 先到社区（右组）
    fireEvent.press(getByLabelText('切换到社区页'));
    await waitFor(() => {
      expect(getByTestId('bottom-tab-indicator-warm')).toHaveStyle({ opacity: 1 });
    });

    // 在右组内切换到我的，暖色应保持
    fireEvent.press(getByLabelText('切换到我的页'));
    await waitFor(() => {
      expect(getByTestId('bottom-tab-indicator-warm')).toHaveStyle({ opacity: 1 });
      expect(getByTestId('bottom-tab-indicator-blue')).toHaveStyle({ opacity: 0 });
    });
  });

  it('keeps the same centered IP button structure after switching to the community page', async () => {
    const { getByLabelText, getByTestId, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(getByLabelText('切换到社区页'));

    expect(getByTestId('primary-bottom-tabs')).toHaveStyle({
      left: 18,
      right: 18,
      bottom: 16,
      borderRadius: 55,
    });
    expect(getByTestId('bottom-tabs-ip-button')).toBeTruthy();
    expect(getByText('学习')).toBeTruthy();
    expect(getByText('计划')).toBeTruthy();
    expect(getByText('社区')).toBeTruthy();
    expect(getByText('我的')).toBeTruthy();
  });

  it('opens onboarding from the centered IP button', async () => {
    const onOpenOnboarding = jest.fn();

    const { getByRole, getByText } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} onOpenOnboarding={onOpenOnboarding} />,
    );

    fireEvent.press(getByRole('button', { name: '打开中间新手任务按钮' }));

    await waitFor(() => {
      expect(getByText('查看人物画像')).toBeTruthy();
      expect(getByText('完成一次社区发帖')).toBeTruthy();
      expect(getByRole('button', { name: '跳过首次任务弹窗' })).toBeTruthy();
      expect(getByRole('button', { name: '关闭首次任务弹窗' })).toBeTruthy();
    });
    expect(onOpenOnboarding).not.toHaveBeenCalled();
  });

  it('renders the first-task modal as a bottom sheet that overlays the navigation bar', async () => {
    const { getByRole, getByTestId } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} />,
    );

    fireEvent.press(getByRole('button', { name: '打开中间新手任务按钮' }));

    await waitFor(() => {
      expect(getByTestId('first-task-modal-overlay')).toHaveStyle({
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 60,
      });
      expect(getByTestId('first-task-modal-sheet')).toHaveStyle({
        width: '100%',
        marginTop: 'auto',
      });
      expect(getByTestId('first-task-modal-card')).toHaveStyle({
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 20,
        paddingBottom: 36,
      });
    });
  });

  it('renders the first-task modal content above a tappable backdrop', async () => {
    const { getByRole, getByTestId } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} />,
    );

    fireEvent.press(getByRole('button', { name: '打开中间新手任务按钮' }));

    await waitFor(() => {
      expect(getByTestId('first-task-modal-backdrop')).toHaveStyle({
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: 'rgba(71, 49, 35, 0.28)',
      });
      expect(getByTestId('first-task-modal-sheet')).toBeTruthy();
    });
  });

  it('does not open the first-task modal from non-study tabs', async () => {
    const onOpenOnboarding = jest.fn();

    const { getByLabelText, getByRole, queryByText } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} onOpenOnboarding={onOpenOnboarding} />,
    );

    fireEvent.press(getByLabelText('切换到计划页'));
    fireEvent.press(getByRole('button', { name: '打开中间新手任务按钮' }));

    expect(queryByText('查看人物画像')).toBeNull();
    expect(onOpenOnboarding).not.toHaveBeenCalled();
  });
});
