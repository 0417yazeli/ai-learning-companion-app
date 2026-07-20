import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { LegalDocumentSheet } from './legal/LegalDocumentSheet';
import { userAgreementContent } from './legal/userAgreementContent';
import { privacyPolicyContent } from './legal/privacyPolicyContent';

type AuthMode = 'code' | 'account';
type AuthScreen = 'login' | 'register' | 'forgot-password';
type IntroStage = 'intro-1' | 'intro-2' | 'intro-3';
type Stage = 'entry' | 'auth' | 'splash' | IntroStage;
type LegalSheetKind = 'user-agreement' | 'privacy-policy';
type IntroEventPayload = {
  event: 'exposure' | 'skip_click' | 'transition_success';
  screen: IntroStage | 'entry';
};

const MOBILE_CANVAS_WIDTH = 402;
const MOBILE_CANVAS_HEIGHT = 874;
const SPLASH_DURATION_MS = process.env.NODE_ENV === 'test' ? 10 : 1200;
const INTRO_PRELOAD_TIMEOUT_MS = process.env.NODE_ENV === 'test' ? 80 : 1500;
const INTRO_PRELOAD_RETRY_LIMIT = 1;

type LoginRegisterScreenProps = {
  onEnterApp?: () => void;
  onEnterGuest?: () => void;
  onIntroEvent?: (payload: IntroEventPayload) => void;
  introAssetPreloader?: () => Promise<void>;
  introPreloadTimeoutMs?: number;
};

const assets = {
  bottom: require('../../../assets/login-register/bottom.png'),
  back: require('../../../assets/login-register/back.png'),
  profile: require('../../../assets/login-register/profile.png'),
  lock: require('../../../assets/login-register/lock.png'),
  key: require('../../../assets/login-register/key.png'),
  qq: require('../../../assets/login-register/QQ.png'),
  wechat: require('../../../assets/login-register/wechat.png'),
  appLogo: require('../../../assets/login-register-figma/app_logo.png'),
  authMascot: require('../../../assets/login-register-figma/auth_mascot.png'),
  entryGuest: require('../../../assets/login-register-figma/entry_guest.png'),
  entryLogin: require('../../../assets/login-register-figma/entry_login.png'),
  entryGroupLeft: require('../../../assets/login-register-figma/entry_group_left.png'),
  entryGroupRight: require('../../../assets/login-register-figma/entry_group_right.png'),
  introScreen1: require('../../../assets/login-register-figma/intro_screen_1.png'),
  introScreen2: require('../../../assets/login-register-figma/intro_screen_2.png'),
  introScreen3: require('../../../assets/login-register-figma/intro_screen_3.png'),
} as const;

const introScreens = [
  {
    stage: 'intro-1' as const,
    backgroundColor: '#C6E5FF',
    art: assets.introScreen1,
    artStyle: { left: 26, top: 174, width: 345, height: 397 },
    body: 'AI智能分析你的学习习惯，为你量身推荐专属内容。',
    bodyStyle: { left: 38, top: 632, width: 326, fontSize: 20, lineHeight: 28 },
    activeDot: 0,
  },
  {
    stage: 'intro-2' as const,
    backgroundColor: '#FFC5BE',
    art: assets.introScreen2,
    artStyle: { left: 23, top: 221, width: 340.24, height: 355 },
    body: '你的专属学习伴侣随时待命！进步路上不孤单 。',
    bodyStyle: { left: 60, top: 632, width: 282, fontSize: 16, lineHeight: 22 },
    activeDot: 1,
  },
  {
    stage: 'intro-3' as const,
    backgroundColor: '#FFD9AB',
    art: assets.introScreen3,
    artStyle: { left: 40, top: 161, width: 319.93, height: 410 },
    body: '移动学习新体验，融入生活的每一刻，便捷反馈一路相伴~',
    bodyStyle: { left: 29, top: 632, width: 344, fontSize: 20, lineHeight: 28 },
    activeDot: 2,
  },
] as const;

function isIntroStage(stage: Stage): stage is IntroStage {
  return stage === 'intro-1' || stage === 'intro-2' || stage === 'intro-3';
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return await Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new Error('intro-preload-timeout')), timeoutMs);
    }),
  ]);
}

async function preloadIntroAssetsWithRetry(preloader: () => Promise<void>, timeoutMs: number, retryLimit: number) {
  for (let attempt = 0; attempt <= retryLimit; attempt += 1) {
    try {
      await withTimeout(preloader(), timeoutMs);
      return true;
    } catch {
      // Retry once before falling back to the entry screen.
    }
  }
  return false;
}

async function defaultIntroAssetPreloader() {
  try {
    Image.resolveAssetSource(assets.introScreen1);
    Image.resolveAssetSource(assets.introScreen2);
    Image.resolveAssetSource(assets.introScreen3);
  } catch {
    // Web asset resolution can be eager and environment-specific.
    // These bundled assets still render correctly even if resolveAssetSource is unavailable.
  }
}

