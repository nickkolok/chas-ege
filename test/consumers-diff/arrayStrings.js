'use strict';
// Тест: arrayStrings (dev/consumers-diff.js) — строки в кавычках литерала массива до парной `]`:
// так staleSets читает наборы window.nabor.preferences, в том числе вложенные и многострочные.
// Бандл не нужен: consumers-diff.js подключается как модуль, main() при этом не запускается.

const { arrayStrings } = require('../../dev/consumers-diff.js');

module.exports = function (QUnit) {
	QUnit.module('consumers-diff: arrayStrings (dev/consumers-diff.js)');

	QUnit.test('Плоский массив: строки по порядку, кавычки любые, дальше `]` не читается', function (assert) {
		assert.deepEqual(arrayStrings("['a', \"b\", `c`]; x = ['d'];", 0), ['a', 'b', 'c']);
		assert.deepEqual(arrayStrings('[]', 0), []);
	});

	QUnit.test('Вложенные массивы и переводы строк', function (assert) {
		assert.deepEqual(arrayStrings("[['a', 'b'], [\n\t'c',\n], 'd'] + ['e']", 0), ['a', 'b', 'c', 'd']);
	});

	QUnit.test('Скобки и кавычки внутри строк, экранирование', function (assert) {
		assert.deepEqual(arrayStrings("['a]b', \"c[d\", 'e\\'f']", 0), ['a]b', 'c[d', "e'f"]);
	});

	QUnit.test('Комментарии пропускаются, скобки в них не считаются', function (assert) {
		assert.deepEqual(arrayStrings("[ // старое: ['x'] ]\n\t'a', /* 'y' ] */ 'b',\n]", 0), ['a', 'b']);
	});

	QUnit.test('Нет парной `]` — null', function (assert) {
		assert.strictEqual(arrayStrings("['a', ['b']", 0), null, 'не закрыт внешний массив');
		assert.strictEqual(arrayStrings("['a", 0), null, 'не закрыта строка');
		assert.strictEqual(arrayStrings("['a' /* ]", 0), null, 'не закрыт комментарий');
	});
};
