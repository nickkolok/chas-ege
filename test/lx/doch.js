'use strict';
// Тесты: словарь: дочь. Слово добавлено для шаблонов про семью
// (zdn/matege2024p/10/99568.js, PR #1304): до этого sklonlxkand клонировал суффиксный шаблон
// и давал «отеца», «дочи» и неверную одушевлённость.

module.exports = function (QUnit) {
    QUnit.module('lx: дочь (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('дочь').re, 'дочери', 'дочь → дочери (не «дочи»)');
    });

    QUnit.test('одушевлённость и род', function (assert) {
        assert.equal(sklonlxkand('дочь').odu, 1, 'дочь: одушевлённое');
        assert.equal(sklonlxkand('дочь').rod, 1, 'дочь: женский');
    });

    QUnit.test('особые формы множественного числа', function (assert) {
        assert.equal(sklonlxkand('дочь').im, 'дочери', 'дочь → дочери');
        assert.equal(sklonlxkand('дочь').rm, 'дочерей', 'дочь → дочерей');
    });

    QUnit.test('винительный единственного одушевлённых = родительный', function (assert) {
        assert.equal(sklonlxkand('дочь').ve, 'дочь', 'вижу дочь (неодуш. форма не применяется)');
    });
};
