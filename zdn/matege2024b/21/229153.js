(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Квартира K в подъезде E: (E-1)*F*q < K <= E*F*q, где F - этажей,
        // q - квартир на этаже. Ответ единственен, если q определяется однозначно.
        let floors = [5, 7, 9, 12].iz();
        let entrance = sl(7, 12, 1);
        let flatsPerFloor = sl(3, 8, 1);
        let flat = (entrance - 1) * floors * flatsPerFloor + sl(1, floors * flatsPerFloor, 1);

        let suitable = [];
        for (let q = 1; q <= 40; q++) {
            if ((entrance - 1) * floors * q < flat && flat <= entrance * floors * q) {
                let floor = Math.ceil((flat - (entrance - 1) * floors * q) / q);
                if (floor <= floors) {
                    suitable.push([q, floor]);
                }
            }
        }
        genAssert(suitable.length == 1, 'Количество квартир на этаже должно определяться однозначно');
        let answer = suitable[0][1];

        let pair = om.maleNames.iz(2);
        let host = pair[0];
        let guest = pair[1];

        let floorsWords = { 5: 'пятиэтажный', 7: 'семиэтажный', 9: 'девятиэтажный', 12: 'двенадцатиэтажный' };

        NAtask.setTask({
            text: host + ' ' + selectVerbGender('пригласил', host) + ' ' + sklonlxkand(guest).ve + ' в гости, сказав, что живёт в ' +
                ordinalNumber(entrance, 'p', 0) + ' подъезде в квартире № $' + flat + '$, а этаж сказать забыл. ' +
                'Подойдя к дому, ' + guest + ' ' + selectVerbGender('обнаружил', guest) + ', что дом ' +
                floorsWords[floors] + '. На каком этаже живёт ' + host + '? ' +
                '(Во всех подъездах число квартир на этаже одинаково, нумерация квартир в доме начинается с единицы.)',
            answers: answer,
        });
    }, 3000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=229153
// ФИПИ E48CEC 688BFE C5BC35 4A7B82 8A8382 8EACC7 EAB5D3
