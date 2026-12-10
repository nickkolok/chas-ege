'use strict';
// Тесты: словарь: дедушка. Слово добавлено для шаблонов про семью
// (zdn/matege2024p/10/99568.js, PR #1304): до этого sklonlxkand клонировал суффиксный шаблон
// и давал «отеца», «дочи» и неверную одушевлённость.

module.exports = function (QUnit) {
    QUnit.module('lx: дедушка (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('дедушка').re, 'дедушки', 'дедушка → дедушки');
    });

    QUnit.test('одушевлённость и род', function (assert) {
        assert.equal(sklonlxkand('дедушка').odu, 1, 'дедушка: одушевлённое');
        assert.equal(sklonlxkand('дедушка').rod, 0, 'дедушка: мужской');
    });

    QUnit.test('особые формы множественного числа', function (assert) {
        assert.equal(sklonlxkand('дедушка').rm, 'дедушек', 'дедушка → дедушек');
    });
};
