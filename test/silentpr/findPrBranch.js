'use strict';
// Тест: findPrBranch (dev/silentpr.js) — ветка PR по хешу головы среди веток форков.
// Бандл не нужен: silentpr.js подключается как модуль, main() при этом не запускается.

const { findPrBranch } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	QUnit.module('silentpr: findPrBranch (dev/silentpr.js)');

	const head = 'a'.repeat(40);
	const forks = new Map([
		['chas-ege-ellariya', new Map([['silentpr/sugarhedgehog/newTask_27068', head], ['devel', 'b'.repeat(40)]])],
		['sugarhedgehog', new Map([['newTask_27068', head], ['devel', 'b'.repeat(40)]])],
	]);

	QUnit.test('Ветка — по хешу головы, silentpr/… не в счёт', function (assert) {
		assert.deepEqual(findPrBranch(head, forks), { author: 'sugarhedgehog', branch: 'newTask_27068' });
	});

	QUnit.test('Автор известен — ищется только в его форке, регистр ника не важен', function (assert) {
		assert.deepEqual(findPrBranch(head, forks, 'SugarHedgehog'), { author: 'SugarHedgehog', branch: 'newTask_27068' });
		assert.strictEqual(findPrBranch(head, forks, 'chas-ege-vega'), null, 'в чужом форке не ищется');
		assert.strictEqual(findPrBranch('c'.repeat(40), forks), null, 'такой головы нет');
	});
};
