import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { LegalSection } from './userAgreementContent';

const MOBILE_CANVAS_WIDTH = 402;

type LegalDocumentSheetProps = {
  visible: boolean;
  title: string;
  effectiveDate?: string;
  sections: LegalSection[];
  onClose: () => void;
};

export function LegalDocumentSheet({ visible, title, effectiveDate, sections, onClose }: LegalDocumentSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerAccent} />
            <View style={styles.headerRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="关闭并返回"
                onPress={onClose}
                style={styles.closeButton}
              >
                <Text style={styles.closeIcon}>‹</Text>
              </Pressable>
              <Text style={styles.headerTitle}>{title}</Text>
              <View style={styles.closeButton} />
            </View>
            {effectiveDate ? <Text style={styles.headerSubtitle}>{effectiveDate}</Text> : null}
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {sections.map((section, index) => (
              <View key={section.heading} style={styles.section}>
                <Text style={styles.sectionHeading}>{`${String(index + 1).padStart(2, '0')}  ${section.heading}`}</Text>
                {section.paragraphs.map((paragraph, pIndex) => (
                  <Text key={`${section.heading}-${pIndex}`} style={styles.paragraph}>
                    {paragraph}
                  </Text>
                ))}
              </View>
            ))}

            <View style={styles.footer}>
              <Text style={styles.footerText}>— 文档结束 —</Text>
            </View>
          </ScrollView>

          <View style={styles.actionBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="我已阅读并同意"
              onPress={onClose}
              style={({ pressed }) => [styles.agreeButton, pressed ? styles.agreeButtonPressed : null]}
            >
              <Text style={styles.agreeButtonText}>我已阅读并同意</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(45, 30, 20, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: MOBILE_CANVAS_WIDTH,
    alignSelf: 'center',
    height: '92%',
    backgroundColor: '#FCF1E4',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  header: {
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: '#FFF7E8',
    borderBottomWidth: 1,
    borderBottomColor: '#EADFC8',
  },
  headerAccent: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FF8D00',
    alignSelf: 'center',
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    color: '#7A3C10',
    fontSize: 26,
    lineHeight: 28,
    marginTop: -3,
  },
  headerTitle: {
    color: '#3A2A20',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Akshar',
    letterSpacing: 1.5,
  },
  headerSubtitle: {
    marginTop: 6,
    textAlign: 'center',
    color: '#A7886A',
    fontSize: 12,
    fontFamily: 'Inter',
    lineHeight: 17,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 32,
    gap: 18,
  },
  section: {
    gap: 8,
  },
  sectionHeading: {
    color: '#7A3C10',
    fontSize: 15,
    fontWeight: '800',
    fontFamily: 'Akshar',
    lineHeight: 22,
  },
  paragraph: {
    color: '#3A2A20',
    fontSize: 13,
    lineHeight: 22,
    fontFamily: 'Inter',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 8,
  },
  footerText: {
    color: '#A7886A',
    fontSize: 11,
    fontFamily: 'Inter',
    letterSpacing: 1.2,
  },
  actionBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    backgroundColor: '#FFF7E8',
    borderTopWidth: 1,
    borderTopColor: '#EADFC8',
  },
  agreeButton: {
    height: 46,
    borderRadius: 24,
    backgroundColor: '#FF8D00',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7A3C10',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  agreeButtonPressed: {
    backgroundColor: '#E07C00',
  },
  agreeButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Akshar',
    letterSpacing: 1.5,
  },
});
