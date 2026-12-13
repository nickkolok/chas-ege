'use strict';
// Тест: склеенный бандл build/lib/chas-uijs.js строгий целиком ('use strict' баннером, Gruntfile.js).
// Бандл грузится в отдельное окно jsdom (test/helpers/bundleWindow.js), а не берётся у раннера:
// строгость зависит от того, что стоит в начале склеенного файла.

const { createWindowWithBundle } = require('../helpers/bundleWindow.js');

module.exports = function registerBundleUseStrictTests(QUnit) {
    QUnit.module('Bundle: use strict (Gruntfile.js, concat)');

    QUnit.test('бандл строгий: use strict действует на весь склеенный файл', function (assert) {
        // seedrandom.min.js идёт первым в chas-lib.js и не содержит 'use strict';
        // без баннера concat весь бандл нестриктовый: директивы 'use strict'
        // из середины склеенного файла не действуют. Функция, определённая
        // в том же скрипте, наследует строгость бандла: в строгом коде
        // this без получателя — undefined, а не window.
        const window = createWindowWithBundle(
            '\n;window.__bundleStrict = (function () { return this === undefined; }).call(undefined);\n'
        );
        assert.strictEqual(window.__bundleStrict, true,
            'код, дописанный в конец бандла, выполняется в строгом режиме');
    });

    QUnit.test('this в Number.prototype — примитив: (0).texsqrtfrac(4) === "0"', function (assert) {
        // В нестриктовом бандле this у (0).texsqrtfrac(4) — объект Number:
        // проверка this === 0 не срабатывает, ранний возврат '0' пропускается,
        // и наружу уходит \frac{0}{…} вместо '0'.
        const window = createWindowWithBundle();
        assert.strictEqual(window.eval('(0).texsqrtfrac(4)'), '0',
            '(0).texsqrtfrac(4) возвращает "0": this — примитив 0, а не Number-объект');
    });

    QUnit.test('this в прототипах — примитив: min, max и multiply возвращают не объекты', function (assert) {
        // Number.prototype.min/max кладут this в массив и возвращают его элемент,
        // String.prototype.multiply возвращает this при n = 1: в нестриктовом бандле
        // это объекты Number и String, и (5).min(7) === 5 ложно.
        // texsqrtfrac этого уже не ловит: с 9879f54c0 он и на объекте нуля даёт '0'.
        const window = createWindowWithBundle();
        assert.strictEqual(window.eval('(5).min(7)'), 5, '(5).min(7) === 5');
        assert.strictEqual(window.eval('typeof (3).max(1)'), 'number', 'typeof (3).max(1) — number');
        assert.strictEqual(window.eval('typeof "ab".multiply(1)'), 'string', 'typeof "ab".multiply(1) — string');
    });
};
