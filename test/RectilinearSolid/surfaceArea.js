'use strict';
// Перенесено из test/node-unit-tests.js (QUnit.module('RectilinearSolid')), проверки без изменений.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): RectilinearSolid — глобальный.

module.exports = function registerRectilinearSolidSurfaceAreaTests(QUnit) {
    QUnit.module('RectilinearSolid: surfaceArea (lib/rectilinearSolid.js)');

    QUnit.test('Параллелепипед и две его половины', function (assert) {
        assert.equal(new RectilinearSolid([[0, 0, 0, 2, 3, 4]]).surfaceArea(), 52, 'S = 2(6 + 8 + 12)');
        var halves = new RectilinearSolid([[0, 0, 0, 1, 3, 4], [1, 0, 0, 2, 3, 4]]);
        assert.equal(halves.surfaceArea(), 52, 'общая грань не входит в поверхность');
    });

    QUnit.test('Детали из открытого банка ФИПИ', function (assert) {
        // 510136 (Решу ЕГЭ): параллелепипед 2×2×3 с вырезом 1×1 по всей высоте
        var notch = new RectilinearSolid([[0, 0, 0, 1, 2, 3], [1, 1, 0, 2, 2, 3]]);
        assert.equal(notch.surfaceArea(), 2 * (4 + 6 + 6) - 2, 'деталь с вырезом: S = 30');
        // 6DF52F: «С»-образная деталь 3×4×6 с выемкой глубиной 2 и высотой 3, площадь 108
        var c = new RectilinearSolid([[0, 0, 0, 3, 4, 2], [0, 2, 2, 3, 4, 5], [0, 0, 5, 3, 4, 6]]);
        assert.equal(c.surfaceArea(), 108, '«С»-образная деталь: S = 108');
    });
};
