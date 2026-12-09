'use strict';

/**
 * numeralize-ru должен попадать в бандл chas-uijs.js сам: lib/load-chas-lib.js
 * берёт его через choosePath из node_modules. Файл, которого нет, grunt concat
 * пропускает молча (так было с seedrandom, см. test/Bundle/seedrandom.js), и тогда
 * cardinalNumber в браузере падал бы с «numeralize is not defined».
 *
 * Здесь бандл загружен как в браузере (обычный скрипт в окне jsdom), а не через
 * require, как в остальных node-тестах: numeralize должна стать глобальной
 * и cardinalNumber — взять её, а не require, которого в браузере нет.
 */

const { createWindowWithBundle } = require('../helpers/bundleWindow.js');

module.exports = function registerNumeralizeTests(QUnit) {
    QUnit.module('numeralize-ru в бандле');

    QUnit.test('numeralize — глобальная функция бандла, cardinalNumber работает без require', function (assert) {
        const window = createWindowWithBundle();

        assert.strictEqual(typeof window.numeralize, 'function',
            'numeralize должна присутствовать в chas-uijs.js (lib/load-chas-lib.js)');
        assert.strictEqual(typeof window.require, 'undefined', 'в окне, как в браузере, require нет');
        assert.strictEqual(window.cardinalNumber(4, 'r'), 'четырёх', 'каждому из четырёх детей');
        assert.strictEqual(window.cardinalNumber(1200, 't'), 'тысячей двумястами');
    });
};
