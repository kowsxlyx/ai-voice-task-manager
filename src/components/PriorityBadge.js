import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, typography } from '../constants/theme';

const palette = {
  High: { background: colors.dangerSoft, text: colors.danger, dot: colors.danger },
  Medium: { background: colors.warningSoft, text: colors.warning, dot: colors.warning },
  Low: { background: colors.successSoft, text: colors.success, dot: colors.success },
};

export default function PriorityBadge({ priority = 'Low' }) {
  const tone = palette[priority] || palette.Low;
  return <View style={[styles.badge, { backgroundColor: tone.background }]}><View style={[styles.dot, { backgroundColor: tone.dot }]} /><Text style={[styles.text, { color: tone.text }]}>{priority}</Text></View>;
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 5, borderRadius: radii.pill },
  dot: { width: 5, height: 5, borderRadius: 3 }, text: { ...typography.label, fontSize: 10, letterSpacing: 0.1 },
});
