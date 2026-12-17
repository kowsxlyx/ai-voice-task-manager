export default function taskReducer(state, action) {
  switch (action.type) {
    case 'add':
      return [{ ...action.task, id: action.id || `task-${Date.now()}-${Math.floor(Math.random() * 10000)}` }, ...state];
    case 'update':
      return state.map((task) => task.id === action.id ? { ...task, ...action.updates } : task);
    case 'toggle':
      return state.map((task) => task.id === action.id ? { ...task, completed: !task.completed } : task);
    case 'delete':
      return state.filter((task) => task.id !== action.id);
    default:
      return state;
  }
}
