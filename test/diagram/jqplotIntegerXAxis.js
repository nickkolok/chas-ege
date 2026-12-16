'use strict';
// Тест: jqplotIntegerXAxis из lib/diagram.js.
// Раннер загрузил бандл (build/lib/chas-lib.js); функция выставлена в global
// блоком в конце lib/diagram.js, поэтому тест проверяет и попадание файла в бандл.

module.exports = function (QUnit) {
	QUnit.module('diagram: jqplotIntegerXAxis (lib/diagram.js)');

	QUnit.test('месяцы 1..12: пустые краевые деления и подписи-числа', function (assert) {
		var axis = jqplotIntegerXAxis(1, 12);
		assert.strictEqual(axis.min, 0.5, 'min = first - 0.5');
		assert.strictEqual(axis.max, 12.5, 'max = last + 0.5');
		assert.deepEqual(axis.ticks[0], [0.5, ''], 'левое краевое деление пустое');
		assert.deepEqual(axis.ticks[axis.ticks.length - 1], [12.5, ''], 'правое краевое деление пустое');
		assert.deepEqual(axis.ticks.slice(1, -1),
			[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6'],[7,'7'],[8,'8'],[9,'9'],[10,'10'],[11,'11'],[12,'12']],
			'подпись-число в каждой целой точке');
		assert.strictEqual(axis.ticks.length, 14, '12 делений + 2 краевых');
	});

	QUnit.test('произвольный целый диапазон (дни 5..9): границы и деления согласованы', function (assert) {
		assert.deepEqual(jqplotIntegerXAxis(5, 9),
			{min: 4.5, max: 9.5, ticks: [[4.5,''],[5,'5'],[6,'6'],[7,'7'],[8,'8'],[9,'9'],[9.5,'']]},
			'краевые деления равны min/max');
	});

	QUnit.test('одна точка (first === last)', function (assert) {
		assert.deepEqual(jqplotIntegerXAxis(3, 3),
			{min: 2.5, max: 3.5, ticks: [[2.5,''],[3,'3'],[3.5,'']]},
			'вырожденный диапазон');
	});

	QUnit.test('нулевое начало (часы 0..23)', function (assert) {
		var axis = jqplotIntegerXAxis(0, 23);
		assert.strictEqual(axis.min, -0.5, 'min может быть отрицательным');
		assert.strictEqual(axis.ticks.length, 26, '24 деления + 2 краевых');
		assert.deepEqual(axis.ticks[1], [0, '0'], 'нулевая точка подписана');
	});
};
