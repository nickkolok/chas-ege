'use strict';
// Тест: slSplavRastvor — сплав или раствор со склонениями.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('func: slSplavRastvor (lib/func.js)');

    QUnit.test('slSplavRastvor: предмет и примесь со склонениями, единицы массы', function (assert) {
        // lib/osnmas.js не входит в chas-lib-бандл; загружаем его в глобальную
        // область видимости, чтобы появился настоящий om (var om = {})
        if (typeof global.om === 'undefined') {
            var fs = require('fs');
            var path = require('path');
            var vm = require('vm');
            var src = fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'osnmas.js'), 'utf8');
            vm.runInThisContext(src, { filename: 'lib/osnmas.js' });
        }
        var seen = {};
        for (var i = 0; i < 200; i++) {
            var v = slSplavRastvor();
            assert.ok(v.bulk && typeof v.bulk.re === 'string', 'bulk — объект Word');
            assert.ok(v.mixin && typeof v.mixin.re === 'string', 'mixin — объект Word');
            assert.ok(typeof v.juncture === 'string' && v.juncture.length > 0, 'juncture — непустая строка');
            assert.ok(om.edizm.massa.indexOf(v.massUnits) !== -1, 'massUnits — строка из om.edizm.massa');
            if (v.bulk.ie === 'раствор') {
                assert.ok(om.substance.indexOf(v.mixin.ie) !== -1, 'примесь раствора — из om.substance');
            } else {
                assert.equal(v.bulk.ie, 'сплав', 'предмет — сплав или раствор');
            }
            seen[v.bulk.ie] = true;
        }
        assert.ok(seen['сплав'] && seen['раствор'], 'встречаются оба предмета');
    });
};
