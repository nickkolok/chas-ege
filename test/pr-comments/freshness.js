'use strict';
// Тест: freshness (dev/pr-comments.js) — сверка файла зеркала с поиском GitHub: поиск считает
// только обычные комментарии (…#issuecomment-…), замечания к строкам (…#discussion_r…) — нет.

const { freshness } = require('../../dev/pr-comments.js');

module.exports = function (QUnit) {
	QUnit.module('pr-comments: freshness (dev/pr-comments.js)');

	const issue = (id) => ({ html_url: 'https://github.com/nickkolok/chas-ege/pull/1078#issuecomment-' + id });
	const line = (id) => ({ html_url: 'https://github.com/nickkolok/chas-ege/pull/1078#discussion_r' + id, path: 'a.js' });
	const json = { comments: [issue(1), issue(2), line(3)], reviews: [] };

	QUnit.test('Не хватает комментариев — stale, сколько и когда PR менялся', function (assert) {
		const r = freshness(json, { comments: 5, updatedAt: '2026-12-09T23:46:12Z' });
		assert.true(r.stale);
		assert.ok(r.note.includes('2 из 5') && r.note.includes('не хватает 3'), r.note);
		assert.ok(r.note.includes('2026-12-09T23:46'), r.note);
	});

	QUnit.test('Обычные комментарии все: замечания к строкам не в счёт — не stale', function (assert) {
		const r = freshness(json, { comments: 2, updatedAt: '2026-12-09T23:46:12Z' });
		assert.false(r.stale);
		assert.ok(r.note.includes('все (2)'), r.note);
		assert.ok(r.note.includes('ревью'), 'напоминает, что ревью поиск не считает: ' + r.note);
	});

	QUnit.test('PR нет в зеркале: stale, только если в PR есть комментарии', function (assert) {
		assert.true(freshness(null, { comments: 6, updatedAt: '2026-12-09T23:55:00Z' }).stale);
		assert.false(freshness(null, { comments: 0, updatedAt: '2026-12-09T23:55:00Z' }).stale);
	});

	QUnit.test('Поиск PR не нашёл — не stale, свежесть не проверена', function (assert) {
		const r = freshness(json, undefined);
		assert.false(r.stale);
		assert.ok(r.note.includes('не проверена'), r.note);
	});

	QUnit.test('Старый файл зеркала без comments — ноль комментариев', function (assert) {
		assert.true(freshness({}, { comments: 1, updatedAt: '' }).stale);
	});
};
