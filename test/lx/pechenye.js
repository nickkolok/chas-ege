'use strict';
// Тест: слово «печенье» в словаре lx (lib/lx.js) — родительный множественного «печений», а не «печеньей».
// Раннер уже загрузил бандл (build/lib/chas-lib.js): chislitlx и sklonlxkand — глобальные.

module.exports = function registerLxPechenyeTests(QUnit) {
    QUnit.module('lx: печенье (lib/lx.js)');

    QUnit.test('sklonlxkand: формы «печенье»', function (assert) {
        let w = sklonlxkand('печенье');
        assert.equal(w.re, 'печенья', 'нет печенья');
        assert.equal(w.rm, 'печений', 'много печений (не «печеньей»)');
        assert.equal(w.tm, 'печеньями', 'с печеньями');
        assert.equal(w.rod, 2, 'средний род');
    });

    QUnit.test('chislitlx: «печенье» с числительными', function (assert) {
        assert.equal(chislitlx(1, 'печенье'), '1 печенье', '1 печенье');
        assert.equal(chislitlx(2, 'печенье'), '2 печенья', '2 печенья');
        assert.equal(chislitlx(5, 'печенье'), '5 печений', '5 печений');
        assert.equal(chislitlx(21, 'печенье'), '21 печенье', '21 печенье');
        assert.equal(chislitlx(100, 'печенье'), '100 печений', 'Маша и Медведь съели 100 печений');
    });
};
