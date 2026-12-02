'use strict';
// Тест: класс Triangle из flatten-shape-geometry, который раннер пробрасывает в global.

module.exports = function (QUnit) {
    QUnit.module('Triangle: конструктор (flatten-shape-geometry)');

    QUnit.test('Triangle', function(assert) {
        assert.ok(typeof Triangle !== 'undefined', "Triangle определён в глобальной области");

        if (typeof Triangle !== 'undefined') {
            // Используем правильный синтаксис, который принимает объект конфигурации
            let a = 3, b = 4, c = 5;
            let t = new Triangle({
                lengths: {
                    lengthAB: a,
                    lengthBC: b,
                    lengthCA: c,
                },
                supplementary: {
                    calculateBisectors: true,
                }
            });

            assert.ok(t, "Экземпляр Triangle успешно создан через объект конфигурации");
            assert.ok(typeof t === 'object', "Созданный экземпляр является объектом");

            // Дополнительная проверка: убедимся, что свойства инициализировались
            assert.ok(t.lengths, "У треугольника есть свойство lengths");
        }
    });
};
