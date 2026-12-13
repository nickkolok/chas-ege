'use strict';
// Тесты: словарь: внучка. Слово добавлено для шаблонов про семью
// (zdn/matege2024p/10/99568.js, PR #1304): до этого sklonlxkand клонировал суффиксный шаблон
// и давал «отеца», «дочи» и неверную одушевлённость.

module.exports = function (QUnit) {
    QUnit.module('lx: внучка (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('внучка').re, 'внучки', 'внучка → внучки');
    });

    QUnit.test('одушевлённость и род', function (assert) {
        assert.equal(sklonlxkand('внучка').odu, 1, 'внучка: одушевлённое');
        assert.equal(sklonlxkand('внучка').rod, 1, 'внучка: женский');
    });

    QUnit.test('особые формы множественного числа', function (assert) {
        assert.equal(sklonlxkand('внучка').rm, 'внучек', 'внучка → внучек');
    });
};
