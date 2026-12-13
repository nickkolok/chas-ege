'use strict';
// Тест: othersReport (dev/silentpr.js) — строки вывода о silentpr других ревьюеров к этому PR.

const { othersReport } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	QUnit.module('silentpr: othersReport (dev/silentpr.js)');

	const ref = 'refs/remotes/review-silentpr/kira-dry-everywhere/sugarhedgehog/newTask_27193';

	QUnit.test('Чужих silentpr нет — ничего не печатается', function (assert) {
		assert.deepEqual(othersReport([], '/tmp/sp-1078'), []);
	});

	QUnit.test('Принятый — одной строкой, без подсказки про cherry-pick', function (assert) {
		assert.deepEqual(othersReport([{ fork: 'zer00player', ref, pending: [], stale: null }], '/tmp/sp-1078'),
			['silentpr других ревьюеров к этому PR:', '  zer00player: принят']);
	});

	QUnit.test('Непринятые коммиты: список, слияние с головой PR, ссылка в копии и как перенести', function (assert) {
		const lines = othersReport([
			{ fork: 'kira-dry-everywhere', ref, pending: ['cf1d6b7 [zdn][fix] 27193: ширина верха'], stale: { behind: 2, conflict: ['zdn/matege2024b/11/27193.js'] } },
			{ fork: 'chas-ege-vega', ref: ref.replace('kira-dry-everywhere', 'chas-ege-vega'), pending: ['abc1234 [zdn] опечатка'], stale: null },
		], '/tmp/sp-1078');
		assert.strictEqual(lines[0], 'silentpr других ревьюеров к этому PR:');
		assert.strictEqual(lines[1], '  kira-dry-everywhere: не принято коммитов — 1, конфликт с головой PR: zdn/matege2024b/11/27193.js (в копии — ' + ref + '):');
		assert.strictEqual(lines[2], '    cf1d6b7 [zdn][fix] 27193: ширина верха');
		assert.ok(lines[3].startsWith('  chas-ege-vega: не принято коммитов — 1, построен на нынешней голове PR'), lines[3]);
		assert.strictEqual(lines[4], '    abc1234 [zdn] опечатка');
		assert.ok(lines[5].includes('git -C /tmp/sp-1078 cherry-pick ХЕШ'), lines[5]);
		assert.strictEqual(lines.length, 6);
	});
};
