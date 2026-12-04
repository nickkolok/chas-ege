'use strict';
// Тест: прилагательное «синий» в словаре lx (lib/lx.js) — declensionOfAdjectives и формы слова.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): declensionOfAdjectives и sklonlxkand — глобальные.

module.exports = function registerLxSiniyTests(QUnit) {
    QUnit.module('lx: синий (lib/lx.js)');

    QUnit.test('declensionOfAdjectives: счётные формы', function (assert) {
        assert.equal(declensionOfAdjectives(1, 'синий'), '1 синий');
        assert.equal(declensionOfAdjectives(2, 'синий'), '2 синих');
        assert.equal(declensionOfAdjectives(5, 'синий'), '5 синих');
        assert.equal(declensionOfAdjectives(11, 'синий'), '11 синих');
        assert.equal(declensionOfAdjectives(21, 'синий'), '21 синий');
        assert.equal(declensionOfAdjectives(101, 'синий'), '101 синий');
    });

    QUnit.test('Формы слова и признаки', function (assert) {
        var s = sklonlxkand('синий');
        assert.equal(s.rm, 'синих', 'синих, а не «синиев»');
        assert.equal(s.re, 'синего');
        assert.equal(s.te, 'синим');
        assert.equal(s.im, 'синие');
        assert.equal(s.rod, 0, 'мужской род');
    });
};
