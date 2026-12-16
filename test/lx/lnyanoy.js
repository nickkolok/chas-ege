'use strict';
// Тест: прилагательное «льняной» в словаре lx (lib/lx.js) — declensionOfAdjectives и формы слова.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): declensionOfAdjectives и sklonlxkand — глобальные.

module.exports = function registerLxLnyanoyTests(QUnit) {
    QUnit.module('lx: льняной (lib/lx.js)');

    QUnit.test('declensionOfAdjectives: счётные формы', function (assert) {
        assert.equal(declensionOfAdjectives(2, 'льняной'), '2 льняных');
        assert.equal(declensionOfAdjectives(5, 'льняной'), '5 льняных');
        assert.equal(declensionOfAdjectives(21, 'льняной'), '21 льняной');
    });

    QUnit.test('Формы слова', function (assert) {
        var l = sklonlxkand('льняной');
        assert.equal(l.rm, 'льняных', 'льняных, а не «льняноев»');
        assert.equal(l.re, 'льняного');
    });
};
