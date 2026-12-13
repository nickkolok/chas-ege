'use strict';
// Тест: enclosingMethod (dev/review-lib.js) — метод объекта, внутри которого правка ханка.
// Заголовок ханка у правки метода — строка объекта («chas2.task = {»), функции в нём нет;
// по enclosingMethod dev/review-batch.js берёт метод в «Потребители».
// Бандл не нужен: review-lib.js — обычный модуль Node.

const L = require('../../dev/review-lib.js');

module.exports = function (QUnit) {
	QUnit.module('review-lib: enclosingMethod (dev/review-lib.js)');

	// Строки нумеруются с 1, как в ханке диффа
	const file = [
		'chas2.task = {',                       // 1
		'	setTask: function (o) {',            // 2
		'		let a = 1;',                      // 3
		'		let paint = {',                   // 4
		'			draw: function (ctx) {',      // 5
		'				ctx.fill();',             // 6
		'			},',                          // 7
		'		};',                              // 8
		'		return a;',                       // 9
		'	},',                                 // 10
		'',                                      // 11
		'	setDilationTask(o) {',              // 12
		'		if (o) {',                        // 13
		'			o.x = 1;',                    // 14
		'		}',                               // 15
		'	},',                                 // 16
		'};',                                    // 17
	];

	QUnit.test('Правка внутри метода — имя метода', function (assert) {
		assert.strictEqual(L.enclosingMethod(file, { start: 3, count: 1 }), 'setTask', '«name: function»');
		assert.strictEqual(L.enclosingMethod(file, { start: 14, count: 1 }), 'setDilationTask', '«name(…) {», if внутри — не метод');
		assert.strictEqual(L.enclosingMethod(file, { start: 9, count: 0 }), 'setTask', 'удаление после строки 9');
	});

	QUnit.test('Вложенный объект с методом: правка после него — внешний метод', function (assert) {
		assert.strictEqual(L.enclosingMethod(file, { start: 6, count: 1 }), 'draw', 'внутри вложенного метода — он');
		assert.strictEqual(L.enclosingMethod(file, { start: 9, count: 1 }), 'setTask', 'после вложенного объекта — внешний');
	});

	QUnit.test('Правка вне методов — null', function (assert) {
		assert.strictEqual(L.enclosingMethod(file, { start: 11, count: 1 }), null, 'пустая строка между методами');
		assert.strictEqual(L.enclosingMethod(file, { start: 1, count: 1 }), null, 'строка самого объекта');
		assert.strictEqual(L.enclosingMethod(['function f() {', '	return 1;', '}'], { start: 2, count: 1 }), null,
			'функция верхнего уровня — не метод (её берёт заголовок ханка)');
	});
};
