'use strict';
// Тест: rectilinearSolidLayout из lib/rectilinearSolid.js — раскладка детали на холсте.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): функция глобальная.

module.exports = function (QUnit) {
	QUnit.module('RectilinearSolid: rectilinearSolidLayout (lib/rectilinearSolid.js)');

	QUnit.test('Раскладка rectilinearSolidLayout', function (assert) {
		var solid = new RectilinearSolid([[0, 0, 0, 4, 3, 2]]);
		var layout = rectilinearSolidLayout(solid, {width: 300, height: 300});
		var pr = layout.projection;
		var defaultPr = rectilinearSolidProjection();
		assert.ok(Math.abs(pr.kx - defaultPr.kx) < 1e-12 && Math.abs(pr.kz - defaultPr.kz) < 1e-12,
			'проекция по умолчанию совпадает с rectilinearSolidProjection()');

		// Габарит проекции и масштаб: вписан в width − 2·padding, не больше maxScale
		var corners = [];
		solid.boxes.forEach(function (b) {
			[0, 3].forEach(function (i) {
				[1, 4].forEach(function (j) {
					[2, 5].forEach(function (k) {
						corners.push(pr.project([b[i], b[j], b[k]]));
					});
				});
			});
		});
		var xs = corners.map(function (c) { return c[0]; });
		var ys = corners.map(function (c) { return c[1]; });
		var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
		var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
		var scale = Math.min(240 / (maxX - minX), 240 / (maxY - minY), 40);
		assert.ok(Math.abs(layout.scale - scale) < 1e-9, 'масштаб: (300 − 2·30) / габарит, не больше 40');
		assert.ok(Math.abs(layout.center.x - 150) < 1e-9 && Math.abs(layout.center.y - 150) < 1e-9,
			'центр рисунка — центр холста');

		var mid2d = [(minX + maxX) / 2, (minY + maxY) / 2];
		var cm = layout.toCanvas2D(mid2d);
		assert.ok(Math.abs(cm.x - layout.center.x) < 1e-9 && Math.abs(cm.y - layout.center.y) < 1e-9,
			'toCanvas2D центра габарита совпадает с center');

		var p = [4, 3, 2];
		var tc = layout.toCanvas(p), tc2 = layout.toCanvas2D(pr.project(p));
		assert.ok(Math.abs(tc.x - tc2.x) < 1e-9 && Math.abs(tc.y - tc2.y) < 1e-9,
			'toCanvas = toCanvas2D ∘ project');

		// Подпись с direction — как labelPositionAwayFrom от середины ребра на 14
		var label = {from: [0, 0, 0], to: [4, 0, 0], direction: [0, -1]};
		var pos = layout.labelPosition(label);
		var a = layout.toCanvas2D(pr.project(label.from));
		var b = layout.toCanvas2D(pr.project(label.to));
		var mid = coordinatesMiddleOfSegment(a.x, a.y, b.x, b.y);
		var expect = labelPositionAwayFrom({x: mid[0], y: mid[1]}, {x: mid[0], y: mid[1] + 1}, 14);
		assert.ok(Math.abs(pos.x - expect.x) < 1e-9 && Math.abs(pos.y - expect.y) < 1e-9,
			'labelPosition с direction: наружу от середины ребра на 14');

		// Маленькая деталь упирается в maxScale
		var small = rectilinearSolidLayout(new RectilinearSolid([[0, 0, 0, 1, 1, 1]]), {width: 300, height: 300});
		assert.ok(small.scale <= 40 + 1e-9, 'масштаб не больше maxScale');

		// Свой padding
		var padded = rectilinearSolidLayout(solid, {width: 300, height: 300, padding: 50});
		var scalePadded = Math.min(200 / (maxX - minX), 200 / (maxY - minY), 40);
		assert.ok(Math.abs(padded.scale - scalePadded) < 1e-9, 'свой padding уменьшает поле');
	});
};
