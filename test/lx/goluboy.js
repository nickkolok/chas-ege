'use strict';
// Тест: прилагательное «голубой» в словаре lx (lib/lx.js) — declensionOfAdjectives и формы слова.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): declensionOfAdjectives и sklonlxkand — глобальные.

module.exports = function registerLxGoluboyTests(QUnit) {
    QUnit.module('lx: голубой (lib/lx.js)');

    QUnit.test('declensionOfAdjectives: счётные формы', function (assert) {
        assert.equal(declensionOfAdjectives(2, 'голубой'), '2 голубых');
        assert.equal(declensionOfAdjectives(5, 'голубой'), '5 голубых');
        assert.equal(declensionOfAdjectives(21, 'голубой'), '21 голубой');
    });

    QUnit.test('Формы слова', function (assert) {
        var g = sklonlxkand('голубой');
        assert.equal(g.rm, 'голубых', 'голубых, а не «голубоев»');
        assert.equal(g.re, 'голубого');
    });
};
