'use strict';
// Тест: centroidOfPoints — центр тяжести набора точек.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).
// lib/figure.js не отдаёт классы в global: он загружается в отдельный контекст vm (geometry ниже).

module.exports = function (QUnit) {
    QUnit.module('figure: centroidOfPoints (lib/figure.js)');

    // lib/figure.js и lib/project3DTo2D.js в chas-lib.js не отдают свои
    // функции и классы в global, поэтому загружаем их в отдельный контекст
    var geometry = (function () {
        var vm = require('vm');
        var fs = require('fs');
        var path = require('path');
        var context = vm.createContext({ Math: Math });
        ['figure.js', 'project3DTo2D.js'].forEach(function (file) {
            vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'lib', file), 'utf8'), context);
        });
        vm.runInContext('this.Cube = Cube; this.Parallelepiped = Parallelepiped; this.RegularPyramid = RegularPyramid; this.RegularPrism = RegularPrism;', context);
        return context;
    })();

    QUnit.test('centroidOfPoints: среднее координат плоских точек', function (assert) {
        var centroid = geometry.centroidOfPoints([{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 0, y: 9 }]);
        assert.deepEqual(centroid, { x: 2, y: 3 }, 'центроид треугольника');
        assert.ok(!('z' in centroid), 'у плоских точек нет z');
        assert.deepEqual(geometry.centroidOfPoints([{ x: 5, y: -7 }]), { x: 5, y: -7 }, 'одна точка');
    });

    QUnit.test('centroidOfPoints: среднее координат пространственных точек', function (assert) {
        var centroid = geometry.centroidOfPoints([
            { x: 0, y: 0, z: 0 }, { x: 4, y: 0, z: 0 }, { x: 0, y: 4, z: 0 }, { x: 0, y: 0, z: 4 },
        ]);
        assert.deepEqual(centroid, { x: 1, y: 1, z: 1 }, 'центроид тетраэдра');
    });

    QUnit.test('centroidOfPoints: пустой массив - ошибка', function (assert) {
        assert.throws(function () { geometry.centroidOfPoints([]); }, /empty point array/, 'пустой массив точек');
    });
};
