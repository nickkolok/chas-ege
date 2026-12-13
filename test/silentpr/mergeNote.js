'use strict';
// Тест: mergeNote (dev/silentpr.js) — как в выводе сказано о слиянии непринятых коммитов с головой PR.

const { mergeNote } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	QUnit.module('silentpr: mergeNote (dev/silentpr.js)');

	QUnit.test('Чисто или конфликт с перечнем файлов', function (assert) {
		assert.strictEqual(mergeNote({ behind: 2, conflict: [] }), 'с головой PR сливается чисто');
		assert.strictEqual(mergeNote({ behind: 1, conflict: ['lib/lx.js', 'test/lx/a.js'] }),
			'конфликт с головой PR: lib/lx.js, test/lx/a.js');
	});
};
