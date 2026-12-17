import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CalendarDays, ChevronDown, Clock3 } from 'lucide-react-native';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';
import { colors, radii, spacing, typography } from '../constants/theme';

const PickerModule = Platform.OS === 'web' ? null : require('@react-native-community/datetimepicker');

function dateInputValue(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function timeInputValue(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function formattedValue(date, mode) {
  return mode === 'date'
    ? date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
    : date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export default function TaskDateTimeField({ mode, value, onChange }) {
  const [iosPickerVisible, setIosPickerVisible] = useState(false);
  const dateMode = mode === 'date';
  const Icon = dateMode ? CalendarDays : Clock3;
  const label = dateMode ? 'DUE DATE' : 'TIME';

  const openPicker = () => {
    if (Platform.OS === 'android') {
      PickerModule.DateTimePickerAndroid.open({
        value,
        mode,
        display: dateMode ? 'default' : 'clock',
        is24Hour: false,
        onChange: (event, nextValue) => { if (event.type === 'set' && nextValue) onChange(nextValue); },
      });
    } else if (Platform.OS === 'ios') {
      setIosPickerVisible(true);
    }
  };

  const changeFromWeb = (inputValue) => {
    const next = new Date(value);
    if (dateMode) {
      const [year, month, day] = inputValue.split('-').map(Number);
      if (year && month && day) next.setFullYear(year, month - 1, day);
    } else {
      const [hours, minutes] = inputValue.split(':').map(Number);
      if (Number.isFinite(hours) && Number.isFinite(minutes)) next.setHours(hours, minutes, 0, 0);
    }
    onChange(next);
  };

  return (
    <>
      <View style={styles.fieldWrap}>
        <Text style={styles.label}>{label}</Text>
        {Platform.OS === 'web' ? (
          <View style={styles.field}>
            <Icon color={colors.primary} size={17} />
            <TextInput accessibilityLabel={dateMode ? 'Due date' : 'Task time'} type={dateMode ? 'date' : 'time'} value={dateMode ? dateInputValue(value) : timeInputValue(value)} onChangeText={changeFromWeb} style={styles.webInput} />
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={openPicker} style={({ pressed }) => [styles.field, pressed && styles.pressed]}>
            <Icon color={colors.primary} size={17} />
            <Text style={styles.value}>{formattedValue(value, mode)}</Text>
            <ChevronDown color={colors.muted} size={15} />
          </Pressable>
        )}
      </View>
      {Platform.OS === 'ios' ? <Modal visible={iosPickerVisible} transparent animationType="fade" onRequestClose={() => setIosPickerVisible(false)}>
        <View style={styles.iosOverlay}><View style={styles.iosSheet}><Text style={styles.iosTitle}>{dateMode ? 'Choose a due date' : 'Choose a time'}</Text><PickerModule.default value={value} mode={mode} display="spinner" onChange={(_, nextValue) => nextValue && onChange(nextValue)} /><View style={styles.iosActions}><SecondaryButton label="Cancel" onPress={() => setIosPickerVisible(false)} style={styles.iosButton} /><PrimaryButton label="Done" onPress={() => setIosPickerVisible(false)} style={styles.iosButton} /></View></View></View>
      </Modal> : null}
    </>
  );
}

const styles = StyleSheet.create({
  fieldWrap: { flex: 1, minWidth: 0 }, label: { ...typography.label, color: colors.muted, fontSize: 8, marginBottom: 6 },
  field: { minHeight: 49, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: spacing.sm, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md },
  value: { flex: 1, color: colors.text, fontSize: 12, fontWeight: '600' }, webInput: { flex: 1, minWidth: 0, height: 47, padding: 0, border: 'none', outlineStyle: 'none', backgroundColor: 'transparent', color: colors.text, fontSize: 12, fontFamily: 'inherit' },
  pressed: { opacity: 0.78 }, iosOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(25,20,48,0.36)' }, iosSheet: { padding: spacing.lg, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, backgroundColor: colors.background },
  iosTitle: { ...typography.title, color: colors.text, marginBottom: spacing.md }, iosActions: { flexDirection: 'row', gap: spacing.sm }, iosButton: { flex: 1 },
});
