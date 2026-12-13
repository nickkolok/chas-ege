'use strict';
// Тест: findB (lib/func_spec_inf.js) — конец правого операнда связки «~» в логическом выражении,
// и parseLogic, который им пользуется. Отрицания перед скобкой («~!(…)») findB пропускал,
// а скобку проверял по символу сразу за связкой: операнд резался, и выражение
// ломалось (zdn/inf/A3/1.js: «Unexpected token ')'»).
// Раннер уже загрузил бандл (build/lib/chas-lib.js): функции глобальные.

module.exports = function (QUnit) {
	QUnit.module('func_spec_inf: findB (lib/func_spec_inf.js)');

	// Индекс последнего символа правого операнда связки, которая стоит на месте t
	const endOfRight = (exp) => findB(exp, exp.indexOf('~'));

	QUnit.test('Переменная и переменная с отрицаниями — до «]»', function (assert) {
		assert.strictEqual(endOfRight('x[0]~x[1]'), 8, 'x[1]');
		assert.strictEqual(endOfRight('x[0]~!x[1]'), 9, '!x[1]');
		assert.strictEqual(endOfRight('x[0]~!!x[1]&&x[2]'), 10, '!!x[1], дальше — уже другой операнд');
	});

	QUnit.test('Скобка — до парной «)», в том числе после отрицаний', function (assert) {
		const plain = 'x[0]~(x[1]&&x[2])';
		assert.strictEqual(endOfRight(plain), plain.length - 1, plain);
		const negated = 'x[0]~!(!x[1]&&x[2])';
		assert.strictEqual(endOfRight(negated), negated.length - 1, negated + ': отрицание перед скобкой');
		const twice = 'x[0]~!!(x[1]||(x[2]&&x[3]))||x[1]';
		assert.strictEqual(endOfRight(twice), twice.indexOf('))') + 1, twice + ': вложенные скобки');
	});

	QUnit.test('parseLogic: отрицание перед скобкой справа от «~» — выражение цело и верно', function (assert) {
		const parsed = parseLogic('x[0]~!(!x[1]&&x[2])');
		const f = new Function('x', 'return ' + parsed);
		for (let m = 0; m < 8; m++) {
			const x = [!!(m & 1), !!(m & 2), !!(m & 4)];
			assert.strictEqual(!!f(x), x[0] === !(!x[1] && x[2]), parsed + ' при x = ' + JSON.stringify(x));
		}
	});

	QUnit.test('parseLogic(genLogFunc(4)) — всегда синтаксически верное выражение', function (assert) {
		let broken = 0;
		let example = '';
		for (let i = 0; i < 2000; i++) {
			const exp = genLogFunc(4);
			try {
				new Function('x', 'return ' + parseLogic(exp));
			} catch (e) {
				broken++;
				example = example || exp;
			}
		}
		// До правки — около 15 из 2000 (147 из 20 000 в ревью 01.12.2026)
		assert.strictEqual(broken, 0, 'битых выражений из 2000' + (example ? ', например ' + example : ''));
	});
};
