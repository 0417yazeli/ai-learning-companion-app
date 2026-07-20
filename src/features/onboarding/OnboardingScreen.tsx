import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OnboardingChipPhysics } from './OnboardingChipPhysics';

const MOBILE_CANVAS_WIDTH = 402;
const IS_TEST = process.env.NODE_ENV === 'test';

type OnboardingScreenProps = {
  onBackToTabs?: () => void;
};

type PersonaChip = {
  key: string;
  label: string;
  color: string;
  width: number;
  height: number;
  left: number | string;
  top: number | string;
  rotate: string;
};

type PersonaStep = {
  key: string;
  titleLines: [string, string?];
  subtitle?: string;
  chips: PersonaChip[];
  primaryLabel: string;
  layout: {
    titleMarginTop: number;
    subtitleMarginTop?: number;
    progressMarginTop: number;
    chipsMarginTop: number;
    chipOffsetY?: number;
    chipTextSize?: number;
    firstButtonMarginBottom?: number;
    dualButtonsMarginBottom?: number;
    enterButtonMarginBottom?: number;
  };
};

const steps: PersonaStep[] = [
  {
    key: 'step1',
    titleLines: ['Step1:选择你当前的学习阶段', '与核心目标'],
    subtitle: '为了给您提供个性化服务，我们将为您进行分类选择',
    primaryLabel: '下一张',
    layout: {
      titleMarginTop: 104,
      subtitleMarginTop: 22,
      progressMarginTop: 64,
      chipsMarginTop: 0,
      chipOffsetY: 0,
      chipTextSize: 15,
      firstButtonMarginBottom: 42,
    },
    chips: [
      { key: 'subject', label: '学科知识点', color: '#F8967A', width: 120, height: 40, left: 10, top: '35%', rotate: '-15deg' },
      { key: 'postgraduate', label: '考研', color: '#FFC782', width: 90, height: 40, left: 8, top: '50%', rotate: '0deg' },
      { key: 'exam', label: '考试', color: '#91C2F2', width: 80, height: 40, left: '35%', top: '40%', rotate: '0deg' },
      { key: 'project', label: '项目实践', color: '#A7D98B', width: 110, height: 40, left: '55%', top: '32%', rotate: '25deg' },
      { key: 'certificate', label: '考职业证书', color: '#D3A2F2', width: 130, height: 40, left: '35%', top: '55%', rotate: '10deg' },
      { key: 'skill', label: '技能提升', color: '#FFC782', width: 100, height: 40, left: '65%', top: '42%', rotate: '30deg' },
      { key: 'career', label: '职场提升', color: '#91C2F2', width: 100, height: 40, left: '55%', top: '65%', rotate: '15deg' },
      { key: 'student', label: '在校大学生', color: '#F8967A', width: 220, height: 40, left: '20%', top: '75%', rotate: '0deg' },
    ],
  },
  {
    key: 'step2',
    titleLines: ['Step2:你更倾向于哪种学习方', '式?'],
    primaryLabel: '下一张',
    layout: {
      titleMarginTop: 104,
      progressMarginTop: 64,
      chipsMarginTop: 12,
      chipOffsetY: -282,
      chipTextSize: 20,
      dualButtonsMarginBottom: 76,
    },
    chips: [
      { key: 'group', label: '小组讨论', color: '#EE8E71', width: 150, height: 58, left: 38, top: 405, rotate: '-33deg' },
      { key: 'mindmap', label: '思维导图', color: '#7FB2E1', width: 110, height: 46, left: 128, top: 349, rotate: '8deg' },
      { key: 'between', label: '时间管理', color: '#B88EE8', width: 95, height: 126, left: 225, top: 276, rotate: '-33deg' },
      { key: 'practice', label: '互动练习', color: '#AFCC7B', width: 128, height: 58, left: 156, top: 414, rotate: '-33deg' },
      { key: 'reading', label: '文字阅读', color: '#7CB0E1', width: 155, height: 60, left: 255, top: 474, rotate: '33deg' },
      { key: 'video', label: '视频课程', color: '#EE8E71', width: 198, height: 52, left: 71, top: 566, rotate: '0deg' },
      { key: 'task', label: '安排计划学习', color: '#F4BF72', width: 100, height: 160, left: 305, top: 325, rotate: '18deg' },
    ],
  },
  {
    key: 'step3',
    titleLines: ['Step3:什么因素最制约你的学习', '或职业发展?'],
    primaryLabel: '下一张',
    layout: {
      titleMarginTop: 104,
      progressMarginTop: 64,
      chipsMarginTop: 10,
      chipOffsetY: -286,
      chipTextSize: 19,
      dualButtonsMarginBottom: 72,
    },
    chips: [
      { key: 'career', label: '职业方向模糊', color: '#EE8E71', width: 148, height: 62, left: 39, top: 315, rotate: '-13deg' },
      { key: 'knowledge', label: '知识体系零散', color: '#B88EE8', width: 132, height: 56, left: 116, top: 390, rotate: '-10deg' },
      { key: 'resource', label: '缺乏资源', color: '#7FB2E1', width: 108, height: 46, left: 130, top: 474, rotate: '4deg' },
      { key: 'outside', label: '外界因素', color: '#EE8E71', width: 158, height: 58, left: 36, top: 453, rotate: '33deg' },
      { key: 'time', label: '时间碎片化', color: '#AFCC7B', width: 160, height: 60, left: 154, top: 515, rotate: '-33deg' },
      { key: 'family', label: '缺乏人脉', color: '#F4BF72', width: 98, height: 165, left: 282, top: 290, rotate: '18deg' },
      { key: 'habit', label: '缺乏学习氛围', color: '#AFCC7B', width: 100, height: 160, left: 208, top: 342, rotate: '-33deg' },
      { key: 'motivation', label: '缺乏动力', color: '#7CB0E1', width: 150, height: 60, left: 248, top: 541, rotate: '33deg' },
      { key: 'delay', label: '拖延', color: '#F2BF71', width: 94, height: 44, left: 35, top: 607, rotate: '0deg' },
      { key: 'hard', label: '知识点难懂', color: '#EE8E71', width: 212, height: 52, left: 75, top: 694, rotate: '0deg' },
    ],
  },
  {
    key: 'step4',
    titleLines: ['Step4:如果要提升自己，你觉得现', '在最大的挑战是什么?'],
    primaryLabel: '下一张',
    layout: {
      titleMarginTop: 104,
      progressMarginTop: 64,
      chipsMarginTop: 10,
      chipOffsetY: -284,
      chipTextSize: 20,
      dualButtonsMarginBottom: 74,
    },
    chips: [
      { key: 'energy', label: '精力分散', color: '#EE8E71', width: 146, height: 56, left: 42, top: 411, rotate: '33deg' },
      { key: 'platform', label: '没有实践平台', color: '#B88EE8', width: 160, height: 58, left: 145, top: 389, rotate: '-8deg' },
      { key: 'target', label: '目标太杂', color: '#F2BF71', width: 102, height: 44, left: 38, top: 528, rotate: '0deg' },
      { key: 'knowledge', label: '基础知识薄弱', color: '#AFCC7B', width: 146, height: 58, left: 142, top: 459, rotate: '-33deg' },
      { key: 'career', label: '缺乏优质资源', color: '#F4BF72', width: 100, height: 160, left: 304, top: 337, rotate: '18deg' },
      { key: 'skill', label: '专业技能不足', color: '#7CB0E1', width: 152, height: 60, left: 252, top: 514, rotate: '33deg' },
      { key: 'outside', label: '容易被外界影响', color: '#EE8E71', width: 212, height: 52, left: 76, top: 594, rotate: '0deg' },
    ],
  },
  {
    key: 'step5',
    titleLines: ['Step5:你希望通过AI学习搭子获', '得哪些具体的帮助?'],
    primaryLabel: '进入',
    layout: {
      titleMarginTop: 104,
      progressMarginTop: 64,
      chipsMarginTop: 10,
      chipOffsetY: -286,
      chipTextSize: 20,
      enterButtonMarginBottom: 72,
    },
    chips: [
      { key: 'track', label: '进度监督', color: '#B88EE8', width: 150, height: 58, left: 28, top: 430, rotate: '33deg' },
      { key: 'practice', label: '实践指导', color: '#7FB2E1', width: 118, height: 46, left: 116, top: 430, rotate: '4deg' },
      { key: 'habit', label: '习惯养成', color: '#AFCC7B', width: 100, height: 160, left: 224, top: 279, rotate: '-33deg' },
      { key: 'personal', label: '个性化支持', color: '#F4BF72', width: 100, height: 160, left: 304, top: 328, rotate: '18deg' },
      { key: 'plan', label: '规划制定', color: '#AFCC7B', width: 152, height: 60, left: 148, top: 494, rotate: '-33deg' },
      { key: 'qa', label: '问题解答', color: '#7CB0E1', width: 154, height: 60, left: 255, top: 561, rotate: '33deg' },
      { key: 'skill', label: '技能提升', color: '#F2BF71', width: 102, height: 44, left: 36, top: 576, rotate: '0deg' },
      { key: 'match', label: '职业衔接与能力匹配', color: '#EE8E71', width: 236, height: 52, left: 75, top: 694, rotate: '0deg' },
    ],
  },
] as const;

