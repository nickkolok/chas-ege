'use strict';
// Тесты: словарь: мать — рядом со словами для шаблонов про семью (test/lx/otets.js и др.).

module.exports = function (QUnit) {
    QUnit.module('lx: мать (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('мать').re, 'матери', 'мать → матери');
    });
};
