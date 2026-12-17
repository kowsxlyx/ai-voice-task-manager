import { SafeAreaView, StyleSheet } from 'react-native';
import VoiceAssistantPanel from '../components/VoiceAssistantPanel';
import { colors } from '../constants/theme';

export default function VoiceAssistantScreen({ navigation }) {
  return <SafeAreaView style={styles.screen}><VoiceAssistantPanel navigation={navigation} /></SafeAreaView>;
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.background } });
