'use strict';
// Тест: genAssertIncompatiblePreferences и IncompatiblePreferencesError (lib/func_assert.js).
// Раннер уже загрузил бандл (build/lib/chas-lib.js): обе функции — глобальные.

module.exports = function registerGenAssertIncompatiblePreferencesTests(QUnit) {
	QUnit.module('func_assert: genAssertIncompatiblePreferences (lib/func_assert.js)');

	QUnit.test('Ложное условие — IncompatiblePreferencesError, истинное — ничего', function (assert) {
		assert.throws(function () {
			genAssertIncompatiblePreferences(false, 'нельзя вместе');
		}, function (e) {
			return e instanceof IncompatiblePreferencesError && e instanceof Error &&
				e.name === 'IncompatiblePreferencesError' && e.message === 'нельзя вместе';
		}, 'отличима от прочих ошибок через instanceof');
		assert.throws(function () {
			genAssertIncompatiblePreferences(false);
		}, /Несовместимые предпочтения/, 'сообщение по умолчанию');
		genAssertIncompatiblePreferences(true, 'не бросает');
		assert.ok(true, 'истинное условие — без исключения');
	});
};
