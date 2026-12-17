import { createContext, useMemo, useReducer } from 'react';
import { tasks as sampleTasks } from '../constants/mockData';
import taskReducer from './taskReducer';
import useNotifications from '../hooks/useNotifications';
import useProfileSettings from '../hooks/useProfileSettings';

export const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const [tasks, dispatch] = useReducer(taskReducer, sampleTasks.map((task) => ({ ...task })));
  const { pushNotification } = useNotifications();
  const { preferences } = useProfileSettings();
  const value = useMemo(() => ({
    tasks,
    addTask: (task) => dispatch({ type: 'add', task }),
    updateTask: (id, updates) => dispatch({ type: 'update', id, updates }),
    toggleTask: (id) => {
      const task = tasks.find((item) => item.id === id);
      if (task && !task.completed && preferences.notificationsEnabled && preferences.completionAlerts) pushNotification({ type: 'completion', title: 'Task completed', message: `${task.title} was marked complete.`, taskId: task.id });
      dispatch({ type: 'toggle', id });
    },
    deleteTask: (id) => dispatch({ type: 'delete', id }),
  }), [tasks, pushNotification, preferences.notificationsEnabled, preferences.completionAlerts]);
  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
