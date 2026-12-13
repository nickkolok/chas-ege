'use strict';
// Тест: outsideTopLevelFunction (dev/review-lib.js) — лежит ли правка ханка вне тела функции
// из его заголовка. По нему dev/review-batch.js решает, брать ли функцию в «Потребители».
// Бандл не нужен: review-lib.js — обычный модуль Node.

const L = require('../../dev/review-lib.js');

module.exports = function (QUnit) {
	QUnit.module('review-lib: outsideTopLevelFunction (dev/review-lib.js)');

	// Строки нумеруются с 1, как в ханке диффа
	const file = [
		'function before() {',        // 1
		'	return 1;',                // 2
		'}',                          // 3
		'',                           // 4
		'function autoScale(vertex, camera = {', // 5
		'	scale: 1,',                // 6
		'}, vertex2D = [], {',         // 7
		'	step = 0.1,',              // 8
		'} = {}) {',                   // 9
		'	const k = 1;',             // 10
		'	return k;',                // 11
		'}',                          // 12
		'',                           // 13
		'function verticesInGivenRange(vertex, {', // 14
		'	startX, finishX',          // 15
		'}) {',                        // 16
		'	return true;',             // 17
		'};',                         // 18
		'',                           // 19
		'function added() {}',        // 20
	];

	QUnit.test('Многострочная сигнатура: строка, которая лишь начинается с «}», — не конец функции', function (assert) {
		assert.false(L.outsideTopLevelFunction(file, 'autoScale', { start: 10, count: 2 }),
			'правка строк 10–11 — в теле autoScale');
		assert.false(L.outsideTopLevelFunction(file, 'autoScale', { start: 8, count: 1 }),
			'правка параметров по умолчанию (строка 8) — тоже в функции');
		assert.false(L.outsideTopLevelFunction(file, 'verticesInGivenRange', { start: 17, count: 1 }),
			'тело verticesInGivenRange после «}) {»');
		assert.false(L.outsideTopLevelFunction(file, 'autoScale', { start: 11, count: 0 }),
			'удаление после строки 11 — внутри');
	});

	QUnit.test('Правка после конца функции — снаружи', function (assert) {
		assert.true(L.outsideTopLevelFunction(file, 'autoScale', { start: 13, count: 1 }),
			'пустая строка 13 после «}» на строке 12');
		assert.true(L.outsideTopLevelFunction(file, 'verticesInGivenRange', { start: 20, count: 1 }),
			'новая функция после «};» на строке 18');
		assert.true(L.outsideTopLevelFunction(file, 'before', { start: 5, count: 8 }),
			'целая следующая функция — вне before');
	});

	QUnit.test('Функции нет или имени нет — false (заголовок остаётся подсказкой)', function (assert) {
		assert.false(L.outsideTopLevelFunction(file, 'nested', { start: 20, count: 1 }), 'нет такой функции');
		assert.false(L.outsideTopLevelFunction(file, undefined, { start: 20, count: 1 }), 'нет имени');
		assert.false(L.outsideTopLevelFunction(['function open() {', '	x();'], 'open', { start: 2, count: 1 }),
			'нет закрывающей строки');
	});
};
