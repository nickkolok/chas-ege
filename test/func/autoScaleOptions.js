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
        var big = autoScale([{ x: -1000, y: 0 }, { x: 1000, y: 500 }], bigCamera, [], { shrink: true });
        var small = autoScale([{ x: -10, y: 0 }, { x: 10, y: 5 }], newCamera());
        assert.deepEqual(big, small, 'та же картинка, что у фигуры в 100 раз меньше');
        assert.ok(Math.abs(bigCamera.scale - 0.18) < 1e-12, 'camera.scale = 0,18');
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
        assert.strictEqual(centeredCamera.scale, 36, 'фигура занимает всё поле по ширине');
    });

    QUnit.test('с center фигура вдали от начала координат не отбраковывается', function (assert) {
        var vertex = [{ x: 1000, y: 1000 }, { x: 1004, y: 1000 }, { x: 1004, y: 1002 }];
        assert.throws(function () {
            autoScale(vertex, newCamera());
        }, 'без center — genAssert');
        assert.deepEqual(
            autoScale(vertex, newCamera(), [], { center: true, startX: 0, finishX: 400, startY: 0, finishY: 400 }),
            [{ x: 0, y: 100 }, { x: 400, y: 100 }, { x: 400, y: 300 }],
            'поле 0..400: фигура в его середине'
        );
    });
};
