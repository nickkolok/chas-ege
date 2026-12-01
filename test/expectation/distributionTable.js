'use strict';
// Тест: distributionTable — таблица распределения.
// Раннер уже загрузил бандл (build/lib/chas-lib.js).

module.exports = function (QUnit) {
    QUnit.module('expectation: distributionTable (lib/expectation.js)');

    QUnit.test('distributionTable: таблица распределения', function (assert) {
        var t = distributionTable([1, 2], [10, 20], 'Номинал', 'Количество');
        assert.ok(t.indexOf('<table') !== -1, 'обёрнуто в table');
        assert.ok(t.indexOf('<th>Номинал</th>') !== -1, 'заголовок значений в th');
        assert.ok(t.indexOf('<th>1</th>') !== -1, 'значение в th');
        assert.ok(t.indexOf('<td>Количество</td>') !== -1, 'заголовок количеств в td');
        assert.ok(t.indexOf('<td>20</td>') !== -1, 'количество в td');
    });
};
