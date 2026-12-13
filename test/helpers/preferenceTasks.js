'use strict';
// Задачи для тестов dev/consumers-diff.js про метки preference (test/consumers-diff/):
// одни и те же две задачи до и после переименования метки «curd: число» в «curdNumber».

const task = (combo, preference, txt, ver) => ({
	label: 'Combination 1/2 ' + combo + ', Example 1/1', preference, txt, ver: [ver], rsh: '',
});
const before = [
	task('[["pack"]]', [['pack', 'curd: число']], 'Пачка', '5'),
	task('[["curd: число"]]', [['pack', 'curd: число']], 'Сырок', '7'),
];
const renamed = [
	task('[["pack"]]', [['pack', 'curdNumber']], 'Пачка', '5'),
	task('[["curdNumber"]]', [['pack', 'curdNumber']], 'Сырок', '7'),
];

module.exports = { task, before, renamed };
