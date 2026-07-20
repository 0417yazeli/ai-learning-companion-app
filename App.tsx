import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';

import { ExamPlanFormScreen, ExamPlanFormValues } from './src/features/exam-plan-form/ExamPlanFormScreen';
import { ExamPlanResultScreen } from './src/features/exam-plan-result/ExamPlanResultScreen';
import { PersonaProfileScreen } from './src/features/persona-profile/PersonaProfileScreen';
import { LoginRegisterScreen } from './src/features/login-register/LoginRegisterScreen';
import { MoodPickerScreen } from './src/features/mood-picker/MoodPickerScreen';
import type { MoodKey as PickerMoodKey } from './src/features/mood-picker/MoodPickerScreen';
import { MoodScreen } from './src/features/mood/MoodScreen';
import { OnboardingScreen } from './src/features/onboarding/OnboardingScreen';
import { PrimaryTabsScreen, type TabKey } from './src/features/primary-tabs/PrimaryTabsScreen';
import { DailyTaskScreen } from './src/features/daily-task/DailyTaskScreen';
import { StudyCheckinScreen } from './src/features/study-checkin/StudyCheckinScreen';

type Stage =
  | 'auth'
  | 'tabs'
  | 'onboarding'
  | 'mood'
  | 'mood-picker'
  | 'exam-plan-form'
  | 'exam-plan-result'
  | 'checkin'
  | 'daily-task'
  | 'persona';

const DEFAULT_EXAM_FORM: ExamPlanFormValues = {
  examDate: new Date(2025, 9, 11),
  examSubject: '计算机组成原理',
  targetScore: '90',
};

type MoodEcho = { moodKey: PickerMoodKey; text: string } | null;

export default function App() {
  const [stage, setStage] = useState<Stage>('auth');
  const [examFormValues, setExamFormValues] = useState<ExamPlanFormValues>(DEFAULT_EXAM_FORM);
  const [firstTaskReturnPending, setFirstTaskReturnPending] = useState(false);
  const [initialTab, setInitialTab] = useState<TabKey | undefined>(undefined);
  const [moodEcho, setMoodEcho] = useState<MoodEcho>(null);
  // 控制考试规划表单页是否播放入场动画
  // 从 Result 返回时设为 false，避免重复播放
  const [animateExamForm, setAnimateExamForm] = useState(true);

  return (
    <>
      {stage === 'auth' ? (
        <LoginRegisterScreen
          onEnterApp={() => setStage('onboarding')}
          onEnterGuest={() => setStage('tabs')}
        />
      ) : stage === 'tabs' ? (
        <PrimaryTabsScreen
          onBackToAuth={() => setStage('auth')}
          onOpenOnboarding={() => setStage('onboarding')}
          onOpenMood={() => setStage('mood')}
          onOpenMoodPicker={() => setStage('mood-picker')}
          onOpenExamPlanForm={() => {
            setAnimateExamForm(true);
            setStage('exam-plan-form');
          }}
          onOpenCheckin={() => setStage('checkin')}
          onOpenDailyTask={() => setStage('daily-task')}
          onOpenPersona={() => {
            setFirstTaskReturnPending(true);
            setStage('persona');
          }}
          initialShowFirstTaskModal={firstTaskReturnPending}
          onFirstTaskModalConsumed={() => setFirstTaskReturnPending(false)}
          initialTab={initialTab}
          moodEcho={moodEcho}
        />
      ) : stage === 'onboarding' ? (
        <OnboardingScreen onBackToTabs={() => setStage('tabs')} />
      ) : stage === 'mood' ? (
        <MoodScreen onBackToTabs={() => setStage('tabs')} />
      ) : stage === 'mood-picker' ? (
        <MoodPickerScreen
          onBackToPlan={(tab) => {
            if (tab) setInitialTab(tab as TabKey);
            setStage('tabs');
          }}
          onConfirm={(payload) => setMoodEcho({ moodKey: payload.moodKey, text: payload.text })}
        />
      ) : stage === 'exam-plan-form' ? (
        <ExamPlanFormScreen
          values={examFormValues}
          onChange={setExamFormValues}
          onBackToTabs={() => {
            setAnimateExamForm(true);
            setStage('tabs');
          }}
          onOpenExamPlanResult={() => setStage('exam-plan-result')}
          disableEnterAnimation={!animateExamForm}
        />
      ) : stage === 'exam-plan-result' ? (
        <ExamPlanResultScreen
          onBackToForm={() => {
            setAnimateExamForm(false);
            setStage('exam-plan-form');
          }}
        />
      ) : stage === 'checkin' ? (
        <StudyCheckinScreen onBackToTabs={() => setStage('tabs')} checkedInToday={true} />
      ) : stage === 'persona' ? (
        <PersonaProfileScreen onBackToTabs={() => setStage('tabs')} />
      ) : (
        <DailyTaskScreen onBackToTabs={() => setStage('tabs')} />
      )}
      <StatusBar style="dark" />
    </>
  );
}
