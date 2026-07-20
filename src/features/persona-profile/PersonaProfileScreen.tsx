import { useRef } from 'react';
import {
  Animated,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  Dimensions,
} from 'react-native';

const PROFILE_CARD_IMAGE = require('../../../assets/persona-profile/persona-profile-card.png');
const BACK_ICON = require('../../../assets/persona-profile/persona-profile-back.png');
const PROFILE_HERO_IMAGE = require('../../../assets/persona-profile/persona-profile-hero.png');

const { height: SCREEN_H } = Dimensions.get('window');
const MOBILE_W = 402;

/* --- layout --- */
const HEADER_TOP    = 56;
const HEADER_H      = 40;
const SAT_TOP       = HEADER_TOP + HEADER_H + 4;
const SAT_H         = 420;
const SAT_BOTTOM    = SAT_TOP + SAT_H;
const CARD_MIN_TOP  = SAT_BOTTOM + 12;
const CARD_MAX_TOP  = HEADER_TOP + HEADER_H + 8;
const CARD_RANGE    = CARD_MIN_TOP - CARD_MAX_TOP;
const SHEET_R       = 28;
const ORBIT_COLOR   = 'rgba(184, 160, 133, 0.55)';
const ORBIT_WIDTH   = 1.5;

/* ================================================================ */
export function PersonaProfileScreen({ onBackToTabs }: { onBackToTabs?: () => void }) {
  const dragVal  = useRef(new Animated.Value(0.3)).current;

  /* ---------- pan responder (独立逻辑：拖拽底部信息卡) ---------- */
  const panResp = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, g) => {
      const curVal = (dragVal as any)._value as number;
      const curPx  = CARD_MIN_TOP - curVal * CARD_RANGE;
      const newPx  = Math.max(CARD_MAX_TOP, Math.min(CARD_MIN_TOP, curPx + g.dy));
      const newVal = (CARD_MIN_TOP - newPx) / CARD_RANGE;
      dragVal.setValue(newVal);
    },
    onPanResponderRelease: (_, g) => {
      const curVal = (dragVal as any)._value as number;
      let inertia = curVal - g.vy * 0.0008;
      inertia = Math.max(0, Math.min(1, inertia));
      Animated.spring(dragVal, {
        toValue: inertia, useNativeDriver: false, friction: 9, tension: 55,
      }).start();
    },
  })).current;

  /* ---------- interpolations ---------- */
  const sheetTop = dragVal.interpolate({
    inputRange: [0, 1], outputRange: [CARD_MIN_TOP, CARD_MAX_TOP], extrapolate: 'clamp',
  });

  /* ================================================================ */
  return (
    <View style={S.page}>
      <View style={S.shell}>

        <View style={S.header}>
          <Pressable onPress={onBackToTabs} style={S.backBtn}>
            <Image source={BACK_ICON} style={S.backIcon} resizeMode="contain" />
          </Pressable>
          <Text style={S.hdrTitle}>人物画像</Text>
          <View style={{width:36}} />
        </View>

        <View style={S.heroWrap} pointerEvents="none">
          <Image
            source={PROFILE_HERO_IMAGE}
            style={S.heroImage}
            resizeMode="contain"
          />
        </View>

        <Animated.View
          {...panResp.panHandlers}
          style={[S.sheet, { top: sheetTop }]}
        >
          <Image
            source={PROFILE_CARD_IMAGE}
            style={S.profileCardImage}
            resizeMode="contain"
          />
        </Animated.View>

      </View>
    </View>
  );
}

/* ================================================================ */
const S = StyleSheet.create({
  page:{flex:1,backgroundColor:'#F5F0E8',alignItems:'center'},
  shell:{flex:1,width:'100%',maxWidth:MOBILE_W},
  header:{position:'absolute',top:HEADER_TOP,left:20,right:20,flexDirection:'row',alignItems:'center',justifyContent:'space-between',zIndex:20},
  backBtn:{width:36,height:36,borderRadius:18,backgroundColor:'rgba(255,255,255,0.88)',alignItems:'center',justifyContent:'center'},
  backIcon:{width:24,height:24},
  hdrTitle:{color:'#7A3C10',fontSize:18,fontWeight:'700'},
  heroWrap:{position:'absolute',top:SAT_TOP,left:0,right:0,height:SAT_H,alignItems:'center',justifyContent:'center',zIndex:5},
  heroImage:{width:'100%',height:'100%'},
  sheet:{position:'absolute',left:0,right:0,bottom:0,zIndex:15},
  profileCardImage:{width:'100%',aspectRatio:1568/2868},
});
