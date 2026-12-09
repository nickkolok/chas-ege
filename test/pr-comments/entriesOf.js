'use strict';
// Тест: entriesOf (dev/pr-comments.js) — записи файла зеркала chas-ege-comments:
// комментарии и ревью вместе, по времени, с отбором по автору и времени.
// Бандл не нужен: pr-comments.js — обычный модуль Node.

const { entriesOf } = require('../../dev/pr-comments.js');

const user = (login) => ({ login });
const json = {
	comments: [
		{ user: user('chas-ege-yuliya'), created_at: '2026-12-02T03:33:00Z', body: 'Привет!', html_url: 'u#issuecomment-1' },
		{ user: user('Kira-Dry-Everywhere'), created_at: '2026-12-01T10:00:00Z', body: 'К строке', html_url: 'u#discussion_r2',
			path: 'zdn/a/1/1.js', line: null, original_line: 17 },
		{ user: user('chas-ege-taskbot'), created_at: '2026-12-01T09:00:00Z', body: 'Примеры задач', html_url: 'u#issuecomment-3' },
	],
	reviews: [
		{ user: user('kira-dry-everywhere'), submitted_at: '2026-12-01T10:00:01Z', state: 'COMMENTED', body: '', html_url: 'u#pullrequestreview-4' },
		{ user: user('kira-dry-everywhere'), submitted_at: '2026-12-03T00:00:00Z', state: 'APPROVED', body: '', html_url: 'u#pullrequestreview-5' },
		{ user: user('chas-ege-yuliya'), submitted_at: '2026-12-02T08:30:00Z', state: 'COMMENTED', body: 'Проверила', html_url: 'u#pullrequestreview-6' },
	],
};

module.exports = function (QUnit) {
	QUnit.module('pr-comments: entriesOf (dev/pr-comments.js)');

	QUnit.test('по времени; бот скрыт; пустое COMMENTED пропущено, одобрение без текста — нет', function (assert) {
		const e = entriesOf(json);
		assert.deepEqual(e.map((x) => x.url), ['u#discussion_r2', 'u#issuecomment-1', 'u#pullrequestreview-6', 'u#pullrequestreview-5']);
		assert.deepEqual(e.map((x) => x.state), ['', '', 'COMMENTED', 'APPROVED']);
	});

	QUnit.test('замечание к строке: путь и original_line, если line нет', function (assert) {
		assert.equal(entriesOf(json)[0].where, 'zdn/a/1/1.js:17');
		const moved = { comments: [Object.assign({}, json.comments[1], { line: 20 })] };
		assert.equal(entriesOf(moved)[0].where, 'zdn/a/1/1.js:20');
		assert.equal(entriesOf(json)[1].where, '', 'у обычного комментария места нет');
	});

	QUnit.test('--reviewer: без учёта регистра, несколько логинов', function (assert) {
		const kira = entriesOf(json, { reviewers: ['kira-dry-everywhere'] });
		assert.deepEqual(kira.map((x) => x.url), ['u#discussion_r2', 'u#pullrequestreview-5']);
		const both = entriesOf(json, { reviewers: ['KIRA-DRY-EVERYWHERE', 'chas-ege-yuliya'] });
		assert.equal(both.length, 4);
	});

	QUnit.test('бот: с --with-bot или по имени в --reviewer', function (assert) {
		assert.equal(entriesOf(json, { withBot: true })[0].who, 'chas-ege-taskbot');
		assert.deepEqual(entriesOf(json, { reviewers: ['chas-ege-taskbot'] }).map((x) => x.url), ['u#issuecomment-3']);
	});

	QUnit.test('--since: начало ISO-строки', function (assert) {
		assert.deepEqual(entriesOf(json, { since: '2026-12-02T08' }).map((x) => x.url), ['u#pullrequestreview-6', 'u#pullrequestreview-5']);
		assert.equal(entriesOf(json, { since: '2026-12-02' }).length, 3);
	});

	QUnit.test('старый файл зеркала без reviews', function (assert) {
		assert.equal(entriesOf({ comments: json.comments.slice(0, 1) }).length, 1);
	});
};
