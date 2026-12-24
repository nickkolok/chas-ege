'use strict';
// Тест: RegularPrism.faces — грани правильной призмы.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).
// lib/figure.js не отдаёт классы в global: он загружается в отдельный контекст vm (geometry ниже).

module.exports = function (QUnit) {
    QUnit.module('figure: RegularPrism.faces (lib/figure.js)');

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
        vm.runInContext('this.Cube = Cube; this.RegularPyramid = RegularPyramid; this.RegularPrism = RegularPrism;', context);
        return context;
    })();

    // Камера, как в шаблонах matege2024b: взгляд сверху-спереди под небольшим углом
    var camera = {
        x: 0, y: 0, z: 0, scale: 50,
        rotationX: -Math.PI / 2 + Math.PI / 11, rotationY: 0, rotationZ: Math.PI / 10,
    };

    var project = function (vertices, cam) {
        return vertices.map(function (v) {
            return geometry.project3DTo2D(v, cam || camera);
        });
    };

    QUnit.test('RegularPrism.faces: грани согласованы с connectionMatrix и verticesOfFigure', function (assert) {
        var prism3 = new geometry.RegularPrism({ height: 4, baseSide: 4, numberSide: 3 });
        assert.deepEqual(prism3.faces,
            [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]],
            'треугольная призма: два основания и три боковые грани');

        [3, 4, 6].forEach(function (n) {
            var prism = new geometry.RegularPrism({ height: 4, baseSide: 4, numberSide: n });
            var faces = prism.faces;
            assert.equal(faces.length, n + 2, n + '-угольная призма: n + 2 граней');
            assert.equal(faces[0].length, n, 'нижнее основание из n вершин');
            assert.equal(faces[1].length, n, 'верхнее основание из n вершин');
            prism.connectionMatrix.forEach(function (row, i) {
                row.forEach(function (value, j) {
                    if (!value) { return; }
                    var edge = [i + 1, j];
                    var incident = faces.filter(function (face) {
                        return edge.every(function (v) { return face.includes(v); });
                    });
                    assert.equal(incident.length, 2, 'ребро ' + (i + 1) + '-' + j + ' лежит в двух гранях');
                });
            });
        });

        var prism6 = new geometry.RegularPrism({ height: 4, baseSide: 4, numberSide: 6 });
        var v6 = prism6.verticesOfFigure;
        var vis = geometry.facesVisibility(v6, project(v6), prism6.faces);
        assert.ok(vis[1], 'верхнее основание видно');
        assert.notOk(vis[0], 'нижнее основание не видно');
        var dashed = geometry.dashHiddenEdges(prism6.connectionMatrix, prism6.faces, vis, [5, 4]);
        var dashedCount = 0;
        dashed.forEach(function (row) {
            row.forEach(function (value) { if (Array.isArray(value)) { dashedCount++; } });
        });
        assert.ok(dashedCount > 0, 'невидимые рёбра рисуются пунктиром');
        assert.deepEqual(prism6.connectionMatrix[0], [1], 'исходная матрица не изменилась');
    });
};
