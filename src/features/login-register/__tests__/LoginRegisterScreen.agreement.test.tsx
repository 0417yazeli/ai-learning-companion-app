import { cleanup, fireEvent, render, waitFor } from '@testing-library/react-native';

import { LoginRegisterScreen } from '../LoginRegisterScreen';

const fastPreloader = () => Promise.resolve();

async function goToLoginAuth(utils: Awaited<ReturnType<typeof render>>) {
  // splash -> intro-1..3 -> 跳过 -> entry -> 登录入口 -> 登录页（含 AgreementBlock）
  await waitFor(() => {
    expect(utils.getAllByRole('button', { name: '跳过开屏' }).length).toBeGreaterThan(0);
  });
  fireEvent.press(utils.getAllByRole('button', { name: '跳过开屏' })[0]);

  await waitFor(() => {
    expect(utils.getByRole('button', { name: '登录入口' })).toBeTruthy();
  });
  fireEvent.press(utils.getByRole('button', { name: '登录入口' }));

  // 协议文案是组合 Text，匹配前缀即可
  await waitFor(() => {
    expect(utils.getByText('《用户协议》')).toBeTruthy();
    expect(utils.getByText('《隐私授权》')).toBeTruthy();
    expect(utils.getByRole('checkbox')).toBeTruthy();
  });
}

describe('LoginRegisterScreen · AgreementBlock 打勾', () => {
  afterEach(async () => {
    await cleanup();
  });

  it('登录页默认未勾选，协议链接可见', async () => {
    const utils = await render(
      <LoginRegisterScreen
        introAssetPreloader={fastPreloader}
        introPreloadTimeoutMs={0}
      />,
    );

    await goToLoginAuth(utils);

    const checkbox = utils.getByRole('checkbox');
    expect(checkbox.props.accessibilityState?.checked).toBe(false);
    expect(checkbox.props.accessibilityLabel).toBe('未同意协议，点击勾选');
    expect(utils.getByText('《用户协议》')).toBeTruthy();
    expect(utils.getByText('《隐私授权》')).toBeTruthy();
  });

  it('点击 checkbox 可切换勾选态，并通过无障碍语义表达', async () => {
    const utils = await render(
      <LoginRegisterScreen
        introAssetPreloader={fastPreloader}
        introPreloadTimeoutMs={0}
      />,
    );

    await goToLoginAuth(utils);

    const initial = utils.getByRole('checkbox');
    expect(initial.props.accessibilityState?.checked).toBe(false);
    expect(initial.props.accessibilityLabel).toBe('未同意协议，点击勾选');

    fireEvent.press(initial);

    await waitFor(() => {
      const checked = utils.getByRole('checkbox');
      expect(checked.props.accessibilityState?.checked).toBe(true);
      expect(checked.props.accessibilityLabel).toBe('已同意协议');
    });

    fireEvent.press(utils.getByRole('checkbox'));

    await waitFor(() => {
      const unchecked = utils.getByRole('checkbox');
      expect(unchecked.props.accessibilityState?.checked).toBe(false);
      expect(unchecked.props.accessibilityLabel).toBe('未同意协议，点击勾选');
    });
  });

  it('点击协议链接可打开法律弹层', async () => {
    const utils = await render(
      <LoginRegisterScreen
        introAssetPreloader={fastPreloader}
        introPreloadTimeoutMs={0}
      />,
    );

    await goToLoginAuth(utils);

    fireEvent.press(utils.getByRole('link', { name: '查看用户协议' }));

    await waitFor(() => {
      expect(utils.getByText('01  一、协议范围与接受')).toBeTruthy();
    });
  });
});
