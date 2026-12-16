'use strict';
// Тесты: autoScale — опции shrink (уменьшение больших фигур) и center (центрирование).

module.exports = function (QUnit) {
    QUnit.module('func: autoScale — shrink (lib/func.js)');

    function newCamera() {
        return { x: 0, y: 0, z: 0, scale: 1, rotationX: 0, rotationY: 0, rotationZ: 0 };
    }

    QUnit.test('без shrink большая фигура отбраковывается, как раньше', function (assert) {
        assert.throws(function () {
            autoScale([{ x: -1000, y: 0 }, { x: 1000, y: 500 }], newCamera());
        }, 'genAssert');
    });

    QUnit.test('с shrink большая фигура рисуется так же, как подобная ей маленькая', function (assert) {
        var bigCamera = newCamera();
        // Фигура уменьшается в 10 раз (shrinkFactor: ±100 уже помещается в ±180) и дальше растёт,
        // будто её координаты заранее поделили на 10
        var big = autoScale([{ x: -1000, y: 0 }, { x: 1000, y: 500 }], bigCamera, [], { shrink: true });
        var small = autoScale([{ x: -100, y: 0 }, { x: 100, y: 50 }], newCamera());
        assert.ok(big.length === small.length && big.every(function (p, i) {
            return Math.abs(p.x - small[i].x) < 1e-9 && Math.abs(p.y - small[i].y) < 1e-9;
        }), 'та же картинка, что у фигуры в 10 раз меньше (с точностью до погрешности умножения)');
        assert.ok(Math.abs(bigCamera.scale - 0.17) < 1e-12, 'camera.scale = 0,17: на 0,18 x = ±180 — вне поля');
    });

    QUnit.test('с shrink фигура, которая и так помещается, не меняется', function (assert) {
        var vertex = [{ x: -10, y: 0 }, { x: 10, y: 5 }];
        var withShrink = newCamera();
        var withoutShrink = newCamera();
        assert.deepEqual(
            autoScale(vertex, withShrink, [], { shrink: true }),
            autoScale(vertex, withoutShrink)
        );
        assert.strictEqual(withShrink.scale, withoutShrink.scale);
    });

    QUnit.module('func: autoScale — center (lib/func.js)');

    QUnit.test('без center начало координат остаётся на месте', function (assert) {
        var result = autoScale([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 5 }], newCamera());
        assert.deepEqual(result[0], { x: 0, y: 0 });
    });

    QUnit.test('с center фигура рисуется так же, как сдвинутая заранее в начало координат', function (assert) {
        var centeredCamera = newCamera();
        var centered = autoScale([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 5 }], centeredCamera, [], { center: true });
        var moved = autoScale([{ x: -5, y: -2.5 }, { x: 5, y: -2.5 }, { x: 5, y: 2.5 }], newCamera());
        assert.deepEqual(centered, moved, 'середина габаритов — в середине поля');
        assert.ok(Math.abs(centeredCamera.scale - 35.9) < 1e-9, 'scale = 35,9: на 36 фигура (±180) уже на границе поля, вне');
    });

    QUnit.test('с center фигура вдали от начала координат не отбраковывается', function (assert) {
        var vertex = [{ x: 1000, y: 1000 }, { x: 1004, y: 1000 }, { x: 1004, y: 1002 }];
        assert.throws(function () {
            autoScale(vertex, newCamera());
        }, 'без center — genAssert');
        var result = autoScale(vertex, newCamera(), [], { center: true, startX: 0, finishX: 400, startY: 0, finishY: 400 });
        var expected = [{ x: 0.2, y: 100.1 }, { x: 399.8, y: 100.1 }, { x: 399.8, y: 299.9 }];
        assert.ok(result.every(function (p, i) {
            return Math.abs(p.x - expected[i].x) < 1e-6 && Math.abs(p.y - expected[i].y) < 1e-6;
        }), 'поле 0..400: фигура в его середине, внутри поля (на шаг меньше, чем 0..400)');
    });
};