export function LoginRegisterScreen({
  onEnterApp,
  onEnterGuest,
  onIntroEvent,
  introAssetPreloader,
  introPreloadTimeoutMs,
}: LoginRegisterScreenProps) {
  const [stage, setStage] = useState<Stage>('splash');
  const [mode, setMode] = useState<AuthMode>('code');
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [isAgreementChecked, setIsAgreementChecked] = useState(false);
  const [legalSheet, setLegalSheet] = useState<LegalSheetKind | null>(null);
  const fallbackTriggeredRef = useRef(false);
  const reportIntroEvent = useMemo(
    () => (payload: IntroEventPayload) => {
      onIntroEvent?.(payload);
      console.info('[intro-event]', payload.event, payload.screen);
    },
    [onIntroEvent]
  );

  // 切到任一 auth 屏时，强制重置勾选状态（保证每屏独立从 false 开始）
  useEffect(() => {
    setIsAgreementChecked(false);
  }, [stage, authScreen]);

  useEffect(() => {
    fallbackTriggeredRef.current = false;

    void preloadIntroAssetsWithRetry(
      introAssetPreloader ?? defaultIntroAssetPreloader,
      introPreloadTimeoutMs ?? INTRO_PRELOAD_TIMEOUT_MS,
      INTRO_PRELOAD_RETRY_LIMIT
    ).then((isReady) => {
      if (!isReady) {
        fallbackTriggeredRef.current = true;
        reportIntroEvent({ event: 'transition_success', screen: 'entry' });
        setStage('entry');
      }
    });

    const timer = setTimeout(() => {
      if (!fallbackTriggeredRef.current) {
        setStage('intro-1');
      }
    }, SPLASH_DURATION_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [introAssetPreloader, introPreloadTimeoutMs, reportIntroEvent]);

  useEffect(() => {
    if (!isIntroStage(stage)) {
      return;
    }

    reportIntroEvent({ event: 'exposure', screen: stage });
  }, [reportIntroEvent, stage]);

  let body: ReactNode;

  if (stage === 'splash') {
    body = (
      <CanvasRoot>
        <View style={styles.splashScreen}>
          <StatusBarArtwork />
          <Image source={assets.bottom} style={styles.splashBottom} resizeMode="stretch" />
          <View style={styles.splashLogoGroup}>
            <View style={styles.splashLogoTopRow}>
              <View style={styles.splashLogoBadge}>
                <Image source={assets.appLogo} style={styles.splashLogoImage} resizeMode="contain" />
              </View>
              <Text style={styles.splashCnTitle}>灵犀学伴</Text>
            </View>
            <Text style={[styles.splashEnTitle, styles.splashEnTitleCenter]}>Sync Study</Text>
          </View>
          <View style={styles.splashCharacters}>
            <Image source={assets.entryGroupLeft} style={styles.splashCharacterLeft} resizeMode="contain" />
            <Image source={assets.entryGroupRight} style={styles.splashCharacterRight} resizeMode="contain" />
          </View>
          <Text style={styles.splashSlogan}>与你的学习搭子一起智能学习</Text>
          <HomeIndicator />
        </View>
      </CanvasRoot>
    );
  } else if (isIntroStage(stage)) {
    body = (
      <CanvasRoot>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          accessibilityLabel="开屏页滑动容器"
          onMomentumScrollEnd={(event) => {
            const page = Math.round(event.nativeEvent.contentOffset.x / MOBILE_CANVAS_WIDTH);
            const nextStage = introScreens[page]?.stage;

            if (nextStage && nextStage !== stage) {
              reportIntroEvent({ event: 'transition_success', screen: nextStage });
              setStage(nextStage);
            }
          }}
        >
          {introScreens.map((screen) => (
            <IntroScreen
              key={screen.stage}
              screen={screen}
              onSkip={() => {
                reportIntroEvent({ event: 'skip_click', screen: stage });
                reportIntroEvent({ event: 'transition_success', screen: 'entry' });
                setStage('entry');
              }}
            />
          ))}
        </ScrollView>
      </CanvasRoot>
    );
  } else if (stage === 'entry') {
    body = (
      <CanvasRoot>
        <View style={styles.entryScreen}>
          <StatusBarArtwork />
          <Image source={assets.bottom} style={styles.entryBottom} resizeMode="stretch" />
          <Image source={assets.entryGuest} style={styles.entryGuestArt} resizeMode="contain" />
          <Image source={assets.entryLogin} style={styles.entryLoginArt} resizeMode="contain" />

          <View style={styles.entryLogoWrap}>
            <Image source={assets.appLogo} style={styles.entryLogo} resizeMode="contain" />
          </View>

          <Text style={styles.entryTitle} numberOfLines={1}>与你的学习搭子一起智能学习</Text>
          <Text style={styles.entrySubtitle} numberOfLines={1}>Smart Study with Your buddy</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="游客模式"
            onPress={onEnterGuest ?? onEnterApp}
            style={styles.entryGuestButton}
          >
            <Text style={styles.entryGuestButtonText}>游客</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="登录入口"
            onPress={() => {
              setMode('code');
              setAuthScreen('login');
              setStage('auth');
            }}
            style={styles.entryLoginButtonWrap}
          >
            <View style={styles.entryLoginButtonShadow} />
            <View style={styles.entryLoginButton}>
              <Text style={styles.entryLoginButtonText}>登录</Text>
            </View>
          </Pressable>
          <HomeIndicator />
        </View>
      </CanvasRoot>
    );
  } else if (authScreen === 'register') {
    body = (
      <CanvasRoot>
        <AuthChrome title="注册" subtitle="我们等你好久了！" backLabel="返回登录页" onBack={() => setAuthScreen('login')}>
          <Label x={40} y={266} text="账号" />
          <Label x={40} y={378} text="密码" />
          <InputPill x={40} y={308} placeholder="请输入账号" icon={assets.profile} />
          <InputPill
            x={40}
            y={420}
            placeholder="请输入密码"
            icon={assets.lock}
            secureTextEntry
            toggleLabel="切换注册密码显示-1"
          />
          <InputPill
            x={40}
            y={483}
            placeholder="重新确认密码"
            icon={assets.key}
            secureTextEntry
            toggleLabel="切换注册密码显示-2"
          />

          <PrimaryButton
            x={40}
            y={583}
            width={322}
            label="注册"
            accessibilityLabel="立即注册"
            onPress={onEnterApp}
          />

          <AgreementBlock
            y={638}
            checked={isAgreementChecked}
            onToggle={() => setIsAgreementChecked((value) => !value)}
            onOpenUserAgreement={() => setLegalSheet('user-agreement')}
            onOpenPrivacyPolicy={() => setLegalSheet('privacy-policy')}
          />

          <InlineHelper
            x={147}
            y={716}
            prefix="已有账号？"
            action="立即登录"
            accessibilityLabel="立即登录"
            onPress={() => setAuthScreen('login')}
          />

          <ThirdPartyBlock />
        </AuthChrome>
      </CanvasRoot>
    );
  } else if (authScreen === 'forgot-password') {
    body = (
      <CanvasRoot>
        <AuthChrome
          title="忘记密码"
          backLabel="返回账号登录"
          onBack={() => {
            setMode('account');
            setAuthScreen('login');
          }}
        >
          <Label x={40} y={266} text="手机号" />
          <Label x={40} y={378} text="验证码" />
          <InputPill x={40} y={308} placeholder="请输入账号" icon={assets.profile} />
          <CodeInputPill x={40} y={420} placeholder="请输入验证码" actionText="获取验证码" />
          <InputPill
            x={40}
            y={483}
            placeholder="请设置新的登录密码"
            icon={assets.lock}
            secureTextEntry
            toggleLabel="切换忘记密码新密码显示"
          />
          <Text style={styles.passwordHint}>8-16位（大写字母+小写字母+数字）密码</Text>

          <PrimaryButton
            x={40}
            y={583}
            width={322}
            label="确认更换"
            accessibilityLabel="确认更换"
            onPress={() => {
              setMode('account');
              setAuthScreen('login');
            }}
          />

          <AgreementBlock
            y={638}
            checked={isAgreementChecked}
            onToggle={() => setIsAgreementChecked((value) => !value)}
            onOpenUserAgreement={() => setLegalSheet('user-agreement')}
            onOpenPrivacyPolicy={() => setLegalSheet('privacy-policy')}
          />
        </AuthChrome>
      </CanvasRoot>
    );
  } else {
    body = (
      <CanvasRoot>
        <AuthChrome
          title="欢迎登录"
          subtitle="我们等你好久了！"
          backLabel="返回引导页"
          loginMode={mode}
          onBack={() => setStage('entry')}
          onSelectCode={() => setMode('code')}
          onSelectAccount={() => setMode('account')}
        >
          {mode === 'code' ? (
            <>
              <Label x={40} y={326} text="手机号" />
              <Label x={40} y={433} text="验证码" />
              <InputPill x={40} y={363} placeholder="请输入手机号" icon={assets.profile} />
              <CodeInputPill x={40} y={470} placeholder="请输入验证码" actionText="获取验证码" />
              <InlineHelper
                x={42}
                y={528}
                prefix="还没账户？"
                action="去注册"
                accessibilityLabel="去注册"
                onPress={() => setAuthScreen('register')}
              />
              <PrimaryButton
                x={40}
                y={570}
                width={322}
                label="登录"
                accessibilityLabel="立即登录"
                onPress={onEnterApp}
              />
              <AgreementBlock
                y={625}
                checked={isAgreementChecked}
                onToggle={() => setIsAgreementChecked((value) => !value)}
                onOpenUserAgreement={() => setLegalSheet('user-agreement')}
                onOpenPrivacyPolicy={() => setLegalSheet('privacy-policy')}
              />
            </>
          ) : (
            <>
              <Label x={40} y={326} text="账号" />
              <Label x={40} y={433} text="密码" />
              <InputPill x={40} y={363} placeholder="请输入账号" icon={assets.profile} />
              <InputPill
                x={40}
                y={470}
                placeholder="请输入密码"
                icon={assets.lock}
                secureTextEntry
                toggleLabel="切换账号登录密码显示"
              />
              <InlineHelper
                x={42}
                y={528}
                prefix="还没账户？"
                action="去注册"
                accessibilityLabel="去注册"
                onPress={() => setAuthScreen('register')}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="忘记密码"
                onPress={() => setAuthScreen('forgot-password')}
                style={styles.forgotPasswordButton}
              >
                <Text style={styles.forgotPasswordText}>忘记密码</Text>
              </Pressable>
              <PrimaryButton
                x={40}
                y={570}
                width={322}
                label="登录"
                accessibilityLabel="立即登录"
                onPress={onEnterApp}
              />
              <AgreementBlock
                y={625}
                checked={isAgreementChecked}
                onToggle={() => setIsAgreementChecked((value) => !value)}
                onOpenUserAgreement={() => setLegalSheet('user-agreement')}
                onOpenPrivacyPolicy={() => setLegalSheet('privacy-policy')}
              />
            </>
          )}

          <ThirdPartyBlock />
        </AuthChrome>
      </CanvasRoot>
    );
  }

  return (
    <>
      {body}
      <LegalDocumentSheet
        visible={legalSheet !== null}
        title={legalSheet === 'user-agreement' ? '用户协议' : '隐私政策'}
        effectiveDate={legalSheet === 'privacy-policy' ? '最近更新：2026 年 7 月 15 日' : undefined}
        sections={legalSheet === 'user-agreement' ? userAgreementContent : privacyPolicyContent}
        onClose={() => setLegalSheet(null)}
      />
    </>
  );
}

function IntroScreen({
  screen,
  onSkip,
}: {
  screen: (typeof introScreens)[number];
  onSkip: () => void;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(14);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, screen.stage, translateY]);

  return (
    <Animated.View
      style={[
        styles.introScreen,
        {
          backgroundColor: screen.backgroundColor,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <StatusBarArtwork />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="跳过开屏"
        onPress={onSkip}
        style={styles.introSkipButton}
      >
        <Text style={styles.introSkipText}>跳过</Text>
      </Pressable>

      <Image source={screen.art} resizeMode="contain" style={[styles.introArtBase, screen.artStyle]} />
      <Text style={styles.introTitle} numberOfLines={1}>Sync Study</Text>
      <Text style={[styles.introBody, screen.bodyStyle]}>{screen.body}</Text>

      <View style={styles.introDots}>
        {[0, 1, 2].map((index) => (
          <View
            key={index}
            style={[styles.introDot, index === screen.activeDot ? styles.introDotActive : null]}
          />
        ))}
      </View>
      <HomeIndicator />
    </Animated.View>
  );
}

function CanvasRoot({ children }: { children: ReactNode }) {
  return (
    <View style={styles.screenRoot}>
      <View style={styles.deviceShell}>{children}</View>
    </View>
  );
}

function AuthChrome({
  children,
  title,
  subtitle,
  backLabel,
  loginMode,
  onBack,
  onSelectCode,
  onSelectAccount,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  backLabel: string;
  loginMode?: AuthMode;
  onBack: () => void;
  onSelectCode?: () => void;
  onSelectAccount?: () => void;
}) {
  const isLogin = typeof loginMode !== 'undefined';
  const isCode = loginMode === 'code';

  return (
    <View style={styles.authScreen}>
      <StatusBarArtwork />
      <GlowEllipse x={-16} y={-14} size={161} color="#FFC47B" blur={80.5} />
      <GlowEllipse x={isCode ? 310 : 301} y={163} size={128} color="#C0E7FF" blur={66.5} />
      <GlowEllipse x={isCode ? -24 : -21} y={205} size={122} color="#F1E2FF" blur={66.5} />

      {isLogin ? (
        <>
          <View style={styles.loginTopBand} />
          <View style={[styles.loginBody, loginMode === 'account' ? styles.loginBodyAccount : null]} />
          <View style={[styles.activeTabBlock, isCode ? styles.activeCodeTab : styles.activeAccountTab]} />
        </>
      ) : (
        <View style={styles.staticCard} />
      )}

      <Pressable accessibilityRole="button" accessibilityLabel={backLabel} onPress={onBack} style={styles.backButton}>
        <Image source={assets.back} style={styles.backIcon} resizeMode="contain" />
      </Pressable>

      <Text style={styles.authTitle}>{title}</Text>
      {subtitle ? <Text style={styles.authSubtitle}>{subtitle}</Text> : null}
      <Image source={assets.authMascot} style={styles.authMascot} resizeMode="contain" />

      {isLogin ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="切换到验证码登录"
            onPress={onSelectCode}
            style={styles.tabHitLeft}
          >
            <Text style={[styles.tabText, isCode ? styles.tabTextActive : styles.tabTextInactive]}>验证码登录</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="切换到账号登录"
            onPress={onSelectAccount}
            style={styles.tabHitRight}
          >
            <Text style={[styles.tabText, isCode ? styles.tabTextInactive : styles.tabTextActive]}>账号登录</Text>
          </Pressable>
        </>
      ) : null}

      {children}
      <HomeIndicator />
    </View>
  );
}

function Label({ x, y, text }: { x: number; y: number; text: string }) {
  return <Text style={[styles.fieldLabel, { left: x, top: y }]}>{text}</Text>;
}

function InputPill({
  x,
  y,
  placeholder,
  icon,
  secureTextEntry = false,
  toggleLabel,
}: {
  x: number;
  y: number;
  placeholder: string;
  icon: number;
  secureTextEntry?: boolean;
  toggleLabel?: string;
}) {
  const [isSecure, setIsSecure] = useState(secureTextEntry);

  return (
    <View style={[styles.inputPill, { left: x, top: y }]}>
      <Image source={icon} style={styles.inputIcon} resizeMode="contain" />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={placeholder === '请输入密码' ? '#999999' : '#A1A1A1'}
        secureTextEntry={isSecure}
        style={styles.input}
      />
      {toggleLabel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={toggleLabel}
          onPress={() => setIsSecure((value) => !value)}
          style={styles.trailingToggle}
        >
          <EyeToggle hidden={isSecure} />
        </Pressable>
      ) : null}
    </View>
  );
}

function CodeInputPill({
  x,
  y,
  placeholder,
  actionText,
}: {
  x: number;
  y: number;
  placeholder: string;
  actionText: string;
}) {
  return (
    <View style={[styles.inputPill, styles.codePill, { left: x, top: y }]}>
      <Image source={assets.key} style={styles.inputIcon} resizeMode="contain" />
      <TextInput placeholder={placeholder} placeholderTextColor="#A1A1A1" style={styles.codeInput} />
      <Pressable accessibilityRole="button" accessibilityLabel={actionText} style={styles.codeButton}>
        <Text style={styles.codeButtonText}>{actionText}</Text>
      </Pressable>
    </View>
  );
}

function PrimaryButton({
  x,
  y,
  width,
  label,
  accessibilityLabel,
  onPress,
}: {
  x: number;
  y: number;
  width: number;
  label: string;
  accessibilityLabel: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[styles.primaryButton, { left: x, top: y, width }]}
    >
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function AgreementBlock({
  y,
  checked,
  onToggle,
  onOpenUserAgreement,
  onOpenPrivacyPolicy,
}: {
  y: number;
  checked: boolean;
  onToggle: () => void;
  onOpenUserAgreement?: () => void;
  onOpenPrivacyPolicy?: () => void;
}) {
  return (
    <View style={[styles.agreementBlock, { top: y }]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={checked ? '已同意协议' : '未同意协议，点击勾选'}
        onPress={onToggle}
        hitSlop={8}
        style={({ pressed }) => [
          styles.agreementCircle,
          checked ? styles.agreementCircleChecked : null,
          pressed ? styles.agreementCirclePressed : null,
        ]}
      >
        {checked ? <Text style={styles.agreementCheckmark}>✓</Text> : null}
      </Pressable>
      <Text style={styles.agreementText}>
        我已阅读并同意
        <Text
          style={styles.agreementLink}
          onPress={onOpenUserAgreement}
          accessibilityRole="link"
          accessibilityLabel="查看用户协议"
        >
          《用户协议》
        </Text>
        和
        <Text
          style={styles.agreementLink}
          onPress={onOpenPrivacyPolicy}
          accessibilityRole="link"
          accessibilityLabel="查看隐私政策"
        >
          《隐私授权》
        </Text>
      </Text>
    </View>
  );
}

function InlineHelper({
  x,
  y,
  prefix,
  action,
  accessibilityLabel,
  onPress,
}: {
  x: number;
  y: number;
  prefix: string;
  action: string;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  return (
    <View style={[styles.inlineHelper, { left: x, top: y }]}>
      <Text style={styles.helperPrefix}>{prefix}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress}>
        <Text style={styles.helperAction}>{action}</Text>
      </Pressable>
    </View>
  );
}

function ThirdPartyBlock() {
  return (
    <>
      <Text style={styles.thirdPartyText}>第三方账号登录</Text>
      <View style={styles.thirdPartyLineLeft} />
      <View style={styles.thirdPartyLineRight} />
      <Pressable accessibilityRole="button" accessibilityLabel="使用QQ登录" style={styles.qqButton}>
        <Image source={assets.qq} style={styles.qqIcon} resizeMode="contain" />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="使用微信登录" style={styles.wechatButton}>
        <Image source={assets.wechat} style={styles.wechatIcon} resizeMode="contain" />
      </Pressable>
    </>
  );
}

function EyeToggle({ hidden }: { hidden: boolean }) {
  return (
    <View style={styles.eyeIcon}>
      <View style={styles.eyeArc} />
      <View style={[styles.eyeLash, styles.eyeLashLeft]} />
      <View style={[styles.eyeLash, styles.eyeLashLeftMid]} />
      <View style={[styles.eyeLash, styles.eyeLashCenter]} />
      <View style={[styles.eyeLash, styles.eyeLashRightMid]} />
      <View style={[styles.eyeLash, styles.eyeLashRight]} />
      {!hidden ? <View style={styles.eyePupil} /> : null}
    </View>
  );
}

function StatusBarArtwork() {
  return (
    <View style={styles.statusBarRoot}>
      <Text style={styles.statusBarTime}>9:41</Text>
      <View style={styles.statusBarRight}>
        <View style={styles.signalGroup}>
          <View style={[styles.signalBar, styles.signalBar1]} />
          <View style={[styles.signalBar, styles.signalBar2]} />
          <View style={[styles.signalBar, styles.signalBar3]} />
          <View style={[styles.signalBar, styles.signalBar4]} />
        </View>
        <View style={styles.wifiGroup}>
          <View style={styles.wifiOuter} />
          <View style={styles.wifiInner} />
          <View style={styles.wifiDot} />
        </View>
        <View style={styles.battery}>
          <View style={styles.batteryBody}>
            <View style={styles.batteryLevel} />
          </View>
          <View style={styles.batteryCap} />
        </View>
      </View>
    </View>
  );
}

function HomeIndicator() {
  return <View style={styles.homeIndicator} />;
}

function GlowEllipse({
  x,
  y,
  size,
  color,
  blur,
}: {
  x: number;
  y: number;
  size: number;
  color: string;
  blur: number;
}) {
  return (
    <View
      style={[
        styles.glowEllipse,
        { left: x, top: y, width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        Platform.OS === 'web' ? ({ filter: `blur(${blur}px)` } as any) : { opacity: 0.55 },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: '#FCF1E4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceShell: {
    width: '100%',
    maxWidth: MOBILE_CANVAS_WIDTH,
    height: '100%',
    maxHeight: MOBILE_CANVAS_HEIGHT,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: '#FCF1E4',
  },
  splashScreen: {
    flex: 1,
    backgroundColor: '#FCF1E4',
  },
  splashBottom: {
    position: 'absolute',
    left: -0.15,
    top: 526.89,
    width: 402.15,
    height: 267.11,
  },
  splashLogoGroup: {
    position: 'absolute',
    left: 98,
    top: 200,
    width: 206,
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
  },
  splashLogoTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  splashEnTitleCenter: {
    alignSelf: 'center',
  },
  splashSlogan: {
    position: 'absolute',
    top: 300,
    left: 0,
    right: 0,
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    fontFamily: 'Akshar',
  },
  splashLogoBadge: {
    width: 48,
    height: 48,
    borderRadius: 7,
    backgroundColor: '#FF9946',
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashLogoImage: {
    width: 34.56,
    height: 36.97,
  },
  splashCnTitle: {
    color: '#F59622',
    fontFamily: 'Akshar',
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: 6,
    lineHeight: 41,
  },
  splashEnTitle: {
    color: '#F59622',
    fontFamily: 'Albert Sans',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 9,
    lineHeight: 22,
  },
  splashCharacters: {
    position: 'absolute',
    left: 33,
    top: 522,
    width: 218,
    height: 206,
    opacity: 0,
  },
  splashCharacterLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 186.44,
    height: 200.51,
  },
  splashCharacterRight: {
    position: 'absolute',
    left: 127.51,
    top: 66.84,
    width: 90.49,
    height: 139.16,
  },
  introScreen: {
    width: MOBILE_CANVAS_WIDTH,
    height: MOBILE_CANVAS_HEIGHT,
  },
  introSkipButton: {
    position: 'absolute',
    right: 20,
    top: 56,
    width: 40,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  introSkipText: {
    color: '#727272',
    fontFamily: 'Akshar',
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 19,
  },
  introArtBase: {
    position: 'absolute',
  },
  introTitle: {
    position: 'absolute',
    left: 118,
    top: 579,
    width: 220,
    color: '#FFFFFF',
    fontFamily: 'Akshar',
    fontSize: 35,
    fontWeight: '600',
    lineHeight: 48,
    textAlign: 'left',
  },
  introBody: {
    position: 'absolute',
    color: '#FFFFFF',
    fontFamily: 'Akshar',
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 24,
    textAlign: 'left',
  },
  introDots: {
    position: 'absolute',
    left: 166,
    top: 746,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  introDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  introDotActive: {
    backgroundColor: '#FF8D00',
  },
  entryScreen: {
    flex: 1,
    backgroundColor: '#FCF1E4',
  },
  entryBottom: {
    position: 'absolute',
    left: -1,
    top: 540,
    width: 404.88,
    height: 268,
  },
  entryGuestArt: {
    position: 'absolute',
    left: 28,
    top: 360,
    width: 121,
    height: 153,
  },
  entryLoginArt: {
    position: 'absolute',
    left: 224,
    top: 460,
    width: 117,
    height: 123,
  },
  entryGroupLeft: {
    position: 'absolute',
    left: 20,
    top: 621,
    width: 186.44,
    height: 200.51,
  },
  entryGroupRight: {
    position: 'absolute',
    left: 147.51,
    top: 687.84,
    width: 90.49,
    height: 139.16,
  },
  entryLogoWrap: {
    position: 'absolute',
    left: 163,
    top: 82,
    width: 75,
    height: 75,
    borderRadius: 7,
    backgroundColor: '#FF9946',
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryLogo: {
    width: 54.01,
    height: 57.77,
  },
  entryTitle: {
    position: 'absolute',
    left: 51,
    top: 225,
    width: 299,
    color: '#FF8D00',
    fontFamily: 'Akshar',
    fontSize: 18,
    fontWeight: '500',
    letterSpacing: 4.3,
    lineHeight: 25,
  },
  entrySubtitle: {
    position: 'absolute',
    left: 51,
    top: 260,
    width: 299,
    color: '#FF8D00',
    fontFamily: 'Akshar',
    fontSize: 18,
    fontWeight: '400',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  entryGuestButton: {
    position: 'absolute',
    left: 20,
    top: 503,
    width: 170,
    height: 50,
    borderRadius: 66,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  entryGuestButtonText: {
    color: '#7A3C10',
    fontFamily: 'Akshar',
    fontSize: 20,
    fontWeight: '400',
    lineHeight: 28,
  },
  entryLoginButtonWrap: {
    position: 'absolute',
    left: 208,
    top: 573,
    width: 173.97,
    height: 59.58,
  },
  entryLoginButtonShadow: {
    position: 'absolute',
    left: 0,
    top: 9.58,
    width: 170,
    height: 50,
    borderRadius: 66,
    backgroundColor: '#FFD29B',
    shadowColor: '#F59622',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 6 },
  },
  entryLoginButton: {
    position: 'absolute',
    left: 0,
    top: 9.58,
    width: 170,
    height: 50,
    borderRadius: 66,
    backgroundColor: '#FFD29B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryLoginButtonText: {
    color: '#7A3C10',
    fontFamily: 'Akshar',
    fontSize: 20,
    fontWeight: '400',
    lineHeight: 28,
  },
  authScreen: {
    flex: 1,
    backgroundColor: '#FCF1E4',
  },
  statusBarRoot: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 402,
    height: 47,
  },
  statusBarTime: {
    position: 'absolute',
    left: 33.45,
    top: 17.17,
    color: '#000000',
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 11.09,
  },
  statusBarRight: {
    position: 'absolute',
    right: 14.67,
    top: 17.33,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  signalGroup: {
    width: 17,
    height: 10.67,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 1.67,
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
    height: 8.33,
  },
  signalBar4: {
    height: 10.67,
  },
  wifiGroup: {
    width: 15.27,
    height: 10.97,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  wifiOuter: {
    position: 'absolute',
    bottom: 5.4,
    width: 15.27,
    height: 4.74,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: '#000000',
  },
  wifiInner: {
    position: 'absolute',
    bottom: 1.9,
    width: 9.95,
    height: 3.63,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: '#000000',
  },
  wifiDot: {
    width: 4.63,
    height: 3.37,
    borderRadius: 2,
    backgroundColor: '#000000',
  },
  battery: {
    width: 24.33,
    height: 11.33,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  batteryBody: {
    width: 22,
    height: 11.33,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#000000',
    padding: 2,
    opacity: 0.9,
  },
  batteryLevel: {
    width: '100%',
    height: '100%',
    borderRadius: 1,
    backgroundColor: '#000000',
  },
  batteryCap: {
    width: 1.33,
    height: 4,
    borderRadius: 1,
    backgroundColor: '#000000',
    opacity: 0.4,
  },
  glowEllipse: {
    position: 'absolute',
  },
  loginTopBand: {
    position: 'absolute',
    left: 20,
    top: 236,
    width: 362,
    height: 77,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    backgroundColor: '#FFB87E',
  },
  loginBody: {
    position: 'absolute',
    left: 20,
    top: 296,
    width: 362,
    height: 644,
    backgroundColor: '#FFFFFF',
    borderTopRightRadius: 18,
  },
  loginBodyAccount: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 0,
  },
  activeTabBlock: {
    position: 'absolute',
    top: 236,
    width: 181,
    height: 60,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  activeCodeTab: {
    left: 20,
  },
  activeAccountTab: {
    left: 201,
  },
  staticCard: {
    position: 'absolute',
    left: 20,
    top: 236,
    width: 362,
    height: 704,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  backButton: {
    position: 'absolute',
    left: 13,
    top: 59,
    width: 24,
    height: 24,
  },
  backIcon: {
    width: 24,
    height: 24,
  },
  authTitle: {
    position: 'absolute',
    left: 22,
    top: 133,
    color: '#000000',
    fontFamily: 'Akshar',
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 39,
  },
  authSubtitle: {
    position: 'absolute',
    left: 22,
    top: 176,
    color: '#000000',
    fontFamily: 'Akshar',
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 23.17,
  },
  authMascot: {
    position: 'absolute',
    left: 209,
    top: 96,
    width: 140,
    height: 141,
  },
  tabHitLeft: {
    position: 'absolute',
    left: 20,
    top: 236,
    width: 181,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabHitRight: {
    position: 'absolute',
    left: 201,
    top: 236,
    width: 181,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontFamily: 'Akshar',
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 23.17,
  },
  tabTextActive: {
    color: '#7A3C10',
  },
  tabTextInactive: {
    color: '#000000',
  },
  fieldLabel: {
    position: 'absolute',
    color: '#000000',
    fontFamily: 'Akshar',
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 23.17,
  },
  inputPill: {
    position: 'absolute',
    width: 322,
    height: 50,
    borderRadius: 66,
    backgroundColor: '#F1F2F3',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 13,
    paddingRight: 20,
    gap: 7,
  },
  inputIcon: {
    width: 25,
    height: 25,
  },
  trailingIcon: {
    marginLeft: 'auto',
    width: 18,
    height: 18,
  },
  trailingToggle: {
    marginLeft: 'auto',
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeIcon: {
    width: 18,
    height: 18,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeArc: {
    position: 'absolute',
    top: 5,
    width: 14,
    height: 7,
    borderBottomWidth: 2,
    borderColor: '#999999',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  eyeLash: {
    position: 'absolute',
    width: 1.5,
    height: 3.2,
    borderRadius: 2,
    backgroundColor: '#999999',
    top: 11,
  },
  eyeLashLeft: {
    left: 3.5,
    transform: [{ rotate: '-35deg' }],
  },
  eyeLashLeftMid: {
    left: 6.3,
    transform: [{ rotate: '-12deg' }],
  },
  eyeLashCenter: {
    left: 8.25,
  },
  eyeLashRightMid: {
    right: 6.3,
    transform: [{ rotate: '12deg' }],
  },
  eyeLashRight: {
    right: 3.5,
    transform: [{ rotate: '35deg' }],
  },
  eyePupil: {
    position: 'absolute',
    top: 7.5,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#999999',
  },
  input: {
    flex: 1,
    color: '#000000',
    fontFamily: 'Akshar',
    fontSize: 14,
    fontWeight: '400',
    paddingVertical: 0,
  },
  codePill: {
    paddingRight: 10,
  },
  codeInput: {
    flex: 1,
    color: '#000000',
    fontFamily: 'Akshar',
    fontSize: 14,
    fontWeight: '400',
    paddingVertical: 0,
  },
  codeButton: {
    width: 90,
    height: 34,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  codeButtonText: {
    color: '#7A3C10',
    fontFamily: 'Akshar',
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20.27,
  },
  passwordHint: {
    position: 'absolute',
    left: 58,
    top: 541,
    width: 212,
    color: '#A1A1A1',
    fontFamily: 'Akshar',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17.38,
  },
  primaryButton: {
    position: 'absolute',
    height: 45,
    borderRadius: 66,
    backgroundColor: '#FFD29B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#7A3C10',
    fontFamily: 'Akshar',
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 23.17,
  },
  agreementBlock: {
    position: 'absolute',
    left: 69,
    width: 263,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  agreementCircle: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    borderWidth: 1,
    borderColor: '#AAAAAA',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  agreementCircleChecked: {
    backgroundColor: '#FF8D00',
    borderColor: '#FF8D00',
  },
  agreementCirclePressed: {
    opacity: 0.6,
  },
  agreementCheckmark: {
    color: '#FFFFFF',
    fontSize: 11,
    lineHeight: 12,
    fontWeight: '900',
    textAlign: 'center',
    includeFontPadding: false,
  },
  agreementText: {
    width: 240,
    color: '#A1A1A1',
    fontFamily: 'Inter',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17.38,
  },
  agreementLink: {
    color: '#7A3C10',
  },
  inlineHelper: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
  },
  helperPrefix: {
    color: '#A1A1A1',
    fontFamily: 'Inter',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17.38,
  },
  helperAction: {
    color: '#7A3C10',
    fontFamily: 'Akshar',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17.38,
  },
  forgotPasswordButton: {
    position: 'absolute',
    left: 311,
    top: 528,
    width: 51,
    height: 17,
  },
  forgotPasswordText: {
    color: '#7A3C10',
    fontFamily: 'Akshar',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17.38,
  },
  thirdPartyText: {
    position: 'absolute',
    left: 159,
    top: 743,
    width: 84,
    color: '#A1A1A1',
    fontFamily: 'Akshar',
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17.38,
  },
  thirdPartyLineLeft: {
    position: 'absolute',
    left: 55,
    top: 752,
    width: 90,
    height: 1,
    backgroundColor: '#DFDFDF',
  },
  thirdPartyLineRight: {
    position: 'absolute',
    left: 258,
    top: 752,
    width: 90,
    height: 1,
    backgroundColor: '#DFDFDF',
  },
  qqButton: {
    position: 'absolute',
    left: 129,
    top: 785,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFB87E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wechatButton: {
    position: 'absolute',
    left: 233,
    top: 785,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFB87E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qqIcon: {
    width: 21.02,
    height: 25,
  },
  wechatIcon: {
    width: 28,
    height: 28,
  },
  homeIndicator: {
    position: 'absolute',
    left: 129,
    top: 861,
    width: 144,
    height: 5,
    borderRadius: 55,
    backgroundColor: '#020000',
  },
});
