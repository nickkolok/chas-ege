(function () {
    'use strict';

    // Все конфигурации четырёх точек по кругу (порядок + выбор дуги для
    // каждого расстояния), дающие ровно заданные четыре расстояния.
    function allConfigurations(distances) {
        let pairs = [['А', 'Б'], ['А', 'В'], ['В', 'Г'], ['Г', 'А']];
        let found = [];
        let permutations = [['Б', 'В', 'Г'], ['Б', 'Г', 'В'], ['В', 'Б', 'Г'], ['В', 'Г', 'Б'], ['Г', 'Б', 'В'], ['Г', 'В', 'Б']];
        for (let permutation of permutations) {
            let order = ['А'].concat(permutation);
            let index = {};
            order.forEach((name, i) => {
                index[name] = i;
            });
            for (let mask = 0; mask < 16; mask++) {
                // 4 неизвестные дуги и 4 линейных уравнения: решаем перебором
                // по «длинной» или «короткой» дуге каждого расстояния.
                let arcs = solveArcs(pairs, distances, index, mask);
                if (!arcs) {
                    continue;
                }
                let total = arcs.sum();
                let ok = true;
                let answers = {};
                for (let i = 0; i < 4; i++) {
                    let from = index[pairs[i][0]];
                    let to = index[pairs[i][1]];
                    if (from > to) {
                        let tmp = from;
                        from = to;
                        to = tmp;
                    }
                    let sum = 0;
                    for (let t = from; t < to; t++) {
                        sum += arcs[t];
                    }
                    if (Math.min(sum, total - sum) != distances[i]) {
                        ok = false;
                        break;
                    }
                }
                if (!ok) {
                    continue;
                }
                for (let a = 0; a < 4; a++) {
                    for (let b = a + 1; b < 4; b++) {
                        let sum = 0;
                        for (let t = a; t < b; t++) {
                            sum += arcs[t];
                        }
                        answers[order[a] + order[b]] = Math.min(sum, total - sum);
                        answers[order[b] + order[a]] = Math.min(sum, total - sum);
                    }
                }
                found.push(answers);
            }
        }
        return found;
    }

    // Решение системы из четырёх уравнений на дуги при заданном выборе дуг.
    function solveArcs(pairs, distances, index, mask) {
        let matrix = [];
        for (let i = 0; i < 4; i++) {
            let from = index[pairs[i][0]];
            let to = index[pairs[i][1]];
            if (from > to) {
                let tmp = from;
                from = to;
                to = tmp;
            }
            let row = [0, 0, 0, 0];
            if (to - from == 0) {
                row[3] = 1;
            } else {
                for (let t = from; t < to; t++) {
                    row[t] += 1;
                }
            }
            if (mask >> i & 1) {
                // расстояние мериется по «длинной» дуге: total - direct
                for (let t = 0; t < 4; t++) {
                    row[t] = 1 - row[t];
                }
            }
            row.push(distances[i]);
            matrix.push(row);
        }
        for (let col = 0; col < 4; col++) {
            let pivot = -1;
            for (let r = col; r < 4; r++) {
                if (matrix[r][col] != 0) {
                    pivot = r;
                    break;
                }
            }
            if (pivot == -1) {
                return null;
            }
            let tmp = matrix[col];
            matrix[col] = matrix[pivot];
            matrix[pivot] = tmp;
            let div = matrix[col][col];
            for (let c = col; c <= 4; c++) {
                matrix[col][c] /= div;
            }
            for (let r = 0; r < 4; r++) {
                if (r == col || matrix[r][col] == 0) {
                    continue;
                }
                let factor = matrix[r][col];
                for (let c = col; c <= 4; c++) {
                    matrix[r][c] -= factor * matrix[col][c];
                }
            }
        }
        let arcs = matrix.map(row => row[4]);
        if (arcs.some(x => x <= 0)) {
            return null;
        }
        return arcs;
    }

    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Расставляем колонки по кругу в порядке А - В - Б - Г (как у прототипа ФИПИ:
        // тогда данные расстояния задают положение точек однозначно).
        // Дуги между соседними точками: АВ, ВБ, БГ, ГА.
        let arcAV = sl(20, 60, 2);
        let arcVB = sl(5, 30, 2);
        let arcBG = sl(5, 30, 2);
        let arcGA = sl(20, 60, 2);
        let arcs = [arcAV, arcVB, arcBG, arcGA];
        let total = arcs.sum();

        // позиции: А = 0, В = arcAV, Б = arcAV + arcVB, Г = arcAV + arcVB + arcBG
        let positionA = 0;
        let positionV = arcAV;
        let positionB = arcAV + arcVB;
        let positionG = arcAV + arcVB + arcBG;

        function distance(p, q) {
            let direct = Math.abs(p - q);
            return Math.min(direct, total - direct);
        }

        let ab = distance(positionA, positionB);
        let av = distance(positionA, positionV);
        let vg = distance(positionV, positionG);
        let ga = distance(positionG, positionA);
        let bv = distance(positionB, positionV);

        genAssert([ab, av, vg, ga].every(x => x > 0), 'Все расстояния должны быть положительными');
        genAssert(new Set([ab, av, vg, ga]).size == 4, 'Данные расстояния должны быть попарно различны');

        // задача должна иметь единственный ответ: перебираем все конфигурации
        let configurations = allConfigurations([ab, av, vg, ga]);
        let candidates = new Set();
        configurations.forEach(answers => {
            if (answers['БВ'] !== undefined) {
                candidates.add(answers['БВ']);
            }
        });
        genAssert(candidates.size == 1 && candidates.has(bv), 'Расстояние между Б и В должно определяться однозначно');

        NAtask.setTask({
            text: 'На кольцевой дороге расположено четыре бензоколонки: А, Б, В и Г. ' +
                'Расстояние между А и Б — ' + chislitlx(ab, 'километр', 'i') + ', между А и В — ' +
                chislitlx(av, 'километр', 'i') + ', между В и Г — ' + chislitlx(vg, 'километр', 'i') + ', между Г и А — ' +
                chislitlx(ga, 'километр', 'i') + ' (все расстояния измеряются вдоль кольцевой дороги по кратчайшей дуге). ' +
                'Найдите расстояние (в километрах) между Б и В.',
            answers: bv,
        });
    }, 20000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226675
// ФИПИ 003576 01B9A2 0384F6 0A4EBE 11B914 3B425F 84F878 9A0DB6 B1185D C382FD C81957 CBE75C D4FE62
