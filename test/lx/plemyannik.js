'use strict';
// Тесты: словарь: племянник. Слово добавлено для шаблонов про семью
// (zdn/matege2024p/10/99568.js, PR #1304): до этого sklonlxkand клонировал суффиксный шаблон
// и давал «отеца», «дочи» и неверную одушевлённость.

module.exports = function (QUnit) {
    QUnit.module('lx: племянник (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('племянник').re, 'племянника', 'племянник → племянника');
    });

    QUnit.test('одушевлённость и род', function (assert) {
        assert.equal(sklonlxkand('племянник').odu, 1, 'племянник: одушевлённое');
    });
};
