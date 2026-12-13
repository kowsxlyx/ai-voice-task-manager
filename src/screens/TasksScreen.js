import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CirclePlus, ListFilter, Search } from 'lucide-react-native';
import AppHeader from '../components/AppHeader';
import EmptyState from '../components/EmptyState';
import PrimaryButton from '../components/PrimaryButton';
import TaskCard from '../components/TaskCard';
import TextField from '../components/TextField';
import { tasks } from '../constants/mockData';
import { colors, radii, spacing, typography } from '../constants/theme';

export default function TasksScreen() {
  const [query, setQuery] = useState('');
  const filteredTasks = useMemo(() => tasks.filter((task) => task.title.toLowerCase().includes(query.trim().toLowerCase())), [query]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <AppHeader title="Your tasks" subtitle="STAY ON TOP OF IT" icon={CirclePlus} actionLabel="Add a task" />
      <View style={styles.intro}><Text style={styles.heading}>All tasks</Text><Text style={styles.caption}>A clear list makes room for your best work.</Text></View>
      <TextField icon={Search} value={query} onChangeText={setQuery} placeholder="Search your tasks" returnKeyType="search" />
      <View style={styles.filterRow}><Text style={styles.listLabel}>UP NEXT <Text style={styles.count}>· {filteredTasks.length}</Text></Text><View style={styles.filterPill}><ListFilter color={colors.primary} size={14} /><Text style={styles.filterText}>All tasks</Text></View></View>
      {filteredTasks.length ? <View style={styles.taskList}>{filteredTasks.map((task) => <TaskCard key={task.id} task={task} />)}</View> : <EmptyState icon={Search} title="No tasks found" description="Try another search, or clear the field to see all of your tasks." />}
      <View style={styles.addCard}><View style={styles.addCopy}><Text style={styles.addTitle}>Something on your mind?</Text><Text style={styles.caption}>Capture it before it slips away.</Text></View><PrimaryButton label="Add a task" icon={CirclePlus} onPress={() => {}} style={styles.addButton} /></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl },
  intro: { marginTop: spacing.xl, marginBottom: spacing.md }, heading: { ...typography.hero, color: colors.text }, caption: { ...typography.body, color: colors.muted, marginTop: 4 },
  filterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.md },
  listLabel: { ...typography.label, color: colors.muted }, count: { color: colors.primary },
  filterPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: radii.pill, backgroundColor: colors.primarySoft },
  filterText: { ...typography.caption, color: colors.primary, fontWeight: '700', fontSize: 11 }, taskList: { gap: spacing.sm },
  addCard: { marginTop: spacing.xl, borderRadius: radii.lg, backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1, padding: spacing.md },
  addCopy: { marginBottom: spacing.md }, addTitle: { ...typography.title, color: colors.text }, addButton: { alignSelf: 'flex-start' },
});
