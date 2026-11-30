'use strict';
// Тест: слово «метла» в словаре lx (lib/lx.js) — счётные формы через chislitlx и падежи через sklonlxkand.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function registerLxMetlaTests(QUnit) {
    QUnit.module('lx: метла (lib/lx.js)');

    QUnit.test('метла: счётная форма метёл, а не «метл»', function (assert) {
        assert.equal(chislitlx(1, 'метла'), '1 метла');
        assert.equal(chislitlx(2, 'метла'), '2 метлы');
        assert.equal(chislitlx(5, 'метла'), '5 метёл');
        assert.equal(chislitlx(11, 'метла'), '11 метёл');
        assert.equal(chislitlx(21, 'метла'), '21 метла');
        assert.equal(chislitlx(34, 'метла'), '34 метлы');
        assert.equal(chislitlx(1.5, 'метла'), '1,5 метлы');
    });

    QUnit.test('метла: формы слова и признаки', function (assert) {
        var m = sklonlxkand('метла');
        assert.equal(m.re, 'метлы');
        assert.equal(m.ve, 'метлу');
        assert.equal(m.te, 'метлой');
        assert.equal(m.rm, 'метёл');
        assert.equal(m.vm, 'метлы');
        assert.equal(m.rod, 1, 'женский род');
        assert.equal(m.skl, 1, 'первое склонение');
        assert.equal(m.odu, 0, 'неодушевлённое');
    });
};
