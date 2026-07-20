import { cleanup, fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import App from '../../../App';
import { LoginRegisterScreen } from '../../features/login-register/LoginRegisterScreen';
import { OnboardingScreen } from '../../features/onboarding/OnboardingScreen';
import { PrimaryTabsScreen } from '../../features/primary-tabs/PrimaryTabsScreen';

jest.mock('expo-blur', () => {
  const { View } = require('react-native');

  return {
    BlurView: ({ children, ...props }: any) => <View {...props}>{children}</View>,
  };
});

jest.setTimeout(15000);

const INTRO_PAGE_1_COPY = 'AI智能分析你的学习习惯，为你量身推荐专属内容。';
const INTRO_PAGE_2_COPY = '你的专属学习伴侣随时待命！进步路上不孤单 。';
const INTRO_PAGE_WIDTH = 402;

afterEach(async () => {
  await cleanup();
  jest.restoreAllMocks();
});

async function waitForEntryScreen(
  getByRole: (role: string, options?: any) => any,
  getAllByRole: (role: string, options?: any) => any,
  getByText: (text: string | RegExp) => any,
) {
  await waitFor(() => {
    expect(getByText(INTRO_PAGE_1_COPY)).toBeTruthy();
    expect(getAllByRole('button', { name: '跳过开屏' }).length).toBe(3);
  }, { timeout: 5000 });

  fireEvent.press(getAllByRole('button', { name: '跳过开屏' })[0]);

  await waitFor(() => {
    expect(getByRole('button', { name: '登录入口' })).toBeTruthy();
  }, { timeout: 5000 });
}

describe('App login-register flow', () => {
  it('shows the splash screen first and then enters the first intro screen', async () => {
    const { getAllByRole, getByText, queryByText } = await render(<App />);

    expect(getByText('灵犀学伴')).toBeTruthy();
    expect(getByText('Sync Study')).toBeTruthy();
    expect(queryByText(INTRO_PAGE_1_COPY)).toBeNull();
    expect(queryByText('与你的学习搭子一起智能学习')).toBeNull();

    await waitFor(() => {
      expect(getByText(INTRO_PAGE_1_COPY)).toBeTruthy();
      expect(getAllByRole('button', { name: '跳过开屏' }).length).toBe(3);
    });
  });

  it('skips from the intro screens directly to the figma entry screen', async () => {
    const { getAllByRole, getByRole, getByText } = await render(<App />);

    await waitFor(() => {
      expect(getByText(INTRO_PAGE_1_COPY)).toBeTruthy();
      expect(getAllByRole('button', { name: '跳过开屏' }).length).toBe(3);
    });

    fireEvent.press(getAllByRole('button', { name: '跳过开屏' })[0]);

    await waitFor(() => {
      expect(getByText('与你的学习搭子一起智能学习')).toBeTruthy();
      expect(getByRole('button', { name: '游客模式' })).toBeTruthy();
      expect(getByRole('button', { name: '登录入口' })).toBeTruthy();
    });
  });

  it('tracks intro exposure and skip events', async () => {
    const consoleInfoSpy = jest.spyOn(console, 'info').mockImplementation(() => undefined);
    const { getAllByRole, getByLabelText, getByText } = await render(<LoginRegisterScreen />);

    try {
      await waitFor(() => {
        expect(consoleInfoSpy).toHaveBeenCalledWith('[intro-event]', 'exposure', 'intro-1');
      });

      fireEvent(getByLabelText('开屏页滑动容器'), 'momentumScrollEnd', {
        nativeEvent: {
          contentOffset: { x: INTRO_PAGE_WIDTH, y: 0 },
          contentSize: { width: INTRO_PAGE_WIDTH * 3, height: 874 },
          layoutMeasurement: { width: INTRO_PAGE_WIDTH, height: 874 },
        },
      });

      await waitFor(() => {
        expect(consoleInfoSpy).toHaveBeenCalledWith('[intro-event]', 'exposure', 'intro-2');
        expect(getByText(INTRO_PAGE_2_COPY)).toBeTruthy();
      });

      fireEvent.press(getAllByRole('button', { name: '跳过开屏' })[1]);

      await waitFor(() => {
        expect(consoleInfoSpy).toHaveBeenCalledWith('[intro-event]', 'skip_click', 'intro-2');
        expect(consoleInfoSpy).toHaveBeenCalledWith('[intro-event]', 'transition_success', 'entry');
      });
    } finally {
      consoleInfoSpy.mockRestore();
    }
  });

  it('falls back to the entry screen when intro preloading times out', async () => {
    const hangingPreloader = () => new Promise<void>(() => undefined);
    const { getByRole, getByText } = await render(
      <LoginRegisterScreen {...({ introAssetPreloader: hangingPreloader, introPreloadTimeoutMs: 20 } as any)} />
    );

    await waitFor(() => {
      expect(getByText('与你的学习搭子一起智能学习')).toBeTruthy();
      expect(getByRole('button', { name: '登录入口' })).toBeTruthy();
    });
  });

  it('enters the onboarding persona page after tapping the login call to action', async () => {
    const { getAllByRole, getByRole, getByText } = await render(<App />);
    await waitForEntryScreen(getByRole, getAllByRole, getByText);
    expect(getByRole('button', { name: '登录入口' })).toBeTruthy();

    fireEvent.press(getByRole('button', { name: '登录入口' }));

    await waitFor(() => {
      expect(getByText('欢迎登录')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '立即登录' }));

    await waitFor(() => {
      expect(getByText('Step1:选择你当前的学习阶段')).toBeTruthy();
      expect(getByText('与核心目标')).toBeTruthy();
      expect(getByText('为了给您提供个性化服务，我们将为您进行分类选择')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '下一张' }));

    await waitFor(() => {
      expect(getByText('Step2:你更倾向于哪种学习方')).toBeTruthy();
      expect(getByText('式?')).toBeTruthy();
      expect(getByRole('button', { name: '上一张' })).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '下一张' }));

    await waitFor(() => {
      expect(getByText('Step3:什么因素最制约你的学习')).toBeTruthy();
      expect(getByText('或职业发展?')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '下一张' }));

    await waitFor(() => {
      expect(getByText('Step4:如果要提升自己，你觉得现')).toBeTruthy();
      expect(getByText('在最大的挑战是什么?')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '下一张' }));

    await waitFor(() => {
      expect(getByText('Step5:你希望通过AI学习搭子获')).toBeTruthy();
      expect(getByText('得哪些具体的帮助?')).toBeTruthy();
      expect(getByRole('button', { name: '进入应用' })).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '进入应用' }));

    await waitFor(() => {
      expect(getByText('学习')).toBeTruthy();
      expect(getByText('我的学习目标')).toBeTruthy();
    });
  });

  it('renders the redesigned study video home interface', async () => {
    const { getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    expect(getByText('视频')).toBeTruthy();
    expect(getByText('训练')).toBeTruthy();
    expect(getByText('我的学习目标')).toBeTruthy();
    expect(getByText('视频推荐')).toBeTruthy();
    expect(getByText('本周课程排行')).toBeTruthy();
    expect(getByText('精品课程')).toBeTruthy();
  });

  it('switches from the study video home to the training page inside the learning tab', async () => {
    const { getByRole, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    expect(getByText('视频')).toBeTruthy();
    expect(getByText('我的学习目标')).toBeTruthy();

    fireEvent.press(getByRole('button', { name: '切换到训练内容' }));

    await waitFor(() => {
      expect(getByText('学科闯关')).toBeTruthy();
      expect(getByText('好友学习记录')).toBeTruthy();
    });
  });

  it('renders the key training modules after switching to training mode', async () => {
    const { getByRole, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(getByRole('button', { name: '切换到训练内容' }));

    await waitFor(() => {
      expect(getByText('积分排名')).toBeTruthy();
      expect(getByText('真题模拟')).toBeTruthy();
      expect(getByText('训练冲刺')).toBeTruthy();
      expect(getByText('归纳推荐')).toBeTruthy();
      expect(getByText('好友学习记录')).toBeTruthy();
    });
  });

  it('renders the four primary training cards as separate staggered blocks with gaps', async () => {
    const { getByRole, getByTestId } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(getByRole('button', { name: '切换到训练内容' }));

    await waitFor(() => {
      expect(getByTestId('training-card-subject-challenge')).toBeTruthy();
      expect(getByTestId('training-card-points-ranking')).toBeTruthy();
      expect(getByTestId('training-card-smart-paper')).toBeTruthy();
      expect(getByTestId('training-card-mock-exam')).toBeTruthy();
    });

    const subjectStyle = StyleSheet.flatten(getByTestId('training-card-subject-challenge').props.style);
    const rankingStyle = StyleSheet.flatten(getByTestId('training-card-points-ranking').props.style);
    const smartPaperStyle = StyleSheet.flatten(getByTestId('training-card-smart-paper').props.style);
    const mockExamStyle = StyleSheet.flatten(getByTestId('training-card-mock-exam').props.style);

    expect(subjectStyle.position).toBe('absolute');
    expect(rankingStyle.position).toBe('absolute');
    expect(smartPaperStyle.position).toBe('absolute');
    expect(mockExamStyle.position).toBe('absolute');

    expect(subjectStyle.left).toBeLessThan(rankingStyle.left);
    expect(subjectStyle.top).toBeLessThan(smartPaperStyle.top);
    expect(rankingStyle.top).toBeLessThan(mockExamStyle.top);
    expect(subjectStyle.width).toBeGreaterThan(rankingStyle.width);
    expect(mockExamStyle.height).toBeGreaterThan(smartPaperStyle.height);
    expect(Math.abs(subjectStyle.top - rankingStyle.top)).toBeLessThan(24);
    expect(Math.abs(smartPaperStyle.top - mockExamStyle.top)).toBeLessThan(100);
  });

  it('exposes the training page config and mapped assets', () => {
    const { trainingPageConfig } = require('../../features/primary-tabs/trainingPageConfig');
    const { trainingAssetMap } = require('../../features/primary-tabs/trainingAssetMap');

    expect(trainingPageConfig.featureCards.length).toBeGreaterThanOrEqual(5);
    expect(trainingPageConfig.secondaryCards.length).toBe(2);
    expect(trainingAssetMap.subjectChallenge).toBeTruthy();
    expect(trainingAssetMap.bannerMascot).toBeTruthy();
  });

  it('calls the onboarding shortcut from the primary tabs screen', async () => {
    const onOpenOnboarding = jest.fn();
    const { getByRole } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} onOpenOnboarding={onOpenOnboarding} />);

    fireEvent.press(getByRole('button', { name: '打开新手任务' }));

    expect(onOpenOnboarding).toHaveBeenCalledTimes(1);
  });

  it('calls the mood shortcut from the primary tabs screen', async () => {
    const onOpenMood = jest.fn();
    const { getByRole } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} onOpenMood={onOpenMood} />);

    fireEvent.press(getByRole('button', { name: '打开今日份心情' }));

    expect(onOpenMood).toHaveBeenCalledTimes(1);
  });

  it('calls the exam-plan shortcut from the primary tabs screen', async () => {
    const onOpenExamPlan = jest.fn();
    const { getByRole } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} onOpenExamPlan={onOpenExamPlan} />);

    fireEvent.press(getByRole('button', { name: '打开考试规划' }));

    expect(onOpenExamPlan).toHaveBeenCalledTimes(1);
  });

  it('calls the study check-in shortcut from the primary tabs screen', async () => {
    const onOpenCheckin = jest.fn();
    const { getByRole } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} onOpenCheckin={onOpenCheckin} />);

    fireEvent.press(getByRole('button', { name: '打开学习打卡' }));

    expect(onOpenCheckin).toHaveBeenCalledTimes(1);
  });

  it('calls the daily-task shortcut from the primary tabs screen', async () => {
    const onOpenDailyTask = jest.fn();
    const { getByRole } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} onOpenDailyTask={onOpenDailyTask} />);

    fireEvent.press(getByRole('button', { name: '打开今日任务' }));

    expect(onOpenDailyTask).toHaveBeenCalledTimes(1);
  });

  it('shows the weekly ranking section on the primary tabs screen', async () => {
    const { getByLabelText, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    expect(getByText('本周课程排行')).toBeTruthy();
    expect(getByLabelText('本周课程排行滑动列表')).toBeTruthy();
  });

  it('renders all eight redesigned step1 chips as clickable buttons and still advances to step2', async () => {
    const { getByRole, getByText } = await render(<OnboardingScreen onBackToTabs={() => undefined} />);

    expect(getByText('为了给您提供个性化服务，我们将为您进行分类选择')).toBeTruthy();
    expect(getByRole('button', { name: '学科知识点' })).toBeTruthy();
    expect(getByRole('button', { name: '考研' })).toBeTruthy();
    expect(getByRole('button', { name: '考试' })).toBeTruthy();
    expect(getByRole('button', { name: '项目实践' })).toBeTruthy();
    expect(getByRole('button', { name: '考职业证书' })).toBeTruthy();
    expect(getByRole('button', { name: '技能提升' })).toBeTruthy();
    expect(getByRole('button', { name: '职场提升' })).toBeTruthy();
    expect(getByRole('button', { name: '在校大学生' })).toBeTruthy();

    fireEvent.press(getByRole('button', { name: '下一张' }));

    await waitFor(() => {
      expect(getByText('Step2:你更倾向于哪种学习方')).toBeTruthy();
      expect(getByText('式?')).toBeTruthy();
    });
  });

  it('opens the register page from the login page', async () => {
    const { getAllByRole, getAllByText, getByPlaceholderText, getByRole, getByText } = await render(<App />);
    await waitForEntryScreen(getByRole, getAllByRole, getByText);
    expect(getByRole('button', { name: '登录入口' })).toBeTruthy();

    fireEvent.press(getByRole('button', { name: '登录入口' }));

    await waitFor(() => {
      expect(getByText('欢迎登录')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '去注册' }));

    await waitFor(() => {
      expect(getAllByText('注册').length).toBeGreaterThan(0);
      expect(getByText('我们等你好久了！')).toBeTruthy();
      expect(getByPlaceholderText('请输入账号')).toBeTruthy();
      expect(getByPlaceholderText('请输入密码')).toBeTruthy();
      expect(getByPlaceholderText('重新确认密码')).toBeTruthy();
    });
  });

  it('opens the forgot password page from account login mode', async () => {
    const { getAllByRole, getByPlaceholderText, getByRole, getByText } = await render(<App />);
    await waitForEntryScreen(getByRole, getAllByRole, getByText);
    expect(getByRole('button', { name: '登录入口' })).toBeTruthy();

    fireEvent.press(getByRole('button', { name: '登录入口' }));

    await waitFor(() => {
      expect(getByText('欢迎登录')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '切换到账号登录' }));

    await waitFor(() => {
      expect(getByText('账号')).toBeTruthy();
      expect(getByPlaceholderText('请输入密码')).toBeTruthy();
      expect(getByRole('button', { name: '忘记密码' })).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '忘记密码' }));

    await waitFor(() => {
      expect(getByText('忘记密码')).toBeTruthy();
      expect(getByText('确认更换')).toBeTruthy();
      expect(getByPlaceholderText('请输入账号')).toBeTruthy();
      expect(getByPlaceholderText('请输入验证码')).toBeTruthy();
      expect(getByPlaceholderText('请设置新的登录密码')).toBeTruthy();
    });
  });

  it('uses the figma placeholder copy for account login mode', async () => {
    const { getAllByRole, getByPlaceholderText, getByRole, getByText, queryByPlaceholderText } = await render(<App />);
    await waitForEntryScreen(getByRole, getAllByRole, getByText);
    expect(getByRole('button', { name: '登录入口' })).toBeTruthy();

    fireEvent.press(getByRole('button', { name: '登录入口' }));

    await waitFor(() => {
      expect(getByText('欢迎登录')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '切换到账号登录' }));

    await waitFor(() => {
      expect(getByText('账号')).toBeTruthy();
      expect(getByPlaceholderText('请输入账号')).toBeTruthy();
      expect(queryByPlaceholderText('请输入手机号')).toBeNull();
    });
  });

  it('toggles password visibility controls on login and register screens', async () => {
    const { getAllByRole, getByLabelText, getByPlaceholderText, getByRole, getAllByLabelText, getByText } = await render(<App />);
    await waitForEntryScreen(getByRole, getAllByRole, getByText);

    fireEvent.press(getByRole('button', { name: '登录入口' }));
    await waitFor(() => {
      expect(getByText('欢迎登录')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '切换到账号登录' }));
    await waitFor(() => {
      expect(getByText('账号')).toBeTruthy();
      expect(getByPlaceholderText('请输入密码').props.secureTextEntry).toBe(true);
    });

    fireEvent.press(getByLabelText('切换账号登录密码显示'));
    await waitFor(() => {
      expect(getByPlaceholderText('请输入密码').props.secureTextEntry).toBe(false);
    });

    fireEvent.press(getByRole('button', { name: '去注册' }));
    await waitFor(() => {
      expect(getByPlaceholderText('重新确认密码')).toBeTruthy();
    });

    const toggles = getAllByLabelText(/切换注册密码显示/);
    expect(getByPlaceholderText('请输入密码').props.secureTextEntry).toBe(true);
    expect(getByPlaceholderText('重新确认密码').props.secureTextEntry).toBe(true);

    fireEvent.press(toggles[0]);
    fireEvent.press(toggles[1]);
    await waitFor(() => {
      expect(getByPlaceholderText('请输入密码').props.secureTextEntry).toBe(false);
      expect(getByPlaceholderText('重新确认密码').props.secureTextEntry).toBe(false);
    });
  });

  it.skip('opens the onboarding task page from the primary tabs screen', async () => {
    const onOpenOnboarding = jest.fn();
    const { getByRole } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} onOpenOnboarding={onOpenOnboarding} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '打开新手任务' })));

    expect(onOpenOnboarding).toHaveBeenCalledTimes(1);
  });

  it.skip('opens the mood page from the primary tabs screen', async () => {
    const onOpenMood = jest.fn();
    const { getByRole } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} onOpenMood={onOpenMood} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '打开今日份心情' })));

    expect(onOpenMood).toHaveBeenCalledTimes(1);
  });

  it.skip('opens the exam plan page from the primary tabs screen', async () => {
    const onOpenExamPlan = jest.fn();
    const { getByRole } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} onOpenExamPlan={onOpenExamPlan} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '打开考试规划' })));

    expect(onOpenExamPlan).toHaveBeenCalledTimes(1);
  });

  it.skip('opens the study check-in page from the primary tabs screen', async () => {
    const onOpenCheckin = jest.fn();
    const { getByRole } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} onOpenCheckin={onOpenCheckin} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '打开学习打卡' })));

    expect(onOpenCheckin).toHaveBeenCalledTimes(1);
  });

  it.skip('opens the daily task page from the primary tabs screen', async () => {
    const onOpenDailyTask = jest.fn();
    const { getByRole } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} onOpenDailyTask={onOpenDailyTask} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '打开今日任务' })));

    expect(onOpenDailyTask).toHaveBeenCalledTimes(1);
  });

  it.skip('shows a horizontally scrollable weekly ranking section on the main page after onboarding is skipped', async () => {
    const { getByLabelText, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    await waitFor(() => {
      expect(getByText('本周课程排行')).toBeTruthy();
      expect(getByLabelText('本周课程排行滑动列表')).toBeTruthy();
    });
  });
});
