'use strict';
// Тест: parseArgs (dev/pr-comments.js) — ключи командной строки.

const { parseArgs } = require('../../dev/pr-comments.js');

module.exports = function (QUnit) {
	QUnit.module('pr-comments: parseArgs (dev/pr-comments.js)');

	QUnit.test('номера (и с #), --reviewer через запятую и повтором', function (assert) {
		const o = parseArgs(['1589', '#2372', '--reviewer', 'a, b', '--reviewer', 'c', '--full', '--since', '2026-12-08']);
		assert.deepEqual(o.prs, [1589, 2372]);
		assert.deepEqual(o.reviewers, ['a', 'b', 'c']);
		assert.equal(o.full, true);
		assert.equal(o.since, '2026-12-08');
		assert.equal(o.offline, false, 'сверка с GitHub — по умолчанию');
		assert.equal(parseArgs(['1', '--offline']).offline, true, '--offline — без сверки');
	});

	QUnit.test('ошибки: нет номеров, ключ без значения, непонятный аргумент', function (assert) {
		assert.throws(() => parseArgs(['--full']), /хотя бы один номер/);
		assert.throws(() => parseArgs(['1', '--reviewer']), /требует значения/);
		assert.throws(() => parseArgs(['1', '--reviewer', '--full']), /требует значения/);
		assert.throws(() => parseArgs(['1', '--frull']), /Не понимаю/);
		assert.equal(parseArgs(['--help']).help, true, 'справка — без номеров');
	});
};
