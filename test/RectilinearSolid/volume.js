'use strict';
// Перенесено из test/node-unit-tests.js (QUnit.module('RectilinearSolid')), проверки без изменений.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): RectilinearSolid — глобальный.

module.exports = function registerRectilinearSolidVolumeTests(QUnit) {
    QUnit.module('RectilinearSolid: volume (lib/rectilinearSolid.js)');

    QUnit.test('Параллелепипед, касающиеся и перекрывающиеся параллелепипеды', function (assert) {
        assert.equal(new RectilinearSolid([[0, 0, 0, 2, 3, 4]]).volume(), 24, 'V = 2·3·4');
        var halves = new RectilinearSolid([[0, 0, 0, 1, 3, 4], [1, 0, 0, 2, 3, 4]]);
        assert.equal(halves.volume(), 24, 'две половины дают тот же объём');
        var overlap = new RectilinearSolid([[0, 0, 0, 2, 3, 4], [1, 1, 1, 2, 2, 2]]);
        assert.equal(overlap.volume(), 24, 'вложенный параллелепипед не меняет объём');
    });

    QUnit.test('Детали из открытого банка ФИПИ', function (assert) {
        // 02985D: Г-образный профиль, объём 20
        var l = new RectilinearSolid([[0, 0, 0, 2, 2, 4], [2, 0, 0, 3, 2, 2]]);
        assert.equal(l.volume(), 20, 'Г-образная деталь: V = 20');
        // 510136 (Решу ЕГЭ): параллелепипед 2×2×3 с вырезом 1×1 по всей высоте, объём 9
        var notch = new RectilinearSolid([[0, 0, 0, 1, 2, 3], [1, 1, 0, 2, 2, 3]]);
        assert.equal(notch.volume(), 9, 'деталь с вырезом: V = 9');
    });
};
