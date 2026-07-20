import { cleanup, fireEvent, render, waitFor } from '@testing-library/react-native';

import { DailyTaskScreen } from '../DailyTaskScreen';

describe('DailyTaskScreen · 1:1 还原 Figma 设计稿', () => {
  afterEach(async () => {
    await cleanup();
  });

  it('默认渲染：显示页面标题"今日任务"、用户信息卡（Jessica + 三个数据指标 + 三个标签 + 签名 + 地区/年龄）、AI 推荐任务卡（含 3 个任务 + 添加按钮 + 吉祥物）', async () => {
    const utils = await render(<DailyTaskScreen />);

    await waitFor(() => {
      // 页面标题
      expect(utils.getByText('今日任务')).toBeTruthy();
      // 用户信息卡
      expect(utils.getByText('Jessica')).toBeTruthy();
      // 数据指标
      expect(utils.getByText('7')).toBeTruthy();
      expect(utils.getByText('天')).toBeTruthy();
      expect(utils.getByText('36')).toBeTruthy();
      expect(utils.getByText('分')).toBeTruthy();
      expect(utils.getByText('80')).toBeTruthy();
      expect(utils.getByText('%的同学')).toBeTruthy();
      // 标签
      expect(utils.getByText('累计打卡')).toBeTruthy();
      expect(utils.getByText('今天学习')).toBeTruthy();
      expect(utils.getByText('时长排名超过')).toBeTruthy();
      // 签名
      expect(utils.getByText('个性签名：自由和快乐应该永远被置顶')).toBeTruthy();
      // 地区/年龄标签
      expect(utils.getByText('浙江嘉兴')).toBeTruthy();
      expect(utils.getByText('19岁')).toBeTruthy();
      // AI 推荐任务卡
      expect(utils.getByText('AI推荐任务')).toBeTruthy();
      expect(utils.getByText('根据你的学习情况智能推荐任务')).toBeTruthy();
      // 3 个推荐任务
      expect(utils.getByText('1.看一篇TED演讲')).toBeTruthy();
      expect(utils.getByText('2.模仿演员语调跟读，手机录音对比')).toBeTruthy();
      expect(utils.getByText('3.用280英文单词描述昨日经历')).toBeTruthy();
      // 添加按钮（3 个）
      expect(utils.getAllByText('添加').length).toBe(3);
    });
  });

  it('点击 AI 推荐任务 1 的"添加"按钮：状态切换为"已添加"，再次点击切换回"添加"', async () => {
    const utils = await render(<DailyTaskScreen />);

    const addButton = await waitFor(() =>
      utils.getByTestId('ai-task-add-ai-1'),
    );
    expect(utils.getByText('添加')).toBeTruthy();

    fireEvent.press(addButton);
    expect(utils.getByText('已添加')).toBeTruthy();

    fireEvent.press(addButton);
    expect(utils.getAllByText('添加').length).toBeGreaterThanOrEqual(1);
  });

  it('点击返回按钮：调用 onBackToTabs', async () => {
    const onBackToTabs = jest.fn();
    const utils = await render(<DailyTaskScreen onBackToTabs={onBackToTabs} />);

    const backButton = await waitFor(() =>
      utils.getByTestId('daily-task-back'),
    );
    fireEvent.press(backButton);
    expect(onBackToTabs).toHaveBeenCalledTimes(1);
  });

  it('未传 onBackToTabs 时不渲染返回按钮', async () => {
    const utils = await render(<DailyTaskScreen />);
    await waitFor(() => {
      expect(utils.queryByTestId('daily-task-back')).toBeNull();
    });
  });
});
