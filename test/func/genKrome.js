'use strict';
// Тест: genKrome (lib/func.js) — случайное значение генератора, не входящее в запрещённые.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): genKrome — глобальная.
// Генератор в тестах детерминированный (циклический), чтобы проверка не зависела от Math.random.

module.exports = function (QUnit) {
	QUnit.module('func: genKrome (lib/func.js)');

	QUnit.test('genKrome: результат генератора не входит в массив запрещённых', function (assert) {
		const forbidden = [1, 2, 3, 4, 5];
		let seq = 0;
		const gen = () => (seq++ % 6) + 1; // 1..6: запрещено 1..5, значит всегда 6
		for (let i = 0; i < 50; i++) {
			assert.strictEqual(genKrome(forbidden, gen), 6, 'все запрещённые пропущены');
		}
	});

	QUnit.test('genKrome: одно запрещённое значение', function (assert) {
		let seq = 0;
		const gen = () => (seq++ % 3) + 1; // 1,2,3
		for (let i = 0; i < 50; i++) {
			assert.notStrictEqual(genKrome(2, gen), 2, 'запрещённое значение не выдано');
		}
	});

	QUnit.test('genKrome: пустой массив запрещённых — значение генератора как есть', function (assert) {
		assert.strictEqual(genKrome([], () => 42), 42, 'без запретов генератор не ограничен');
	});

	QUnit.test('genKrome: строки (как genLogFunc в шаблоне)', function (assert) {
		const forbidden = ['a', 'b'];
		let seq = 0;
		const gen = () => ['a', 'b', 'c'][seq++ % 3];
		for (let i = 0; i < 30; i++) {
			assert.strictEqual(genKrome(forbidden, gen), 'c', 'строки-запреты пропущены');
		}
	});
};
