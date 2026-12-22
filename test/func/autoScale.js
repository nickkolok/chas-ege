'use strict';
// Тест: autoScale (lib/func.js) — 2D, 3D и окружности (Circle из @flatten-js/core).
// Раннер уже загрузил бандл (build/lib/chas-lib.js): autoScale и isCircleObj — глобальные.

const Flatten = require('@flatten-js/core');
const {Circle, Point} = Flatten;

module.exports = function registerAutoScaleTests(QUnit) {

	// ============================================================
	// autoScale (lib/func.js)
	// ============================================================
	QUnit.module('func: autoScale (lib/func.js)');

	QUnit.test('2D: масштабирование до выхода за диапазон', function (assert) {
		const vertex = [{x: 1, y: 1}];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
		});
		assert.strictEqual(result.length, 1, 'одна вершина на выходе');
		// mzhd без 3-го аргумента — строгое неравенство: (5,5) уже «вне» диапазона (-5, 5),
		// поэтому результат — последний масштаб, при котором точка внутри, 4
		assert.strictEqual(result[0].x, 4, 'x = 1 * 4 = 4 (на масштабе 5 точка уже на границе — вне)');
		assert.strictEqual(result[0].y, 4, 'y = 1 * 4 = 4');
	});

	QUnit.test('2D: разные x и y — выход по большей координате', function (assert) {
		const vertex = [{x: 2, y: 1}];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
		});
		assert.strictEqual(result[0].x, 4, 'x = 2 * 2 = 4 (на масштабе 3 x = 6 — вне)');
		assert.strictEqual(result[0].y, 2, 'y = 1 * 2 = 2');
	});

	QUnit.test('2D: несколько вершин', function (assert) {
		const vertex = [{x: 1, y: 1}, {x: 2, y: 2}];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
		});
		assert.strictEqual(result[0].x, 2, 'первая вершина x = 1 * 2');
		assert.strictEqual(result[0].y, 2, 'первая вершина y = 1 * 2');
		assert.strictEqual(result[1].x, 4, 'вторая вершина x = 2 * 2 (на масштабе 3 — 6, вне)');
		assert.strictEqual(result[1].y, 4, 'вторая вершина y = 2 * 2');
	});

	QUnit.test('2D: ограничение maxScale', function (assert) {
		const vertex = [{x: 0.001, y: 0.001}];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 3,
		});
		assert.ok(result[0].x < 5, 'x не вышел за диапазон');
		assert.ok(result[0].y < 5, 'y не вышел за диапазон');
		assert.ok(Math.abs(result[0].x - 0.003) < 1e-12, 'x ≈ 0.001 * 3');
		assert.ok(Math.abs(result[0].y - 0.003) < 1e-12, 'y ≈ 0.001 * 3');
	});

	QUnit.test('3D: без поворотов эквивалентно 2D', function (assert) {
		const vertex = [{x: 1, y: 1, z: 0}];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
		});
		assert.strictEqual(result[0].x, 4, 'x = 4 (как в 2D)');
		assert.strictEqual(result[0].y, 4, 'y = 4 (как в 2D)');
		assert.strictEqual(result[0].z, undefined, 'z не возвращается (2D-результат)');
	});

	QUnit.test('3D: ненулевая z влияет на проекцию', function (assert) {
		const vertex = [{x: 0, y: 0, z: 1}];
		const camera = {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0,
			rotationY: Math.PI / 2,
			rotationZ: 0,
		};
		const result = autoScale(vertex, camera, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
		});
		// при rotationY = π/2 координата z переходит в x: на scale = 5 получаем x = -5,
		// что строго вне (-5, 5), — результат на scale = 4
		assert.ok(Math.abs(Math.abs(result[0].x) - 4) < 1e-12, '|x| = 4: последний масштаб внутри диапазона');
		assert.ok(Math.abs(result[0].y) < 1, 'y ≈ 0 (не изменился)');
	});

	QUnit.test('genAssert: бросает ошибку если вершины изначально вне диапазона', function (assert) {
		const vertex = [{x: 200, y: 200}];
		assert.throws(function () {
			autoScale(vertex, {
				x: 0, y: 0, z: 0,
				scale: 1,
				rotationX: 0, rotationY: 0, rotationZ: 0,
			}, [], {
				startX: -180, finishX: 180,
				startY: -160, finishY: 160,
				step: 0.1,
				maxScale: 100,
			});
		}, Error, 'genAssert бросает Error для вершин вне диапазона');
	});

	QUnit.test('2D: отрицательные координаты', function (assert) {
		const vertex = [{x: -1, y: -1}];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
		});
		assert.strictEqual(result[0].x, -4, 'x = -1 * 4 = -4 (на масштабе 5 — граница, вне)');
		assert.strictEqual(result[0].y, -4, 'y = -1 * 4 = -4');
	});

	// ============================================================
	// autoScale + Circle
	// ============================================================
	QUnit.module('func: autoScale + Circle (lib/func.js)');

	QUnit.test('isCircleObj: распознаёт Circle из @flatten-js/core', function (assert) {
		const c = new Circle(new Point(1, 2), 3);
		assert.ok(isCircleObj(c), 'Circle распознаётся');
		assert.notOk(isCircleObj({x: 1, y: 2}), 'обычная точка — не Circle');
		assert.notOk(isCircleObj(null), 'null — не Circle');
	});

	QUnit.test('isCircleObj: распознаёт duck-typed объект', function (assert) {
		const fake = {center: {x: 0, y: 0}, radius: 5};
		assert.ok(isCircleObj(fake), 'duck-typed объект распознаётся');
	});

	QUnit.test('isCircleObj: Circle с методом radius(angle) — как в бандле flatten-shape-geometry', function (assert) {
		const c = new Circle(new Point(1, 2), 3);
		// В бандле на прототип навешан метод radius(angle), числовой радиус остаётся в r
		c.radius = function () { return null; };
		assert.ok(isCircleObj(c), 'окружность распознаётся по числовому r, а не по методу radius');
		assert.notOk(isCircleObj({center: {x: 0, y: 0}, radius: function () { return null; }}),
			'без числового радиуса — не окружность');
	});

	QUnit.test('2D Circle с методом radius(angle): центр и радиус масштабируются числом', function (assert) {
		const c = new Circle(new Point(1, 1), 0.5);
		c.radius = function () { return null; };
		const result = autoScale([c], {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
		});
		assert.strictEqual(result[0].center.x, 3, 'center.x = 1 * 3');
		assert.strictEqual(result[0].center.y, 3, 'center.y = 1 * 3');
		assert.strictEqual(result[0].radius, 1.5, 'radius = 0.5 * 3 — число, а не метод');
	});

	QUnit.test('2D Circle: масштабирование до выхода за диапазон', function (assert) {
		const vertex = [new Circle(new Point(1, 1), 0.5)];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
		});
		// scale=4: center (4,4), r=2 	 bbox (2,2)..(6,6) 	 6 вне (-5,5)
		// На масштабе 4 край круга — 4 + 2 = 6, вне; на 3 — 3 + 1,5 = 4,5, внутри
		assert.strictEqual(result[0].center.x, 3, 'center.x = 1 * 3');
		assert.strictEqual(result[0].center.y, 3, 'center.y = 1 * 3');
		assert.strictEqual(result[0].radius, 1.5, 'radius = 0.5 * 3');
	});

	QUnit.test('2D Circle: центр в начале координат', function (assert) {
		const vertex = [new Circle(new Point(0, 0), 1)];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
		});
		// scale=5: r=5, bbox (-5,-5)..(5,5) 	 -5 не mzhd(-5,5) 	 стоп
		assert.strictEqual(result[0].center.x, 0, 'center.x = 0');
		assert.strictEqual(result[0].center.y, 0, 'center.y = 0');
		assert.strictEqual(result[0].radius, 4, 'radius = 1 * 4 (на 5 край круга — на границе, вне)');
	});

	QUnit.test('2D: Circle + точка вместе', function (assert) {
		const vertex = [
			new Circle(new Point(0, 0), 1),
			{x: 3, y: 3},
		];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
		});
		// Точка (3,3) выходит при scale=2: (6,6) вне
		// Уже на масштабе 2 точка (6, 6) вне поля — фигура остаётся как есть
		assert.strictEqual(result[1].x, 3, 'точка x = 3 * 1 = 3');
		assert.strictEqual(result[1].y, 3, 'точка y = 3 * 1 = 3');
		assert.strictEqual(result[0].radius, 1, 'круг radius = 1 * 1');
	});

	QUnit.test('3D + Circle: бросает ошибку', function (assert) {
		const vertex = [
			{x: 1, y: 1, z: 1},
			new Circle(new Point(0, 0), 1),
		];
		assert.throws(function () {
			autoScale(vertex, {
				x: 0, y: 0, z: 0,
				scale: 1,
				rotationX: 0, rotationY: 0, rotationZ: 0,
			}, [], {
				startX: -5, finishX: 5,
				startY: -5, finishY: 5,
				step: 1,
				maxScale: 100,
			});
		}, /Circle.*3D/, 'ошибка упоминает Circle и 3D');
	});

	QUnit.test('genAssert: Circle изначально вне диапазона', function (assert) {
		const vertex = [new Circle(new Point(0, 0), 200)];
		assert.throws(function () {
			autoScale(vertex, {
				x: 0, y: 0, z: 0,
				scale: 1,
				rotationX: 0, rotationY: 0, rotationZ: 0,
			}, [], {
				startX: -180, finishX: 180,
				startY: -160, finishY: 160,
				step: 0.1,
				maxScale: 100,
			});
		}, Error, 'Circle радиусом 200 не влезает в диапазон');
	});

	QUnit.test('2D Circle с center: середина описанного квадрата — в середину поля', function (assert) {
		const vertex = [new Circle(new Point(10, 0), 1)];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
			center: true,
		});
		// Без center круг с центром (10, 0) в поле не помещается вовсе; со сдвигом центр — в (0, 0).
		// scale=5: r=5, квадрат (-5,-5)..(5,5) — -5 не mzhd(-5,5) — стоп
		assert.strictEqual(result[0].center.x, 0, 'center.x = 0: сдвинут в середину поля');
		assert.strictEqual(result[0].center.y, 0, 'center.y = 0');
		assert.strictEqual(result[0].radius, 4, 'radius = 1 * 4');
	});

	QUnit.test('2D: Circle + точка с center — габариты считаются по краям круга', function (assert) {
		const vertex = [
			new Circle(new Point(0, 0), 1),
			{x: 3, y: 0},
		];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
			center: true,
		});
		// По x фигура — от левого края круга (−s) до точки (3s): середина s, сдвиг −s.
		// scale=3: от −6 до 6 — вне (-5,5) — стоп; круг: центр (−3, 0), r=3; точка (6, 0)
		// На масштабе 3 габариты −3…9, после сдвига −6…6 — вне; на 2: −2…6 → −4…4
		assert.strictEqual(result[0].center.x, -2, 'center.x = 0 * 2 − 2');
		assert.strictEqual(result[0].center.y, 0, 'center.y = 0: по y середина круга и так в нуле');
		assert.strictEqual(result[0].radius, 2, 'radius = 1 * 2');
		assert.strictEqual(result[1].x, 4, 'точка x = 3 * 2 − 2');
		assert.strictEqual(result[1].y, 0, 'точка y = 0');
	});

	QUnit.test('2D Circle с shrink: большой круг уменьшается, а не отбраковывается', function (assert) {
		const vertex = [new Circle(new Point(0, 0), 1000)];
		const result = autoScale(vertex, {
			x: 0, y: 0, z: 0,
			scale: 1,
			rotationX: 0, rotationY: 0, rotationZ: 0,
		}, [], {
			startX: -5, finishX: 5,
			startY: -5, finishY: 5,
			step: 1,
			maxScale: 100,
			shrink: true,
		});
		// shrinkFactor = 1000: r = 1000 · scale / 1000; scale=5: r=5 — -5 не mzhd(-5,5) — стоп
		assert.strictEqual(result[0].center.x, 0, 'center.x = 0');
		assert.strictEqual(result[0].center.y, 0, 'center.y = 0');
		assert.strictEqual(result[0].radius, 4, 'radius = 1000 * 4 / 1000');
	});

};
