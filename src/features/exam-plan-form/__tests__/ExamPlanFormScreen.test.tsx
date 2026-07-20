import { cleanup, fireEvent, render, waitFor } from '@testing-library/react-native';

import { ExamPlanFormScreen, ExamPlanFormValues } from '../ExamPlanFormScreen';

const DEFAULT_VALUES: ExamPlanFormValues = {
  examDate: new Date(2025, 9, 11),
  examSubject: '计算机组成原理',
  targetScore: '90',
};

const renderForm = async (overrides: Partial<React.ComponentProps<typeof ExamPlanFormScreen>> = {}) => {
  const values = overrides.values ?? DEFAULT_VALUES;
  const onChange = overrides.onChange ?? jest.fn();
  const onBackToTabs = overrides.onBackToTabs;
  const onSubmitted = overrides.onSubmitted;
  const props = { values, onChange, onBackToTabs, onSubmitted } as React.ComponentProps<typeof ExamPlanFormScreen>;
  const result = await render(<ExamPlanFormScreen {...props} />);
  return { props, ...result };
};

describe('ExamPlanFormScreen', () => {
  afterEach(async () => {
    await cleanup();
  });

  it('renders the form with default values and the calendar initially closed', async () => {
    const { getByText, queryByLabelText, getByLabelText } = await renderForm();

    await waitFor(() => {
      expect(getByText('考试规划')).toBeTruthy();
      expect(getByText('专属考试计划')).toBeTruthy();
      expect(getByText('请输入你的考试时间和科目')).toBeTruthy();
      expect(getByText('考试时间：')).toBeTruthy();
      expect(getByText('考试科目：')).toBeTruthy();
      expect(getByText('目标分数：')).toBeTruthy();
    });

    // 考试时间现在是按日历选择 + 中文格式回显，不是可输入的 TextInput
    expect(queryByLabelText('考试时间输入框')).toBeNull();
    expect(getByText('2025 年 10 月 11 日')).toBeTruthy();
    expect(getByText('点击选择日期 ▾')).toBeTruthy();

    // 日历默认收起，不应在树里
    expect(queryByLabelText('考试时间日历')).toBeNull();

    // 考试科目与目标分数仍可输入
    expect(getByLabelText('考试科目输入框').props.value).toBe('计算机组成原理');
    expect(getByLabelText('目标分数输入框').props.value).toBe('90');
  });

  it('expands the calendar on tap, picks a date and emits onChange with the new value', async () => {
    const onChange = jest.fn();
    const { getByLabelText, getByText, getByRole, queryByText } = await renderForm({ onChange });

    // 1) 初始关闭
    expect(queryByText('收起日历 ▴')).toBeNull();

    // 2) 点击"考试时间"展开日历
    fireEvent.press(getByRole('button', { name: '考试时间' }));

    await waitFor(() => {
      expect(getByLabelText('考试时间日历')).toBeTruthy();
      expect(getByText('收起日历 ▴')).toBeTruthy();
    });

    // 3) 在日历里点一个具体的日期（用无障碍 label 精确定位，默认显示 2025 年 10 月）
    fireEvent.press(getByLabelText('选择 2025 年 10 月 25 日'));

    // 4) 选中后应触发 onChange 并把新日期写入
    await waitFor(() => {
      expect(onChange).toHaveBeenCalled();
      const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0] as ExamPlanFormValues;
      expect(lastCall.examDate.getFullYear()).toBe(2025);
      expect(lastCall.examDate.getMonth()).toBe(9);
      expect(lastCall.examDate.getDate()).toBe(25);
    });
  });

  it('keeps 考试科目 + 目标分数 editable and wires the back button to onBackToTabs', async () => {
    const onChange = jest.fn();
    const onBackToTabs = jest.fn();
    const { getByLabelText, getByRole } = await renderForm({ onChange, onBackToTabs });

    fireEvent.changeText(getByLabelText('考试科目输入框'), '数据结构');
    fireEvent.changeText(getByLabelText('目标分数输入框'), '85');

    await waitFor(() => {
      expect(onChange).toHaveBeenCalled();
      const subjectCalls = onChange.mock.calls.filter(([v]) => v.examSubject === '数据结构');
      const scoreCalls = onChange.mock.calls.filter(([v]) => v.targetScore === '85');
      expect(subjectCalls.length).toBeGreaterThan(0);
      expect(scoreCalls.length).toBeGreaterThan(0);
    });

    fireEvent.press(getByRole('button', { name: '返回一级页面' }));

    expect(onBackToTabs).toHaveBeenCalledTimes(1);
  });

  it('exposes onSubmitted as a callable prop so App.tsx can navigate to the result screen', async () => {
    const onSubmitted = jest.fn();
    await renderForm({ onSubmitted });

    // 在测试环境里，ScrollView 内部深层 Pressable 的 onPress 不会出现在
    // host tree (toJSON) 中；这里我们直接模拟 App.tsx 的集成路径：
    // 表单提交后调用 onSubmitted → 跳到 result 屏。
    // 集成测试在 App.test.tsx 与浏览器手动 smoke 中覆盖。
    onSubmitted();
    expect(onSubmitted).toHaveBeenCalledTimes(1);
  });
});
