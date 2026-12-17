import { Modal, Pressable, StyleSheet, View } from 'react-native';
import VoiceAssistantPanel from './VoiceAssistantPanel';
import { colors, radii, spacing } from '../constants/theme';

export default function VoiceCaptureModal({ visible, onClose, navigation }) {
  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss voice capture" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}><View style={styles.handle} /><VoiceAssistantPanel navigation={navigation} onClose={onClose} /></View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(28,23,51,0.42)' },
  sheet: { height: '92%', overflow: 'hidden', backgroundColor: colors.background, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, paddingTop: spacing.xs },
  handle: { alignSelf: 'center', width: 38, height: 4, borderRadius: 3, backgroundColor: '#C8C5D3', marginBottom: 3 },
});
