export const taskFilters = ['All', 'Today', 'Upcoming', 'Completed', 'Overdue'];

export function isSameDay(firstValue, secondValue = new Date()) {
  const first = new Date(firstValue);
  const second = new Date(secondValue);
  return first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth() && first.getDate() === second.getDate();
}

export function isOverdue(task, now = new Date()) {
  return !task.completed && new Date(task.dueAt).getTime() < now.getTime();
}

export function formatTaskDue(value, includeDay = true) {
  const date = new Date(value);
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (!includeDay) return time;
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  let day;
  if (isSameDay(date, today)) day = 'Today';
  else if (isSameDay(date, tomorrow)) day = 'Tomorrow';
  else day = date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  return `${day}, ${time}`;
}

export function sortTaskList(list, sortBy) {
  const priority = { High: 0, Medium: 1, Low: 2 };
  return [...list].sort((a, b) => sortBy === 'priority'
    ? priority[a.priority] - priority[b.priority] || new Date(a.dueAt) - new Date(b.dueAt)
    : new Date(a.dueAt) - new Date(b.dueAt));
}

export function matchesTaskStatus(task, status, now = new Date()) {
  const dueDate = new Date(task.dueAt);
  if (status === 'Completed') return task.completed;
  if (status === 'Today') return !task.completed && isSameDay(dueDate, now) && !isOverdue(task, now);
  if (status === 'Upcoming') return !task.completed && dueDate > now && !isSameDay(dueDate, now);
  if (status === 'Overdue') return isOverdue(task, now);
  return true;
}

export function filterTasks(tasks, { status = 'All', category = 'All', priority = 'Any priority', query = '', sortBy = 'deadline' } = {}, now = new Date()) {
  const cleanedQuery = query.trim().toLowerCase();
  const filtered = tasks.filter((task) => matchesTaskStatus(task, status, now))
    .filter((task) => category === 'All' || task.category === category)
    .filter((task) => priority === 'Any priority' || task.priority === priority)
    .filter((task) => !cleanedQuery || `${task.title} ${task.description || ''} ${task.category}`.toLowerCase().includes(cleanedQuery));
  return sortTaskList(filtered, sortBy);
}
