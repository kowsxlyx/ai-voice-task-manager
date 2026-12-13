import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radii, spacing, typography } from '../constants/theme';

export default function TextField({ label, icon: Icon, value, onChangeText, placeholder, style, inputStyle, ...props }) {
  return (
    <View style={style}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.field}>
        {Icon ? <Icon color={colors.muted} size={18} strokeWidth={1.9} /> : null}
        <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#A5A2B3" style={[styles.input, inputStyle]} selectionColor={colors.primary} {...props} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { ...typography.caption, color: colors.text, fontWeight: '700', marginBottom: 7 },
  field: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: spacing.md, backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1, borderRadius: radii.md },
  input: { flex: 1, minWidth: 0, paddingVertical: 12, color: colors.text, fontSize: 14 },
});
