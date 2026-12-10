'use strict';
// Тесты: словарь: аспирант. Слово добавлено для шаблонов про семью
// (zdn/matege2024p/10/99568.js, PR #1304): до этого sklonlxkand клонировал суффиксный шаблон
// и давал «отеца», «дочи» и неверную одушевлённость.

module.exports = function (QUnit) {
    QUnit.module('lx: аспирант (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('аспирант').re, 'аспиранта', 'аспирант → аспиранта');
    });

    QUnit.test('одушевлённость и род', function (assert) {
        assert.equal(sklonlxkand('аспирант').odu, 1, 'аспирант: одушевлённое');
    });

    QUnit.test('винительный единственного одушевлённых = родительный', function (assert) {
        assert.equal(sklonlxkand('аспирант').ve, 'аспиранта', 'вижу аспиранта');
    });
};
