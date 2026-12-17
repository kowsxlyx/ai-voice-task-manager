const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { transformSync } = require('@babel/core');

function loadModule(relativePath) {
  const filename = path.join(__dirname, '..', relativePath);
  const source = fs.readFileSync(filename, 'utf8');
  const { code } = transformSync(source, {
    filename,
    babelrc: false,
    configFile: false,
    plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
  });
  const module = { exports: {} };
  new Function('exports', 'require', 'module', code)(module.exports, require, module);
  return module.exports;
}

const taskReducer = loadModule('src/state/taskReducer.js').default;
const { filterTasks, matchesTaskStatus } = loadModule('src/utils/taskUtils.js');
const now = new Date(2026, 4, 5, 10, 0, 0, 0);
const at = (dayOffset, hour) => {
  const date = new Date(now);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};
const task = (id, overrides = {}) => ({
  id, title: `Task ${id}`, description: 'Sample task description', category: 'Work', priority: 'Medium',
  dueAt: at(0, 14), completed: false, reminderEnabled: true, ...overrides,
});

test('create and edit tasks with all form fields', () => {
  let state = taskReducer([], { type: 'add', id: 'created-1', task: task('created-1') });
  assert.equal(state.length, 1);
  state = taskReducer(state, { type: 'update', id: 'created-1', updates: {
    title: 'Prepare client proposal', description: 'Include pricing and timeline', category: 'Meeting',
    priority: 'High', dueAt: at(1, 15), reminderEnabled: false,
  } });
  assert.deepEqual(state[0], task('created-1', {
    title: 'Prepare client proposal', description: 'Include pricing and timeline', category: 'Meeting',
    priority: 'High', dueAt: at(1, 15), reminderEnabled: false,
  }));
  assert.equal(filterTasks(state, { category: 'Meeting', priority: 'High', query: 'pricing' }, now).length, 1);
});

test('search by title, description, and category', () => {
  const tasks = [task('1', { category: 'Shopping', description: 'Pick up coffee' }), task('2', { title: 'Review meeting notes' })];
  assert.equal(filterTasks(tasks, { query: 'coffee' }, now)[0].id, '1');
  assert.equal(filterTasks(tasks, { query: 'shopping' })[0].id, '1');
  assert.equal(filterTasks(tasks, { query: 'nothing matches' }).length, 0);
});

test('status tabs separate today, upcoming, completed, and overdue tasks', () => {
  const tasks = [
    task('today', { dueAt: at(0, 14) }),
    task('upcoming', { dueAt: at(1, 14) }),
    task('completed', { dueAt: at(0, 11), completed: true }),
    task('overdue', { dueAt: at(-1, 15) }),
  ];
  assert.deepEqual(filterTasks(tasks, { status: 'Today' }, now).map((item) => item.id), ['today']);
  assert.deepEqual(filterTasks(tasks, { status: 'Upcoming' }, now).map((item) => item.id), ['upcoming']);
  assert.deepEqual(filterTasks(tasks, { status: 'Completed' }, now).map((item) => item.id), ['completed']);
  assert.deepEqual(filterTasks(tasks, { status: 'Overdue' }, now).map((item) => item.id), ['overdue']);
  assert.equal(matchesTaskStatus(tasks[3], 'Overdue', now), true);
});

test('sort tasks by deadline and priority', () => {
  const tasks = [task('later', { priority: 'High', dueAt: at(1, 12) }), task('urgent', { priority: 'Low', dueAt: at(0, 12) }), task('medium', { priority: 'Medium', dueAt: at(2, 12) })];
  assert.deepEqual(filterTasks(tasks, { sortBy: 'deadline' }, now).map((item) => item.id), ['urgent', 'later', 'medium']);
  assert.deepEqual(filterTasks(tasks, { sortBy: 'priority' }, now).map((item) => item.id), ['later', 'medium', 'urgent']);
});

test('complete, uncomplete, and delete tasks', () => {
  let state = [task('toggle-me')];
  state = taskReducer(state, { type: 'toggle', id: 'toggle-me' });
  assert.equal(state[0].completed, true);
  assert.deepEqual(filterTasks(state, { status: 'Completed' }, now).map((item) => item.id), ['toggle-me']);
  state = taskReducer(state, { type: 'toggle', id: 'toggle-me' });
  assert.equal(state[0].completed, false);
  state = taskReducer(state, { type: 'delete', id: 'toggle-me' });
  assert.equal(state.length, 0);
});
