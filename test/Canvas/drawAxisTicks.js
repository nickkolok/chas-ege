'use strict';
// Тесты: ctx.drawAxisTicks - засечки и оцифровка оси (lib/canvas.js).

module.exports = function (QUnit) {
	QUnit.module('Canvas: drawAxisTicks (lib/canvas.js)');

	// Стаб контекста запоминает засечки и подписи вместе с выравниванием текста.
	function stubCtx(events) {
		return {
			lineWidth: 7, font: '13px serif', textAlign: 'start', textBaseline: 'alphabetic',
			drawLine: function (x1, y1, x2, y2) { events.push(['line', x1, y1, x2, y2]); },
			fillText: function (text, x, y) {
				events.push(['text', text, x, y, this.textAlign, this.textBaseline]);
			},
		};
	}

	QUnit.test('метод есть в бандле', function (assert) {
		assert.ok(typeof CanvasRenderingContext2D.prototype.drawAxisTicks === 'function', 'метод drawAxisTicks определён');
	});

	QUnit.test('вертикальная ось: засечки поперёк оси, числа слева, ноль у начала координат', function (assert) {
		var events = [];
		var ctx = stubCtx(events);
		CanvasRenderingContext2D.prototype.drawAxisTicks.call(ctx, {
			ox: 55, oy: 205, values: [2, 4, 6], scale: 20, zero: true,
		});
		assert.deepEqual(events, [
			['line', 52, 165, 58, 165],
			['text', '2', 49, 165, 'right', 'middle'],
			['line', 52, 125, 58, 125],
			['text', '4', 49, 125, 'right', 'middle'],
			['line', 52, 85, 58, 85],
			['text', '6', 49, 85, 'right', 'middle'],
			['text', '0', 49, 215, 'right', 'middle'],
		], 'засечки +/-3, числа в 6 px слева, ноль на 10 px ниже оси');
	});

	QUnit.test('горизонтальная ось: засечки поперёк оси, числа под осью', function (assert) {
		var events = [];
		var ctx = stubCtx(events);
		CanvasRenderingContext2D.prototype.drawAxisTicks.call(ctx, {
			ox: 42, oy: 240, axis: 'x', values: [10, 20], scale: 6.5,
		});
		assert.deepEqual(events, [
			['line', 107, 237, 107, 243],
			['text', '10', 107, 246, 'center', 'top'],
			['line', 172, 237, 172, 243],
			['text', '20', 172, 246, 'center', 'top'],
		], 'засечки +/-3 по вертикали, числа в 6 px ниже оси');
	});

	QUnit.test('свои размеры засечки и отступов, ноль не подписывается по умолчанию', function (assert) {
		var events = [];
		var ctx = stubCtx(events);
		CanvasRenderingContext2D.prototype.drawAxisTicks.call(ctx, {
			ox: 100, oy: 100, values: [5], scale: 10, tickSize: 7, labelOffset: 12,
		});
		assert.deepEqual(events, [
			['line', 93, 50, 107, 50],
			['text', '5', 88, 50, 'right', 'middle'],
		], 'засечка +/-tickSize, число в labelOffset от оси, без нуля');
	});

	QUnit.test('пустой список значений ничего не рисует и не трогает шрифт и толщину линий', function (assert) {
		var events = [];
		var ctx = stubCtx(events);
		CanvasRenderingContext2D.prototype.drawAxisTicks.call(ctx, {ox: 10, oy: 20, values: [], scale: 3});
		assert.deepEqual(events, [], 'ни засечек, ни подписей');
		assert.strictEqual(ctx.lineWidth, 7, 'lineWidth не изменён');
		assert.strictEqual(ctx.font, '13px serif', 'шрифт не изменён');
	});
};
