import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

const MOBILE_W = 402;

type MoodScreenProps = {
  onBackToTabs?: () => void;
};

type MoodKey = 'happy' | 'worry' | 'tired' | 'calm';

const moodAssets: Record<MoodKey, { ellipse: any; char: any; btn: any }> = {
  happy: {
    ellipse: require('../../../assets/mood/happy/Ellipse 745.png'),
    char: require('../../../assets/mood/happy/Group 1663.png'),
    btn: require('../../../assets/mood/happy/Rectangle 3475979.png'),
  },
  worry: {
    ellipse: require('../../../assets/mood/worry/Ellipse 745.png'),
    char: require('../../../assets/mood/worry/Group 1664.png'),
    btn: require('../../../assets/mood/worry/Rectangle 3475979.png'),
  },
  tired: {
    ellipse: require('../../../assets/mood/tired/Ellipse 745.png'),
    char: require('../../../assets/mood/tired/Group 1665.png'),
    btn: require('../../../assets/mood/tired/Rectangle 3475979.png'),
  },
  calm: {
    ellipse: require('../../../assets/mood/calm/Ellipse 745.png'),
    char: require('../../../assets/mood/calm/Group 1683.png'),
    btn: require('../../../assets/mood/calm/Rectangle 3475979.png'),
  },
};

const moodTabs: { key: MoodKey; label: string }[] = [
  { key: 'happy', label: '开心' },
  { key: 'worry', label: '烦恼' },
  { key: 'tired', label: '疲惫' },
  { key: 'calm', label: '平静' },
];

export function MoodScreen({ onBackToTabs }: MoodScreenProps) {
  const [selected, setSelected] = useState<MoodKey>('happy');
  const assets = moodAssets[selected];

  return (
    <View style={S.shell}>
      <View style={S.header}>
        <Pressable onPress={onBackToTabs} style={S.backBtn}>
          <Text style={S.backTxt}>{'<'}</Text>
        </Pressable>
        <Text style={S.hdrTitle}>今日份心情</Text>
        <View style={S.headerSpacer} />
      </View>

      <Text style={S.dateText}>2025年10月15日</Text>

      <View style={S.tabRow}>
        {moodTabs.map(tab => (
          <Pressable
            key={tab.key}
            onPress={() => setSelected(tab.key)}
            style={[S.tab, selected === tab.key && S.tabActive]}
          >
            <Text style={[S.tabText, selected === tab.key && S.tabTextActive]}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={S.card}>
        <Image source={assets.ellipse} style={S.ellipseImage} resizeMode="contain" />
        <Image source={assets.char} style={S.charImage} resizeMode="contain" />
      </View>

      <Pressable onPress={onBackToTabs} style={S.confirmWrap}>
        <Image source={assets.btn} style={S.confirmBtn} resizeMode="contain" />
      </Pressable>
    </View>
  );
}

const S = StyleSheet.create({
  shell: { flex:1, width:'100%', maxWidth:MOBILE_W, paddingTop:56, paddingHorizontal:20, backgroundColor:'#F5F0E8', alignSelf:'center' },
  header: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginBottom:8, width:'100%' },
  headerSpacer: { width:36 },
  backBtn: { width:36, height:36, borderRadius:18, backgroundColor:'rgba(255,255,255,0.88)', alignItems:'center', justifyContent:'center' },
  backTxt: { color:'#7A3C10', fontSize:18, fontWeight:'700' },
  hdrTitle: { color:'#7A3C10', fontSize:18, fontWeight:'700' },
  dateText: { color:'#8B6F4E', fontSize:14, textAlign:'center', marginBottom:16 },
  tabRow: { flexDirection:'row', justifyContent:'center', gap:12, marginBottom:16 },
  tab: { paddingHorizontal:20, paddingVertical:8, borderRadius:16, backgroundColor:'#EAE0D3' },
  tabActive: { backgroundColor:'#E8B881' },
  tabText: { color:'#8B6F4E', fontSize:14, fontWeight:'600' },
  tabTextActive: { color:'#5B3E2A' },
  card: {
    flex:1, borderRadius:24, overflow:'hidden', alignItems:'center', justifyContent:'center',
    backgroundColor:'#FFF8F2', marginBottom:12,
    borderWidth:1, borderColor:'#EFE0D0',
  },
  ellipseImage: {
    position:'absolute',
    width:300, height:220,
    top:10,
    opacity:0.9,
  },
  charImage: { width:180, height:150 },
  confirmWrap: { alignItems:'center', marginBottom:24 },
  confirmBtn: { width:200, height:52 },
});
