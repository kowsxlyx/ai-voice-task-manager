import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Check, SlidersHorizontal, X } from 'lucide-react-native';
import PrimaryButton from './PrimaryButton';
import { taskCategories } from '../constants/mockData';
import { colors, radii, spacing, typography } from '../constants/theme';

const priorities = ['Any priority', 'High', 'Medium', 'Low'];
const sorts = [{ id: 'deadline', label: 'Due date' }, { id: 'priority', label: 'Priority' }];

function Chip({ label, selected, onPress }) {
  return <Pressable accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}><Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>{selected ? <Check color={colors.primary} size={13} /> : null}</Pressable>;
}

export default function TaskFilterSheet({ visible, onClose, category, onCategoryChange, priority, onPriorityChange, sortBy, onSortChange, onReset }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close filters" style={styles.scrim} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.grabber} />
          <View style={styles.header}><View style={styles.headerIcon}><SlidersHorizontal color={colors.primary} size={16} /></View><View style={styles.headerCopy}><Text style={styles.title}>Filter tasks</Text><Text style={styles.subtitle}>Narrow your list to what matters.</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Close filters" onPress={onClose} style={styles.close}><X color={colors.muted} size={18} /></Pressable></View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.section}>CATEGORY</Text>
            <View style={styles.chipGrid}><Chip label="All categories" selected={category === 'All'} onPress={() => onCategoryChange('All')} />{taskCategories.map((item) => <Chip key={item} label={item} selected={category === item} onPress={() => onCategoryChange(item)} />)}</View>
            <Text style={styles.section}>PRIORITY</Text>
            <View style={styles.chipGrid}>{priorities.map((item) => <Chip key={item} label={item} selected={priority === item} onPress={() => onPriorityChange(item)} />)}</View>
            <Text style={styles.section}>SORT BY</Text>
            <View style={styles.sortRow}>{sorts.map((item) => <Chip key={item.id} label={item.label} selected={sortBy === item.id} onPress={() => onSortChange(item.id)} />)}</View>
          </ScrollView>
          <View style={styles.actions}><Pressable accessibilityRole="button" onPress={onReset} style={styles.reset}><Text style={styles.resetText}>Reset</Text></Pressable><PrimaryButton label="Show tasks" onPress={onClose} style={styles.apply} /></View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' }, scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(25,20,48,0.38)' },
  sheet: { maxHeight: '84%', paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xl, backgroundColor: colors.background, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl },
  grabber: { width: 36, height: 4, borderRadius: radii.pill, backgroundColor: '#D8D5E1', alignSelf: 'center', marginBottom: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md }, headerIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft }, headerCopy: { flex: 1 },
  title: { ...typography.title, color: colors.text }, subtitle: { ...typography.caption, color: colors.muted, fontSize: 10, marginTop: 1 }, close: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  section: { ...typography.label, color: colors.muted, fontSize: 9, marginTop: spacing.md, marginBottom: spacing.sm }, chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 7, borderRadius: radii.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border }, chipSelected: { backgroundColor: colors.primarySoft, borderColor: '#D8D1F3' },
  chipText: { ...typography.caption, color: colors.muted, fontSize: 11, fontWeight: '600' }, chipTextSelected: { color: colors.primary }, sortRow: { flexDirection: 'row', gap: spacing.xs },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.md }, reset: { paddingHorizontal: spacing.md, paddingVertical: 12 }, resetText: { ...typography.body, color: colors.primary, fontWeight: '700' }, apply: { flex: 1 },
});
