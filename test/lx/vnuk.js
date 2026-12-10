'use strict';
// Тесты: словарь: внук. Слово добавлено для шаблонов про семью
// (zdn/matege2024p/10/99568.js, PR #1304): до этого sklonlxkand клонировал суффиксный шаблон
// и давал «отеца», «дочи» и неверную одушевлённость.

module.exports = function (QUnit) {
    QUnit.module('lx: внук (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('внук').re, 'внука', 'внук → внука');
    });

    QUnit.test('одушевлённость и род', function (assert) {
        assert.equal(sklonlxkand('внук').odu, 1, 'внук: одушевлённое');
    });

    QUnit.test('винительный единственного одушевлённых = родительный', function (assert) {
        assert.equal(sklonlxkand('внук').ve, 'внука', 'вижу внука');
    });
};
