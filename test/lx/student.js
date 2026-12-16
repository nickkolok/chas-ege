'use strict';
// Тесты: словарь: студент — рядом со словами для шаблонов про семью (test/lx/otets.js и др.).

module.exports = function (QUnit) {
    QUnit.module('lx: студент (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('студент').re, 'студента', 'студент → студента');
    });
};
