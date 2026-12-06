'use strict';
// Перенесено из test/node-unit-tests.js (QUnit.module('RectilinearSolid')), проверки без изменений.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): RectilinearSolid — глобальный.

module.exports = function registerRectilinearSolidEdgesTests(QUnit) {
    QUnit.module('RectilinearSolid: edges (lib/rectilinearSolid.js)');

    QUnit.test('Рёбра параллелепипеда и детали', function (assert) {
        assert.equal(new RectilinearSolid([[0, 0, 0, 2, 3, 4]]).edges().length, 12, '12 рёбер');
        var halves = new RectilinearSolid([[0, 0, 0, 1, 3, 4], [1, 0, 0, 2, 3, 4]]);
        assert.equal(halves.edges().length, 12, 'шов по общей грани — не ребро');
        // 02985D: Г-образный профиль
        var l = new RectilinearSolid([[0, 0, 0, 2, 2, 4], [2, 0, 0, 3, 2, 2]]);
        assert.equal(l.edges().length, 18, 'Г-образная деталь: 18 рёбер');
    });
};
