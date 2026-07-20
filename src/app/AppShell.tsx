import { StyleSheet, Text, View } from 'react-native';

import { designSources } from './designSources';

export function AppShell() {
  return (
    <View style={styles.safeArea}>
      <View style={styles.page}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>前端重构中</Text>
        </View>

        <Text style={styles.title}>AI 学习陪伴 App</Text>
        <Text style={styles.description}>
          当前已移除早期页面实现，下一步将按即时设计稿重建登录注册与四个一级页面。
        </Text>

        <View style={styles.list}>
          {designSources.map((item) => (
            <View key={item.key} style={styles.listItem}>
              <Text style={styles.listTitle}>{item.title}</Text>
              <Text style={styles.listMeta}>{item.key}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F5FF',
  },
  page: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#E6DFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#5C40C7',
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: '#221B37',
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 38,
  },
  description: {
    color: '#655C7D',
    fontSize: 16,
    lineHeight: 24,
  },
  list: {
    gap: 10,
    marginTop: 8,
  },
  listItem: {
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECE6FA',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  listTitle: {
    color: '#241C39',
    fontSize: 15,
    fontWeight: '700',
  },
  listMeta: {
    color: '#847A9E',
    fontSize: 12,
  },
});