export function OnboardingScreen({ onBackToTabs }: OnboardingScreenProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const step = steps[stepIndex];
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === steps.length - 1;
  const isStep1 = step.key === 'step1';
  const titleMarginTop = step.layout.titleMarginTop;
  const subtitleMarginTop = step.layout.subtitleMarginTop ?? 22;

  const handleBack = () => {
    if (isFirstStep) {
      onBackToTabs?.();
      return;
    }

    setStepIndex((value) => value - 1);
  };

  const handlePrimary = () => {
    if (isLastStep) {
      onBackToTabs?.();
      return;
    }

    setStepIndex((value) => value + 1);
  };

  return (
    <View style={styles.page}>
      <View style={styles.deviceShell}>
        <View style={styles.canvas}>
          <View style={styles.statusBar}>
            <Text style={styles.timeText}>9:41</Text>
            <View style={styles.statusIcons}>
              <View style={styles.signalWrap}>
                <View style={[styles.signalBar, styles.signalBar1]} />
                <View style={[styles.signalBar, styles.signalBar2]} />
                <View style={[styles.signalBar, styles.signalBar3]} />
                <View style={[styles.signalBar, styles.signalBar4]} />
              </View>
              <View style={styles.wifiWrap}>
                <View style={styles.wifiArcOuter} />
                <View style={styles.wifiArcInner} />
                <View style={styles.wifiDot} />
              </View>
              <View style={styles.batteryWrap}>
                <View style={styles.batteryBody}>
                  <View style={styles.batteryLevel} />
                </View>
                <View style={styles.batteryCap} />
              </View>
            </View>
          </View>

          <View style={styles.topActions}>
            <Pressable accessibilityRole="button" accessibilityLabel={isFirstStep ? '返回一级页面' : '返回上一步'} onPress={handleBack} style={styles.backButton}>
              <Text style={[styles.backButtonText, !isFirstStep && !isStep1 ? styles.backButtonDim : null]}>{'<'}</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="跳过画像引导"
              onPress={onBackToTabs}
              style={styles.skipButton}
            >
              <Text style={styles.skipText}>跳过</Text>
            </Pressable>
          </View>

          <View style={[styles.titleWrap, { marginTop: titleMarginTop }]}>
            <Text style={styles.title}>{step.titleLines[0]}</Text>
            {step.titleLines[1] ? <Text style={styles.title}>{step.titleLines[1]}</Text> : null}
          </View>

          {step.subtitle ? (
            <Text style={[styles.subtitle, { marginTop: subtitleMarginTop }, isStep1 ? styles.step1Subtitle : null]}>{step.subtitle}</Text>
          ) : (
            <View style={styles.subtitleSpacer} />
          )}

          <View style={[styles.progressRow, { marginTop: step.layout.progressMarginTop }]}>
            {steps.map((item, index) => (
              <View
                key={item.key}
                style={[
                  styles.progressBlock,
                  index <= stepIndex ? styles.progressActive : null,
                ]}
              />
            ))}
          </View>

          <View style={[styles.chipsArea, { marginTop: step.layout.chipsMarginTop }, isStep1 ? styles.step1ChipsArea : null]}>
            <OnboardingChipPhysics key={step.key} chips={step.chips} />
          </View>

          {isFirstStep ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="下一张"
              onPress={handlePrimary}
              style={[styles.firstPrimary, { marginBottom: step.layout.firstButtonMarginBottom ?? 154 }]}
            >
              <Text style={styles.firstPrimaryText}>下一张</Text>
            </Pressable>
          ) : isLastStep ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="进入应用"
              onPress={handlePrimary}
              style={[styles.enterButton, { marginBottom: step.layout.enterButtonMarginBottom ?? 150 }]}
            >
              <Text style={styles.enterButtonText}>{step.primaryLabel}</Text>
            </Pressable>
          ) : (
            <View style={[styles.bottomActions, { marginBottom: step.layout.dualButtonsMarginBottom ?? 148 }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="上一张"
                onPress={() => setStepIndex((value) => Math.max(0, value - 1))}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>上一张</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isLastStep ? '进入应用' : '下一张'}
                onPress={handlePrimary}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>{step.primaryLabel}</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.homeIndicator} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F4EFE7',
    alignItems: 'center',
  },
  deviceShell: {
    flex: 1,
    width: '100%',
    maxWidth: MOBILE_CANVAS_WIDTH,
  },
  canvas: {
    flex: 1,
    backgroundColor: '#F4EFE7',
    overflow: 'hidden',
  },
  statusBar: {
    height: 47,
    paddingTop: 17,
    paddingHorizontal: 33,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  signalWrap: {
    width: 17,
    height: 11,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  signalBar: {
    width: 3,
    backgroundColor: '#000000',
    borderRadius: 1,
  },
  signalBar1: {
    height: 4,
  },
  signalBar2: {
    height: 6,
  },
  signalBar3: {
    height: 8,
  },
  signalBar4: {
    height: 11,
  },
  wifiWrap: {
    width: 16,
    height: 12,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  wifiArcOuter: {
    position: 'absolute',
    bottom: 2,
    width: 15,
    height: 8,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 1.6,
    borderBottomWidth: 0,
    borderColor: '#000000',
  },
  wifiArcInner: {
    position: 'absolute',
    bottom: 2,
    width: 10,
    height: 5,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 1.4,
    borderBottomWidth: 0,
    borderColor: '#000000',
  },
  wifiDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#000000',
  },
  batteryWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  batteryBody: {
    width: 22,
    height: 11,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#000000',
    opacity: 0.7,
    padding: 1.5,
  },
  batteryLevel: {
    flex: 1,
    borderRadius: 2,
    backgroundColor: '#000000',
  },
  batteryCap: {
    width: 1.4,
    height: 4,
    borderRadius: 1,
    backgroundColor: '#000000',
    opacity: 0.5,
  },
  topActions: {
    marginTop: 12,
    paddingHorizontal: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#7A3C10',
    fontSize: 24,
    lineHeight: 24,
    fontWeight: '400',
  },
  backButtonDim: {
    color: '#A7A7A7',
  },
  skipButton: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  skipText: {
    color: '#8E8E8E',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  titleWrap: {
    alignItems: 'center',
  },
  title: {
    color: '#8B4A18',
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '600',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 22,
    textAlign: 'center',
    color: '#848484',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    paddingHorizontal: 34,
  },
  step1Subtitle: {
    color: '#A6A6A6',
    fontSize: 13,
    lineHeight: 18,
    paddingHorizontal: 40,
  },
  subtitleSpacer: {
    height: 42,
    marginTop: 22,
  },
  progressRow: {
    marginTop: 42,
    paddingHorizontal: 40,
    flexDirection: 'row',
    gap: 9,
  },
  progressBlock: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#ECECEC',
  },
  progressActive: {
    backgroundColor: '#F59A22',
  },
  chipsArea: {
    flex: 1,
    position: 'relative',
    transform: [{ scale: 0.625 }],
  },
  step1ChipsArea: {
    flex: 1,
    width: '100%',
    position: 'relative',
    transform: [{ scale: 1 }],
  },
  firstPrimary: {
    alignSelf: 'center',
    width: 320,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F4C788',
    alignItems: 'center',
    justifyContent: 'center',
  },
  firstPrimaryText: {
    color: '#8B4A18',
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '400',
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 36,
    paddingHorizontal: 40,
    justifyContent: 'space-between',
  },
  secondaryButton: {
    width: 102,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F4F4F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#F0BE73',
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '400',
  },
  primaryButton: {
    width: 214,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F4C788',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#8B4A18',
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '400',
  },
  enterButton: {
    alignSelf: 'center',
    width: 320,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F4C788',
    alignItems: 'center',
    justifyContent: 'center',
  },
  enterButtonText: {
    color: '#8B4A18',
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '400',
  },
  homeIndicator: {
    position: 'absolute',
    left: 118,
    bottom: 7,
    width: 168,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#0A0A0A',
  },
});
