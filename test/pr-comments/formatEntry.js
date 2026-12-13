'use strict';
// Тест: formatEntry (dev/pr-comments.js) — строка записи зеркала для вывода.

const { formatEntry } = require('../../dev/pr-comments.js');

const entry = (o) => Object.assign({ at: '2026-12-01T20:06:31Z', who: 'kira', where: '', state: '', body: '', url: 'u' }, o);

module.exports = function (QUnit) {
	QUnit.module('pr-comments: formatEntry (dev/pr-comments.js)');

	QUnit.test('строка: номер, время до минут, автор, место, текст в одну строку', function (assert) {
		assert.equal(formatEntry(1589, entry({ where: 'zdn/a.js:17', body: 'Раз.\n\n  Два.' })), '#1589 2026-12-01T20:06 kira @zdn/a.js:17: Раз. Два.');
	});

	QUnit.test('длинный текст обрезается до 300 знаков', function (assert) {
		const s = formatEntry(1, entry({ body: 'я'.repeat(301) }));
		assert.ok(s.endsWith('я'.repeat(300) + ' …'));
		assert.equal(formatEntry(1, entry({ body: 'я'.repeat(300) })).endsWith('я …'), false, 'ровно 300 — без многоточия');
	});

	QUnit.test('ревью: пометка состояния, у одобрения без текста — только она', function (assert) {
		assert.equal(formatEntry(1, entry({ state: 'APPROVED' })), '#1 2026-12-01T20:06 kira: [APPROVED]');
		assert.equal(formatEntry(1, entry({ state: 'COMMENTED', body: 'Текст' })), '#1 2026-12-01T20:06 kira: [COMMENTED] Текст');
	});

	QUnit.test('ЗАМЕЧАНИЙ_НЕТ: только раздел follow-up, без него — null', function (assert) {
		const body = 'ЗАМЕЧАНИЙ_НЕТ\n\nСмотрела голову PR.\n\nВне скоупа / follow-up: дефолт пунктира.';
		assert.equal(formatEntry(1, entry({ body })), '#1 2026-12-01T20:06 kira: ЗАМЕЧАНИЙ_НЕТ … Вне скоупа / follow-up: дефолт пунктира.');
		assert.equal(formatEntry(1, entry({ body: 'ЗАМЕЧАНИЙ_НЕТ\n\nВсё хорошо.' })), null);
		assert.equal(formatEntry(1, entry({ body: 'ЗАМЕЧАНИЙ_НЕТ … вне скоупа. Follow-up (не этот PR): x' })).includes('вне скоупа. Follow-up'), true,
			'раздел ищется без учёта регистра');
	});

	QUnit.test('ссылка из другого PR: строкой, как комментарий; «ЗАМЕЧАНИЙ_НЕТ» в заголовке того PR её не прячет', function (assert) {
		const ref = entry({ who: 'nickkolok', ref: true, url: 'https://github.com/nickkolok/chas-ege/pull/3976',
			body: 'упомянут в PR #3976 «ЗАМЕЧАНИЙ_НЕТ: шаблон» (closed, автор chas-ege-ellariya)' });
		assert.equal(formatEntry(4007, ref), '#4007 2026-12-01T20:06 nickkolok: упомянут в PR #3976 «ЗАМЕЧАНИЙ_НЕТ: шаблон» (closed, автор chas-ege-ellariya)');
		assert.equal(formatEntry(4007, ref, { full: true }), '#4007 2026-12-01T20:06 nickkolok https://github.com/nickkolok/chas-ege/pull/3976\n'
			+ 'упомянут в PR #3976 «ЗАМЕЧАНИЙ_НЕТ: шаблон» (closed, автор chas-ege-ellariya)\n');
	});

	QUnit.test('--full: заголовок со ссылкой, текст целиком с новой строки', function (assert) {
		const body = 'ЗАМЕЧАНИЙ_НЕТ\n\nВсё хорошо.';
		assert.equal(formatEntry(1, entry({ body, url: 'https://x#pullrequestreview-5' }), { full: true }),
			'#1 2026-12-01T20:06 kira https://x#pullrequestreview-5\n' + body + '\n');
	});
};
