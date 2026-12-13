import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { colors, radii } from '../constants/theme';

export default function AppHeader({ title, subtitle, icon: ActionIcon, actionLabel = 'Notifications', onAction }) {
  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        <View style={styles.mark}><Sparkles color={colors.white} size={17} fill={colors.white} /></View>
        <View><Text style={styles.title}>{title}</Text><Text style={styles.subtitle}>{subtitle}</Text></View>
      </View>
      {ActionIcon ? <Pressable accessibilityRole="button" accessibilityLabel={actionLabel} onPress={onAction} style={styles.action}><ActionIcon color={colors.text} size={19} strokeWidth={1.9} /></Pressable> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: colors.primary },
  title: { color: colors.text, fontSize: 18, lineHeight: 21, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: colors.muted, fontSize: 8, lineHeight: 12, fontWeight: '700', letterSpacing: 1.1 },
  action: { width: 40, height: 40, borderRadius: radii.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
});
