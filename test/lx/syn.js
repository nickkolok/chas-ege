'use strict';
// Тесты: словарь: сын. Слово добавлено для шаблонов про семью
// (zdn/matege2024p/10/99568.js, PR #1304): до этого sklonlxkand клонировал суффиксный шаблон
// и давал «отеца», «дочи» и неверную одушевлённость.

module.exports = function (QUnit) {
    QUnit.module('lx: сын (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('сын').re, 'сына', 'сын → сына');
    });

    QUnit.test('одушевлённость и род', function (assert) {
        assert.equal(sklonlxkand('сын').odu, 1, 'сын: одушевлённое');
    });

    QUnit.test('особые формы множественного числа', function (assert) {
        assert.equal(sklonlxkand('сын').im, 'сыновья', 'сын → сыновья');
        assert.equal(sklonlxkand('сын').rm, 'сыновей', 'сын → сыновей');
    });

    QUnit.test('винительный единственного одушевлённых = родительный', function (assert) {
        assert.equal(sklonlxkand('сын').ve, 'сына', 'вижу сына');
    });
};
