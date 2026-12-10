'use strict';
// Тесты: словарь: отец. Слово добавлено для шаблонов про семью
// (zdn/matege2024p/10/99568.js, PR #1304): до этого sklonlxkand клонировал суффиксный шаблон
// и давал «отеца», «дочи» и неверную одушевлённость.

module.exports = function (QUnit) {
    QUnit.module('lx: отец (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('отец').re, 'отца', 'отец → отца (беглая гласная, не «отеца»)');
    });

    QUnit.test('одушевлённость и род', function (assert) {
        assert.equal(sklonlxkand('отец').odu, 1, 'отец: одушевлённое');
        assert.equal(sklonlxkand('отец').rod, 0, 'отец: мужской');
    });

    QUnit.test('особые формы множественного числа', function (assert) {
        assert.equal(sklonlxkand('отец').rm, 'отцов', 'отец → отцов');
    });

    QUnit.test('винительный единственного одушевлённых = родительный', function (assert) {
        assert.equal(sklonlxkand('отец').ve, 'отца', 'вижу отца');
    });
};
