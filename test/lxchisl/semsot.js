'use strict';
// Тесты: словарь числительных: «семьсот», винительный падеж.

module.exports = function (QUnit) {
    QUnit.module('lxchisl: семьсот — винительный падеж (lib/lxchisl.js)');

    QUnit.test('«семьсот»: винительный совпадает с именительным, как у других сотен', function (assert) {
        var semsot = sklonlxkand('семьсот');
        assert.equal(semsot.v, 'семьсот', 'винительный: было «семисот» — форма родительного');
        assert.equal(semsot.r, 'семисот', 'родительный не изменился');
        ['пятьсот', 'шестьсот', 'восемьсот', 'девятьсот'].forEach(function (sotni) {
            var forms = sklonlxkand(sotni);
            assert.equal(forms.v, forms.i, sotni + ': винительный = именительный');
        });
    });
};
