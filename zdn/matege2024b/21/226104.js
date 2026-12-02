(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        let key = '226104';
        let preference = ['findEntrances', 'findFloors', 'findFlatsPerFloor'];
        let rand = getSelectedPreferenceFromList(key, preference);
        // У ФИПИ две формулировки: «на всех этажах» и «на каждом этаже в любом подъезде» (C76854, EEB635).
        let wording = ['allFloors', 'anyEntrance'];
        let randWording = getSelectedPreferenceFromList(key, wording);

        // f * q * p = N, где f - этажей, q - квартир на этаже, p - подъездов,
        // причём f > q > p > 1. Тогда N - произведение трёх различных простых
        // чисел, и p - наименьший из них.
        // Простые и предел числа квартир — как в банке ФИПИ: 110 = 2·5·11, 186 = 2·3·31, 455 = 5·7·13.
        let [p, q, f] = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31].iz(3).sort((x, y) => x - y);
        genAssert(f > q && q > p, 'Должно быть: этажей больше, чем квартир на этаже, а квартир на этаже больше, чем подъездов');

        let totalFlats = f * q * p;
        genAssert(totalFlats <= 500, 'Квартир в доме должно быть не больше 500');
        let questionVariants = ['подъездов', 'этажей', 'квартир на этаже'];

        NAtask.setTask({
            text: 'Во всех подъездах дома одинаковое число этажей, а ' +
                ['на всех этажах', 'на каждом этаже в любом подъезде'][randWording] + ' одинаковое число квартир. ' +
                'При этом число этажей в доме больше числа квартир на этаже, ' +
                'число квартир на этаже больше числа подъездов, а число подъездов больше одного. ' +
                'Сколько ' + questionVariants[rand] + ' в доме, если всего в нём ' + chislitlx(totalFlats, 'квартира') + '?',
            answers: [p, f, q][rand],
            preference: [preference, wording],
        });
    }, 1000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226104
// ФИПИ, подъезды (preference findEntrances, allFloors): 95F091 066B85
// ФИПИ, этажи (preference findFloors, allFloors): 56784E 57A800 56D012 918794 8B6B93 7DC8ED 83DCE6 F84E31 6564BC
// ФИПИ, этажи (preference findFloors, anyEntrance): C76854 EEB635
