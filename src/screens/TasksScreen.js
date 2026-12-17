import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Bell, CalendarDays, CirclePlus, Clock3, Search, SlidersHorizontal } from 'lucide-react-native';
import AppHeader from '../components/AppHeader';
import EmptyState from '../components/EmptyState';
import TaskCard from '../components/TaskCard';
import TaskFilterSheet from '../components/TaskFilterSheet';
import TextField from '../components/TextField';
import useTasks from '../hooks/useTasks';
import { colors, radii, shadows, spacing, typography } from '../constants/theme';
import { filterTasks, matchesTaskStatus, taskFilters } from '../utils/taskUtils';

function countFor(tasks, status) {
  return tasks.filter((task) => matchesTaskStatus(task, status)).length;
}

export default function TasksScreen({ navigation }) {
  const { tasks, toggleTask, deleteTask } = useTasks();
  const [status, setStatus] = useState('All');
  const [searchVisible, setSearchVisible] = useState(false);
  const [query, setQuery] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [category, setCategory] = useState('All');
  const [priority, setPriority] = useState('Any priority');
  const [sortBy, setSortBy] = useState('deadline');
  const [notice, setNotice] = useState('');

  const visibleTasks = useMemo(() => filterTasks(tasks, { status, category, priority, query, sortBy }), [tasks, status, category, priority, query, sortBy]);

  const openForm = (task) => navigation.navigate('TaskForm', { taskId: task?.id || null, formKey: Date.now() });
  const handleDelete = (task) => {
    deleteTask(task.id);
    setNotice(`“${task.title}” was removed from My Tasks.`);
  };
  const resetFilters = () => { setCategory('All'); setPriority('Any priority'); setSortBy('deadline'); };

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <AppHeader title="My Tasks" subtitle={`${tasks.length} TASKS IN YOUR SPACE`} icon={Bell} actionLabel="Open notifications" onAction={() => navigation.navigate('Notifications')} secondaryIcon={CalendarDays} secondaryActionLabel="Open calendar" onSecondaryAction={() => navigation.navigate('Calendar')} />

        <View style={styles.intro}><Text style={styles.heading}>Stay in control.</Text><Text style={styles.caption}>A thoughtful plan makes room for good work.</Text></View>
        {notice ? <Pressable accessibilityRole="button" accessibilityLabel="Dismiss task message" onPress={() => setNotice('')} style={styles.notice}><Text style={styles.noticeText}>{notice}</Text></Pressable> : null}

        <View style={styles.searchTools}>
          <View style={styles.resultLabel}><Text style={styles.resultCount}>{visibleTasks.length}</Text><Text style={styles.resultCaption}>{visibleTasks.length === 1 ? 'task' : 'tasks'} shown</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel={searchVisible ? 'Close search' : 'Search tasks'} onPress={() => { setSearchVisible(!searchVisible); setQuery(''); }} style={({ pressed }) => [styles.toolButton, pressed && styles.pressed]}><Search color={searchVisible ? colors.primary : colors.text} size={18} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Filter and sort tasks" onPress={() => setFilterVisible(true)} style={({ pressed }) => [styles.toolButton, (category !== 'All' || priority !== 'Any priority') && styles.activeTool, pressed && styles.pressed]}><SlidersHorizontal color={category !== 'All' || priority !== 'Any priority' ? colors.primary : colors.text} size={18} /></Pressable>
        </View>
        {searchVisible ? <TextField icon={Search} value={query} onChangeText={setQuery} placeholder="Search title, description, or category" returnKeyType="search" style={styles.searchField} /> : null}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {taskFilters.map((item) => {
            const selected = item === status;
            return <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected }} onPress={() => setStatus(item)} style={[styles.tab, selected && styles.selectedTab]}>
              <Text style={[styles.tabText, selected && styles.selectedTabText]}>{item}</Text><View style={[styles.tabCount, selected && styles.selectedTabCount]}><Text style={[styles.tabCountText, selected && styles.selectedTabText]}>{countFor(tasks, item)}</Text></View>
            </Pressable>;
          })}
        </ScrollView>

        <View style={styles.sectionHeading}>
          <View><Text style={styles.sectionTitle}>{status === 'All' ? 'All tasks' : `${status} tasks`}</Text><Text style={styles.sectionCaption}>{status === 'Overdue' ? 'Past due and ready for a new plan' : 'Your plan, organized at a glance'}</Text></View>
          {status === 'Upcoming' ? <View style={styles.sectionIcon}><CalendarDays color={colors.primary} size={15} /></View> : status === 'Today' ? <View style={styles.sectionIcon}><Clock3 color={colors.primary} size={15} /></View> : null}
        </View>

        {visibleTasks.length ? <View style={styles.taskList}>{visibleTasks.map((task) => <TaskCard key={task.id} task={task} variant="detailed" onToggle={toggleTask} onPress={() => openForm(task)} onEdit={openForm} onDelete={handleDelete} />)}</View> : <EmptyState icon={status === 'Completed' ? CalendarDays : Search} title={status === 'Completed' ? 'No completed tasks yet' : 'Nothing to show here'} description={query ? 'Try a different search or update your filters.' : 'Add a task or choose a different filter to see more of your plan.'} />}
      </ScrollView>

      <Pressable accessibilityRole="button" onPress={() => openForm()} style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}><CirclePlus color={colors.white} size={20} strokeWidth={2.2} /><Text style={styles.fabText}>Add Task</Text></Pressable>
      <TaskFilterSheet visible={filterVisible} onClose={() => setFilterVisible(false)} category={category} onCategoryChange={setCategory} priority={priority} onPriorityChange={setPriority} sortBy={sortBy} onSortChange={setSortBy} onReset={resetFilters} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, scroll: { flex: 1 }, content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, paddingBottom: 104 },
  intro: { marginTop: spacing.xl, marginBottom: spacing.md }, heading: { ...typography.hero, color: colors.text }, caption: { ...typography.body, color: colors.muted, marginTop: 4 },
  searchTools: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: spacing.sm }, resultLabel: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 5 }, resultCount: { ...typography.title, color: colors.text, fontSize: 17 }, resultCaption: { ...typography.caption, color: colors.muted, fontSize: 10 },
  toolButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border }, activeTool: { backgroundColor: colors.primarySoft, borderColor: '#D8D1F3' }, pressed: { opacity: 0.75, transform: [{ scale: 0.96 }] },
  searchField: { marginTop: spacing.sm }, tabs: { gap: spacing.xs, paddingVertical: spacing.md }, tab: { minHeight: 37, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderRadius: radii.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border }, selectedTab: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { ...typography.caption, color: colors.muted, fontWeight: '600', fontSize: 11 }, selectedTabText: { color: colors.white }, tabCount: { minWidth: 17, height: 17, paddingHorizontal: 4, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceMuted }, selectedTabCount: { backgroundColor: 'rgba(255,255,255,0.2)' }, tabCountText: { color: colors.muted, fontSize: 9, fontWeight: '700' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs, marginBottom: spacing.md }, sectionTitle: { ...typography.heading, color: colors.text, fontSize: 18 }, sectionCaption: { ...typography.caption, color: colors.muted, marginTop: 2 }, sectionIcon: { width: 31, height: 31, borderRadius: 11, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  taskList: { gap: spacing.sm }, fab: { position: 'absolute', right: spacing.lg, bottom: spacing.lg, minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: spacing.lg, borderRadius: radii.pill, backgroundColor: colors.primary, ...shadows.floating }, fabText: { ...typography.body, color: colors.white, fontWeight: '700' }, fabPressed: { opacity: 0.9, transform: [{ scale: 0.97 }] },
  notice: { padding: spacing.sm, marginBottom: spacing.xs, backgroundColor: colors.successSoft, borderRadius: radii.md }, noticeText: { ...typography.caption, color: colors.success, fontSize: 11 },
});
