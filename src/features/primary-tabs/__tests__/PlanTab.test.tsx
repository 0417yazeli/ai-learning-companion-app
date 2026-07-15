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

describe('PlanTab AI路径规划', () => {
  afterEach(async () => {
    await cleanup();
  });

  type JsonNode = {
    props?: { style?: unknown };
    children: Array<JsonNode | string>;
  };

  const hasChevronDecoration = (node: JsonNode): boolean => {
    const rawStyle = node.props?.style;
    const flattenedStyle = (rawStyle ? StyleSheet.flatten(rawStyle) : null) as
      | {
          transform?: Array<Record<string, unknown>>;
          borderTopWidth?: number;
          borderRightWidth?: number;
        }
      | null;
    const transform = Array.isArray(flattenedStyle?.transform) ? flattenedStyle.transform : [];
    const hasChevronShape =
      flattenedStyle?.borderTopWidth === 2 &&
      flattenedStyle?.borderRightWidth === 2 &&
      transform.some((item: Record<string, unknown>) => Object.prototype.hasOwnProperty.call(item, 'rotate'));

    if (hasChevronShape) {
      return true;
    }

    return node.children.some((child: JsonNode | string) =>
      typeof child === 'object' && child !== null && 'children' in child ? hasChevronDecoration(child) : false,
    );
  };

  const findStyleEntryWithKeys = (style: unknown, keys: string[]): Record<string, unknown> | undefined => {
    const styleArray = Array.isArray(style) ? style : [style];

    return styleArray.find(
      (entry): entry is Record<string, unknown> =>
        typeof entry === 'object' && entry !== null && keys.every((key) => Object.prototype.hasOwnProperty.call(entry, key)),
    );
  };

  it('renders the redesigned AI path page after switching to the 计划 tab', async () => {
    const { getByRole, getByText, queryByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));

    await waitFor(() => {
      expect(getByText('AI路径规划')).toBeTruthy();
      expect(getByText('目标设定')).toBeTruthy();
      expect(getByText('换一换')).toBeTruthy();
      expect(getByRole('button', { name: '打开今日心情页' })).toBeTruthy();
      expect(getByText('学习推荐')).toBeTruthy();
      expect(getByText('知识规划')).toBeTruthy();
      expect(getByText('考试规划')).toBeTruthy();
      expect(getByText('学习规划')).toBeTruthy();
      expect(getByText('根据考试时间安排学习计划和任务')).toBeTruthy();

      expect(getByText('学习')).toBeTruthy();
      expect(getByText('计划')).toBeTruthy();
      expect(getByText('社区')).toBeTruthy();
      expect(getByText('我的')).toBeTruthy();
    });

    expect(queryByText('嗨，今天也要同步成长')).toBeNull();
    expect(queryByText('AI 学习陪伴 App · 四个一级页面首版')).toBeNull();
    expect(queryByText('搜索课程、计划、社区话题')).toBeNull();
    expect(queryByText('同步中')).toBeNull();
  });

  it('shows the exam card as the centered recommendation card by default', async () => {
    const { getByRole, getByTestId, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));

    await waitFor(() => {
      const examCardStyle = StyleSheet.flatten(getByTestId('plan-card-exam').props.style);
      const knowledgeCardStyle = StyleSheet.flatten(getByTestId('plan-card-knowledge').props.style);
      const studyCardStyle = StyleSheet.flatten(getByTestId('plan-card-study').props.style);

      expect(getByText('根据考试时间安排学习计划和任务')).toBeTruthy();
      expect(examCardStyle.zIndex).toBeGreaterThan(knowledgeCardStyle.zIndex);
      expect(examCardStyle.zIndex).toBeGreaterThan(studyCardStyle.zIndex);
    });
  });

  it('adds perspective translate scale rotate and rotateY transforms to the centered card for smoother flip transitions', async () => {
    const { getByRole, getByTestId } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));

    await waitFor(() => {
      const examCardStyles = getByTestId('plan-card-exam').props.style;
      const styleArray = Array.isArray(examCardStyles) ? examCardStyles : [examCardStyles];
      const animatedTransformStyle = styleArray.find(
        (style: { transform?: Array<Record<string, unknown>> } | undefined) =>
          Array.isArray(style?.transform) && style.transform.length >= 3,
      ) as { transform: Array<Record<string, unknown>> } | undefined;

      expect(animatedTransformStyle).toBeTruthy();
      expect(animatedTransformStyle?.transform.some((item) => Object.prototype.hasOwnProperty.call(item, 'perspective'))).toBe(true);
      expect(animatedTransformStyle?.transform.some((item) => Object.prototype.hasOwnProperty.call(item, 'translateX'))).toBe(true);
      expect(animatedTransformStyle?.transform.some((item) => Object.prototype.hasOwnProperty.call(item, 'scale'))).toBe(true);
      expect(animatedTransformStyle?.transform.some((item) => Object.prototype.hasOwnProperty.call(item, 'rotate'))).toBe(true);
      expect(animatedTransformStyle?.transform.some((item) => Object.prototype.hasOwnProperty.call(item, 'rotateY'))).toBe(true);
    });
  });

  it('switches from AI路径规划 to 目标设定 and renders the locked target-setting copy', async () => {
    const { getByRole, getByText, queryByText, toJSON } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    const targetSettingButton = await waitFor(() => getByRole('button', { name: '切换到目标设定内容' }));

    fireEvent.press(targetSettingButton);

    await waitFor(() => {
      expect(getByText('Hi，Jessica')).toBeTruthy();
      expect(getByText('快来设定你的目标')).toBeTruthy();
      expect(getByText('把它拆解成每月可执行的计划')).toBeTruthy();
      expect(getByText('小汪根据你的选择为你定制了个性化目标')).toBeTruthy();
      expect(getByText('短期目标')).toBeTruthy();
      expect(getByText('考试')).toBeTruthy();
      expect(getByText('长期目标')).toBeTruthy();
      expect(getByText('英语四级')).toBeTruthy();
      expect(getByText('修改当前目标')).toBeTruthy();
      expect(getByText('换一换')).toBeTruthy();
      expect(getByText('——王群')).toBeTruthy();
      expect(getByText('目标案例参考')).toBeTruthy();
      expect(getByText('期中考试英语作文')).toBeTruthy();
      expect(getByText('成果展示')).toBeTruthy();
      expect(getByText('上周80%用户完成目标计划')).toBeTruthy();
    });

    expect(queryByText('搜索课程、计划、社区话题')).toBeNull();
    expect(queryByText('同步中')).toBeNull();
    expect(toJSON()).toBeTruthy();
    expect(hasChevronDecoration(toJSON() as JsonNode)).toBe(false);
  });

  it('expands and collapses the short-term goal details without opening the long-term card', async () => {
    const { getByRole, getByText, queryByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    const targetSettingButton = await waitFor(() => getByRole('button', { name: '切换到目标设定内容' }));

    fireEvent.press(targetSettingButton);
    const shortGoalButton = await waitFor(() => getByRole('button', { name: '查看短期目标详情' }));

    fireEvent.press(shortGoalButton);

    await waitFor(() => {
      expect(getByText('收起')).toBeTruthy();
      expect(getByText('时间段')).toBeTruthy();
      expect(getByText('当天')).toBeTruthy();
      expect(getByText('行动')).toBeTruthy();
      expect(getByText('1.背完所有四级单词')).toBeTruthy();
      expect(getByText('2.刷10套四级模拟试卷')).toBeTruthy();
    });

    expect(queryByText('200天')).toBeNull();

    fireEvent.press(getByRole('button', { name: '收起短期目标详情' }));

    await waitFor(() => {
      expect(queryByText('时间段')).toBeNull();
      expect(queryByText('当天')).toBeNull();
      expect(queryByText('行动')).toBeNull();
    });
  });

  it('opens the long-term goal independently and allows both cards to stay expanded', async () => {
    const { getByRole, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    const targetSettingButton = await waitFor(() => getByRole('button', { name: '切换到目标设定内容' }));

    fireEvent.press(targetSettingButton);

    const shortGoalButton = await waitFor(() => getByRole('button', { name: '查看短期目标详情' }));
    fireEvent.press(shortGoalButton);

    const longGoalButton = await waitFor(() => getByRole('button', { name: '查看长期目标详情' }));
    fireEvent.press(longGoalButton);

    await waitFor(() => {
      expect(getByText('当天')).toBeTruthy();
      expect(getByText('200天')).toBeTruthy();
      expect(getByRole('button', { name: '收起短期目标详情' })).toBeTruthy();
      expect(getByRole('button', { name: '收起长期目标详情' })).toBeTruthy();
    });
  });

  it('keeps the target-setting page stable while both goal cards expand and collapse', async () => {
    const { getByRole, getByText, getByTestId, queryByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    const targetSettingButton = await waitFor(() => getByRole('button', { name: '切换到目标设定内容' }));

    fireEvent.press(targetSettingButton);
    fireEvent.press(await waitFor(() => getByRole('button', { name: '查看短期目标详情' })));

    await waitFor(() => {
      expect(getByRole('button', { name: '收起短期目标详情' })).toBeTruthy();
    });

    fireEvent.press(await waitFor(() => getByRole('button', { name: '查看长期目标详情' })));

    await waitFor(() => {
      expect(getByText('修改当前目标')).toBeTruthy();
      expect(getByText('失败只有一种，那就是半途而废。')).toBeTruthy();
      expect(getByText('——王群')).toBeTruthy();
      expect(getByText('目标案例参考')).toBeTruthy();
      expect(getByText('成果展示')).toBeTruthy();
    });

    const shortGoalDetailsWrap = getByTestId('short-goal-details-wrap');
    const longGoalDetailsWrap = getByTestId('long-goal-details-wrap');
    const shortAnimatedStyle = findStyleEntryWithKeys(shortGoalDetailsWrap.props.style, ['height', 'opacity']);
    const longAnimatedStyle = findStyleEntryWithKeys(longGoalDetailsWrap.props.style, ['height', 'opacity']);
    const shortFlattenedStyle = StyleSheet.flatten(shortGoalDetailsWrap.props.style) as {
      overflow?: string;
      position?: string;
    } | null;
    const longFlattenedStyle = StyleSheet.flatten(longGoalDetailsWrap.props.style) as {
      overflow?: string;
      position?: string;
    } | null;

    expect(shortAnimatedStyle).toBeTruthy();
    expect(longAnimatedStyle).toBeTruthy();
    expect(shortFlattenedStyle?.overflow).toBe('hidden');
    expect(longFlattenedStyle?.overflow).toBe('hidden');
    expect(shortFlattenedStyle?.position).toBeUndefined();
    expect(longFlattenedStyle?.position).toBeUndefined();

    fireEvent.press(getByRole('button', { name: '收起短期目标详情' }));

    await waitFor(() => {
      expect(getByRole('button', { name: '查看短期目标详情' })).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '收起长期目标详情' }));

    await waitFor(() => {
      expect(queryByText('当天')).toBeNull();
      expect(queryByText('200天')).toBeNull();
    });
  });

  it('renders the stacked quote card with 王群 as the default top quote and hidden back-card copy', async () => {
    const { getByRole, getByText, getByTestId, queryByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到目标设定内容' })));

    await waitFor(() => {
      expect(getByText('失败只有一种，那就是半途而废。')).toBeTruthy();
      expect(getByText('——王群')).toBeTruthy();
      expect(getByTestId('quote-card-top')).toBeTruthy();
      expect(getByTestId('quote-card-back-1')).toBeTruthy();
      expect(getByTestId('quote-card-back-2')).toBeTruthy();
      expect(getByTestId('quote-card-back-3')).toBeTruthy();
      expect(getByTestId('quote-card-back-4')).toBeTruthy();
    });

    expect(queryByText('凡事预则立，不预则废。')).toBeNull();
    expect(queryByText('——《礼记·中庸》')).toBeNull();
    expect(queryByText('不积跬步，无以至千里；不积小流，无以成江海。')).toBeNull();
  });

  it('rotates to the next quote when clicking 换一换 and loops in order', async () => {
    const { getByRole, getByText, queryByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到目标设定内容' })));

    await waitFor(() => {
      expect(getByText('失败只有一种，那就是半途而废。')).toBeTruthy();
      expect(getByText('——王群')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '换一换目标引言' }));

    await waitFor(() => {
      expect(getByText('凡事预则立，不预则废。')).toBeTruthy();
      expect(getByText('——《礼记·中庸》')).toBeTruthy();
    });

    expect(queryByText('失败只有一种，那就是半途而废。')).toBeNull();
  });

  it('uses a strong card-rotation transition instead of a text-only quote swap', async () => {
    const { getByRole, getByTestId } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到目标设定内容' })));

    const topCard = await waitFor(() => getByTestId('quote-card-top'));
    const secondCard = getByTestId('quote-card-back-1');
    const topAnimatedStyle = findStyleEntryWithKeys(topCard.props.style, ['transform', 'opacity']);
    const secondAnimatedStyle = findStyleEntryWithKeys(secondCard.props.style, ['transform', 'opacity']);
    const topStyle = StyleSheet.flatten(topCard.props.style) as { borderWidth?: number; borderColor?: string } | null;
    const backStyle = StyleSheet.flatten(secondCard.props.style) as { borderWidth?: number; borderColor?: string } | null;

    expect(topAnimatedStyle).toBeTruthy();
    expect(secondAnimatedStyle).toBeTruthy();
    expect(topStyle?.borderWidth).toBe(2);
    expect(backStyle?.borderWidth).toBe(2);
    expect(topStyle?.borderColor).toBe('#B98A67');
    expect(backStyle?.borderColor).toBe('#B98A67');

    const topTransform = topAnimatedStyle?.transform as Array<Record<string, unknown>>;
    const secondTransform = secondAnimatedStyle?.transform as Array<Record<string, unknown>>;

    expect(topTransform.some((item) => Object.prototype.hasOwnProperty.call(item, 'rotateX'))).toBe(true);
    expect(topTransform.some((item) => Object.prototype.hasOwnProperty.call(item, 'translateY'))).toBe(true);
    expect(topTransform.some((item) => Object.prototype.hasOwnProperty.call(item, 'scale'))).toBe(true);
    expect(secondTransform.some((item) => Object.prototype.hasOwnProperty.call(item, 'translateY'))).toBe(true);
    expect(secondTransform.some((item) => Object.prototype.hasOwnProperty.call(item, 'scale'))).toBe(true);
  });

  it('uses softer animation timing and roomier spacing for the target-setting detail sections', async () => {
    const { getByRole, getByTestId, getByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到目标设定内容' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '查看短期目标详情' })));

    const shortGoalDetailsWrap = await waitFor(() => getByTestId('short-goal-details-wrap'));
    const detailText = getByText('时间段');
    const detailDivider = getByTestId('short-goal-divider');
    const wrapAnimatedStyle = findStyleEntryWithKeys(shortGoalDetailsWrap.props.style, ['height', 'opacity']);
    const detailWrapStyle = StyleSheet.flatten(shortGoalDetailsWrap.props.style) as {
      overflow?: string;
      paddingTop?: number;
      paddingBottom?: number;
    } | null;
    const dividerStyle = StyleSheet.flatten(detailDivider.props.style) as {
      marginBottom?: number;
    } | null;
    const detailTextStyle = StyleSheet.flatten(detailText.props.style) as {
      marginTop?: number;
    } | null;

    expect(wrapAnimatedStyle).toBeTruthy();
    expect(detailWrapStyle?.overflow).toBe('hidden');
    expect(detailWrapStyle?.paddingTop).toBe(8);
    expect(detailWrapStyle?.paddingBottom).toBe(10);
    expect(dividerStyle?.marginBottom).toBe(14);
    expect(detailTextStyle?.marginTop).toBe(0);
  });

  it('opens 今日心情 from AI路径规划换一换 and returns back to the AI路径规划 page', async () => {
    const { getByRole, getByText, queryByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));

    await waitFor(() => {
      expect(getByText('AI路径规划')).toBeTruthy();
      expect(getByText('学习推荐')).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '打开今日心情页' }));

    await waitFor(() => {
      expect(getByText('今日心情')).toBeTruthy();
      expect(getByRole('button', { name: '返回AI路径规划页' })).toBeTruthy();
    });

    expect(queryByText('学习推荐')).toBeNull();

    fireEvent.press(getByRole('button', { name: '返回AI路径规划页' }));

    await waitFor(() => {
      expect(getByText('AI路径规划')).toBeTruthy();
      expect(getByText('学习推荐')).toBeTruthy();
      expect(queryByText('今日心情')).toBeNull();
    });
  });

  it('renders a four-page horizontal 今日心情 picker with bilingual titles editable inputs and a bottom confirm button', async () => {
    const { getByRole, getByText, getByTestId } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} />,
    );

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '打开今日心情页' })));

    await waitFor(() => {
      expect(getByText('今日心情')).toBeTruthy();
      expect(getByText('Mood Today')).toBeTruthy();
      expect(getByTestId('plan-mood-pager')).toBeTruthy();
      expect(getByTestId('plan-mood-screen-happy')).toBeTruthy();
      expect(getByTestId('plan-mood-screen-worry')).toBeTruthy();
      expect(getByTestId('plan-mood-screen-tired')).toBeTruthy();
      expect(getByTestId('plan-mood-screen-calm')).toBeTruthy();
      expect(getByText('开心')).toBeTruthy();
      expect(getByText('Feeling Happy')).toBeTruthy();
      expect(getByText('烦恼')).toBeTruthy();
      expect(getByText('Feeling Annoyance')).toBeTruthy();
      expect(getByText('疲惫')).toBeTruthy();
      expect(getByText('Feeling Tired')).toBeTruthy();
      expect(getByText('平静')).toBeTruthy();
      expect(getByText('Feeling Calm')).toBeTruthy();
    });

    const pager = getByTestId('plan-mood-pager');
    expect(pager.props.horizontal).toBe(true);
    expect(pager.props.pagingEnabled).toBe(true);

    const happyInput = getByTestId('plan-mood-input-happy');
    fireEvent.changeText(happyInput, '今天状态不错，继续保持。');

    await waitFor(() => {
      expect(getByTestId('plan-mood-input-happy').props.value).toBe('今天状态不错，继续保持。');
    });
    expect(getByRole('button', { name: '确定今日心情' })).toBeTruthy();
  });

  it('requires a second confirmation before leaving 今日心情 and returns to AI路径规划 after confirming', async () => {
    const { getByRole, getByText, getByTestId, queryByText } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} />,
    );
    const moodPageWidth = 362;

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '打开今日心情页' })));

    await waitFor(() => {
      expect(getByTestId('plan-mood-pager')).toBeTruthy();
    });

    await act(async () => {
      fireEvent(getByTestId('plan-mood-pager'), 'momentumScrollEnd', {
        nativeEvent: {
          contentOffset: { x: moodPageWidth * 2, y: 0 },
          layoutMeasurement: { width: moodPageWidth, height: 0 },
        },
      });
      fireEvent.changeText(getByTestId('plan-mood-input-tired'), '先缓一缓，再出发。');
      fireEvent.press(getByRole('button', { name: '确定今日心情' }));
    });

    await waitFor(() => {
      expect(getByText('确认今日心情')).toBeTruthy();
      expect(getByRole('button', { name: '取消心情确认' })).toBeTruthy();
      expect(getByRole('button', { name: '确认心情并返回AI路径规划' })).toBeTruthy();
      expect(queryByText('学习推荐')).toBeNull();
    });

    await act(async () => {
      fireEvent.press(getByRole('button', { name: '确认心情并返回AI路径规划' }));
    });

    await waitFor(() => {
      expect(getByText('学习推荐')).toBeTruthy();
      expect(queryByText('今日心情', { exact: true })).toBeNull();

      expect(getByTestId('plan-mood-echo-note').props.children).toBe('先缓一缓，再出发。');
    });
  });

  it('maps calm to the hard-coded sad asset pair and auto-rotates the two echo cards', async () => {
    const sadPatternAsset = require('../../../../assets/mood/echo/难过图案.png');
    const sadTextAsset = require('../../../../assets/mood/echo/难过文字.png');
    const { getByRole, getByTestId, getByText } = await render(
      <PrimaryTabsScreen onBackToAuth={() => undefined} />,
    );
    const moodPageWidth = 362;

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '打开今日心情页' })));

    await waitFor(() => {
      expect(getByTestId('plan-mood-pager')).toBeTruthy();
    });

    await act(async () => {
      fireEvent(getByTestId('plan-mood-pager'), 'momentumScrollEnd', {
        nativeEvent: {
          contentOffset: { x: moodPageWidth * 3, y: 0 },
          layoutMeasurement: { width: moodPageWidth, height: 0 },
        },
      });
      fireEvent.changeText(getByTestId('plan-mood-input-calm'), '就让情绪像水一样流走吧');
      fireEvent.press(getByRole('button', { name: '确定今日心情' }));
    });

    await act(async () => {
      fireEvent.press(await waitFor(() => getByRole('button', { name: '确认心情并返回AI路径规划' })));
    });

    await waitFor(() => {
      expect(getByTestId('plan-mood-echo-image').props.source).toBe(sadPatternAsset);
      expect(getByTestId('plan-mood-echo-indicator').props.children).toBe('1/2');
      expect(getByTestId('plan-mood-echo-note').props.children).toBe('就让情绪像水一样流走吧');
    });

    // Wait for the real timer to trigger the rotation
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 2700));
    });

    await waitFor(() => {
      expect(getByTestId('plan-mood-echo-image').props.source).toBe(sadTextAsset);
      expect(getByTestId('plan-mood-echo-indicator').props.children).toBe('2/2');
    });
  });

  it('renders the quote stack as lined paper cards with stronger edges and hidden back-card copy', async () => {
    const { getByRole, getByTestId, queryByText } = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => getByRole('button', { name: '切换到目标设定内容' })));

    const topCard = await waitFor(() => getByTestId('quote-card-top'));
    const backCard = getByTestId('quote-card-back-1');
    const topPaperLines = getByTestId('quote-card-top-lines');
    const backPaperLines = getByTestId('quote-card-back-1-lines');
    const topStyle = StyleSheet.flatten(topCard.props.style) as {
      borderWidth?: number;
      borderColor?: string;
      backgroundColor?: string;
    } | null;
    const backStyle = StyleSheet.flatten(backCard.props.style) as {
      borderWidth?: number;
      borderColor?: string;
      backgroundColor?: string;
    } | null;

    expect(topPaperLines).toBeTruthy();
    expect(backPaperLines).toBeTruthy();
    expect(topStyle?.borderWidth).toBe(2);
    expect(backStyle?.borderWidth).toBe(2);
    expect(topStyle?.borderColor).toBe('#B98A67');
    expect(backStyle?.borderColor).toBe('#B98A67');
    expect(topStyle?.backgroundColor).toBe('#F8F1E6');
    expect(backStyle?.backgroundColor).toBe('#F8F1E6');

    expect(queryByText('凡事预则立，不预则废。')).toBeNull();
    expect(queryByText('——《礼记·中庸》')).toBeNull();
  });

  it('cleans up target-setting animations before a second render without animated act warnings', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const firstRender = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    fireEvent.press(await waitFor(() => firstRender.getByRole('button', { name: '切换到计划页' })));
    fireEvent.press(await waitFor(() => firstRender.getByRole('button', { name: '切换到目标设定内容' })));
    fireEvent.press(await waitFor(() => firstRender.getByRole('button', { name: '查看短期目标详情' })));
    fireEvent.press(await waitFor(() => firstRender.getByRole('button', { name: '换一换目标引言' })));

    await firstRender.unmount();

    const secondRender = await render(<PrimaryTabsScreen onBackToAuth={() => undefined} />);

    await waitFor(() => {
      expect(secondRender.getByRole('button', { name: '切换到计划页' })).toBeTruthy();
    });

    const warningMessages = consoleErrorSpy.mock.calls
      .map(([message]) => (typeof message === 'string' ? message : ''))
      .join('\n');

    expect(warningMessages).not.toContain('not wrapped in act');
    consoleErrorSpy.mockRestore();
  });
});
