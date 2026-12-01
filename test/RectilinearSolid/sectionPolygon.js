'use strict';
// Тест: RectilinearSolid.prototype.sectionPolygon из lib/rectilinearSolid.js — сечение детали.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('RectilinearSolid: sectionPolygon (lib/rectilinearSolid.js)');

    QUnit.test('Сечение sectionPolygon', function (assert) {
        var box = new RectilinearSolid([[0, 0, 0, 2, 3, 4]]);
        assert.deepEqual(box.sectionPolygon(1, 0), [[0, 0], [2, 0], [2, 4], [0, 4]], 'передняя грань: прямоугольник против часовой стрелки');
        assert.deepEqual(box.sectionPolygon(1, 3), [[0, 0], [2, 0], [2, 4], [0, 4]], 'задняя грань совпадает с передней');
        assert.deepEqual(box.sectionPolygon(2, 0), [[0, 0], [2, 0], [2, 3], [0, 3]], 'основание: координаты x и y');
        assert.deepEqual(box.sectionPolygon(0, 0), [[0, 0], [3, 0], [3, 4], [0, 4]], 'боковая грань: координаты y и z');
        // Г-образная деталь: коллинеарные куски рёбер склеены
        var l = new RectilinearSolid([[0, 0, 0, 2, 2, 4], [2, 0, 0, 3, 2, 2]]);
        assert.deepEqual(l.sectionPolygon(1, 0), [[0, 0], [3, 0], [3, 2], [2, 2], [2, 4], [0, 4]], 'Г-образный профиль без лишних вершин');
        // «С»-образная деталь 6DF52F: связное сечение — в плоскости yz
        var c = new RectilinearSolid([[0, 0, 0, 3, 4, 2], [0, 2, 2, 3, 4, 5], [0, 0, 5, 3, 4, 6]]);
        assert.deepEqual(c.sectionPolygon(0, 0), [[0, 0], [4, 0], [4, 6], [0, 6], [0, 5], [2, 5], [2, 2], [0, 2]], '«С»-образный профиль');
        assert.throws(function () { box.sectionPolygon(1, 5); }, /sectionPolygon/, 'пустое сечение — исключение');
        assert.throws(function () { c.sectionPolygon(1, 0); }, /sectionPolygon/, 'передняя грань «С»-детали — два контура, исключение');
        var two = new RectilinearSolid([[0, 0, 0, 1, 1, 1], [2, 0, 0, 3, 1, 1]]);
        assert.throws(function () { two.sectionPolygon(1, 0); }, /sectionPolygon/, 'два несвязанных контура — исключение');
    });
};
