'use strict';
// Тест: texUnion — TeX-запись объединения.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('intervals: texUnion (lib/intervals.js)');

    QUnit.test('texUnion: объединение через \\cup, без разрыва формулы', function (assert) {
        assert.equal(texUnion('(0;5)', '(6;+\\infty)'), '(0;5)\\cup(6;+\\infty)', 'два промежутка');
        var s = texUnion(texHalfline(-3, false, true), texHalfline(4, true, true));
        assert.equal(s, '(-\\infty;-3]\\cup[4;+\\infty)', 'объединение лучей');
        assert.ok(s.indexOf('$') === -1, 'части без $ — формула не рвётся');
    });
};
