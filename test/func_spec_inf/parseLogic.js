'use strict';
// Тест: parseLogic (lib/func_spec_inf.js) — логическое выражение из genLogFunc → выражение JS.
// Порядок операций без скобок — как в школьном курсе и в заданиях ЕГЭ и ОГЭ по информатике:
// отрицание, конъюнкция, дизъюнкция, импликация, эквивалентность; одинаковые — слева направо.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): функции глобальные.

module.exports = function (QUnit) {
	QUnit.module('func_spec_inf: parseLogic (lib/func_spec_inf.js)');

	const evaluate = (exp, x) => !!new Function('x', 'return ' + parseLogic(exp))(x);
	const impl = (a, b) => !a || b;
	// Все наборы значений трёх переменных
	const rows = [...Array(8).keys()].map((m) => [!!(m & 1), !!(m & 2), !!(m & 4)]);
	const same = (assert, exp, expected, what) => {
		const wrong = rows.filter((x) => evaluate(exp, x) !== expected(x));
		assert.strictEqual(wrong.length, 0, exp + ' — ' + what + (wrong.length ? '; расходится при x = ' + JSON.stringify(wrong[0]) : ''));
	};

	QUnit.test('Эквивалентность — слабее всех: A ≡ B ∨ C — это A ≡ (B ∨ C)', function (assert) {
		same(assert, 'x[0]~x[1]||x[2]', (x) => x[0] === (x[1] || x[2]), 'A ≡ (B ∨ C)');
		same(assert, '(!x[0]||!x[1])~!x[2]||x[0]', (x) => (!x[0] || !x[1]) === (!x[2] || x[0]), 'пример из ревью 01.12.2026');
		same(assert, 'x[0]>x[1]~x[2]', (x) => impl(x[0], x[1]) === x[2], '(A → B) ≡ C');
		same(assert, 'x[0]~x[1]&&x[2]', (x) => x[0] === (x[1] && x[2]), 'A ≡ (B ∧ C)');
	});

	QUnit.test('Импликация — слабее дизъюнкции и конъюнкции: A ∨ B → C — это (A ∨ B) → C', function (assert) {
		same(assert, 'x[0]||x[1]>x[2]', (x) => impl(x[0] || x[1], x[2]), '(A ∨ B) → C');
		same(assert, 'x[0]>x[1]&&x[2]', (x) => impl(x[0], x[1] && x[2]), 'A → (B ∧ C)');
		same(assert, '!x[0]&&x[1]>x[2]', (x) => impl(!x[0] && x[1], x[2]), '(¬A ∧ B) → C');
	});

	QUnit.test('Одинаковые операции — слева направо; скобки и отрицания', function (assert) {
		same(assert, 'x[0]>x[1]>x[2]', (x) => impl(impl(x[0], x[1]), x[2]), '(A → B) → C');
		same(assert, 'x[0]~x[1]~x[2]', (x) => (x[0] === x[1]) === x[2], '(A ≡ B) ≡ C');
		same(assert, 'x[0]>(x[1]>x[2])', (x) => impl(x[0], impl(x[1], x[2])), 'скобки');
		same(assert, '!(x[0]>x[1])', (x) => !impl(x[0], x[1]), 'отрицание скобки');
		same(assert, 'x[0]~!(!x[1]&&x[2])', (x) => x[0] === !(!x[1] && x[2]), 'отрицание перед скобкой справа от «~»');
		same(assert, '!!x[0]||x[1]&&x[2]', (x) => x[0] || (x[1] && x[2]), 'двойное отрицание; ∧ раньше ∨');
	});

	QUnit.test('Неверная запись — ошибка, а не молча другое выражение', function (assert) {
		assert.throws(() => parseLogic('(x[0]&&x[1]'), /нет закрывающей скобки/, 'незакрытая скобка');
		assert.throws(() => parseLogic('x[0]&&x[1])'), /лишний символ/, 'лишняя скобка');
		assert.throws(() => parseLogic('x[0]&&'), /ожидалась переменная/, 'нет операнда');
	});

	QUnit.test('genLogFunc: 2000 выражений — все разбираются', function (assert) {
		let broken = 0;
		let example = '';
		for (let i = 0; i < 2000; i++) {
			const exp = genLogFunc(4);
			try {
				new Function('x', 'return ' + parseLogic(exp));
			} catch (e) {
				broken++;
				example = example || exp + ': ' + e.message;
			}
		}
		assert.strictEqual(broken, 0, 'не разобралось' + (example ? ', например ' + example : ''));
	});
};
