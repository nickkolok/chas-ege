'use strict';
// Перенесено из test/node-unit-tests.js (QUnit.module('RectilinearSolid')), проверки без изменений.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): RectilinearSolid — глобальный.

module.exports = function registerRectilinearSolidIsPointHiddenTests(QUnit) {
    QUnit.module('RectilinearSolid: isPointHidden (lib/rectilinearSolid.js)');

    QUnit.test('Видимость точек', function (assert) {
        var box = new RectilinearSolid([[0, 0, 0, 2, 2, 2]]);
        var toViewer = [0.4, -1, 0.4];
        assert.notOk(box.isPointHidden([1, 0, 1], toViewer), 'точка передней грани видна');
        assert.notOk(box.isPointHidden([2, 0, 2], toViewer), 'передняя верхняя правая вершина видна');
        assert.ok(box.isPointHidden([0, 2, 0], toViewer), 'задняя нижняя левая вершина не видна');
        assert.ok(box.isPointHidden([1, 2, 0], toViewer), 'точка заднего нижнего ребра не видна');
    });
};
