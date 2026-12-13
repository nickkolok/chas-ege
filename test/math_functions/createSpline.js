'use strict';
// Тесты: createSpline.
// Функции берутся из исходника lib/math_functions.js (test/helpers/mathFunctions.js).
// Имя модуля начинается с «Math Functions»: из него и имени теста складывается зерно Math.random.

const seedrandom = require('seedrandom');
const { seedRandomPerTest, loadMathFunctions } = require('../helpers/mathFunctions.js');

module.exports = function (QUnit) {
    seedRandomPerTest(QUnit);
    QUnit.module('Math Functions: createSpline');

    const { findRoots } = loadMathFunctions(['findRoots']);

    const { isCloseToInteger } = loadMathFunctions(['isCloseToInteger']);

    const { findExtremumsOfFunction, findAllExtremumsOfFunctionSort, extremumsX } = loadMathFunctions(['findExtremumsOfFunction', 'findAllExtremumsOfFunctionSort', 'extremumsX']);

    // createSpline опирается на genAssert и другие функции сборки, поэтому
    // проверяется версия из build/lib/chas-lib.js, а не исходник. Класс Spline
    // в браузере приходит из отдельного файла; здесь он подключается из npm.
    if (typeof global.Spline === 'undefined') {
        global.Spline = require('cubic-spline-browserified');
    }

    // Генератор случайный и отбраковывает неподходящие функции исключением,
    // как это делает retryWhileError в шаблонах
    function generateSpline(options, attempts) {
        for (let i = 0; i < attempts; i++) {
            try {
                return { result: global.createSpline(Object.assign({}, options)), attempts: i + 1 };
            } catch (e) {
                // следующая попытка
            }
        }
        return { result: null, attempts: attempts };
    }

    // Все требования, которые createSpline обещает выполнить
    function splineProblems(result, options) {
        const { minX, maxX, minY, maxY } = options;
        const problems = [];
        const drawn = result.painFunc;
        const difference = options.minimumDifferenceBetweenExtremes === undefined ? 1 : options.minimumDifferenceBetweenExtremes;

        for (let x = minX; x <= maxX; x += 0.01) {
            if (!Number.isFinite(drawn(x)) || !Number.isFinite(result.func(x))) {
                problems.push('не число в точке ' + x);
                break;
            }
        }
        for (const end of [minX, maxX]) {
            if (!(drawn(end) > minY && drawn(end) < maxY)) {
                problems.push('на конце ' + end + ' график вне сетки');
            }
            if (!(Math.abs(drawn(end)) > 0.5)) {
                problems.push('на конце ' + end + ' график слишком близко к нулю');
            }
        }

        const extremums = findAllExtremumsOfFunctionSort(drawn, minX, maxX);
        const extremesRange = options.numberOfExtremes || { min: 0, max: 1000 };
        if (extremums.length < extremesRange.min || extremums.length > extremesRange.max) {
            problems.push('число экстремумов ' + extremums.length);
        }
        extremums.forEach((point, i) => {
            if (!(point[0] - minX > 1 && maxX - point[0] > 1)) {
                problems.push('экстремум ' + point[0] + ' слишком близко к концу');
            }
            if (!(point[1] > minY && point[1] < maxY)) {
                problems.push('экстремум ' + point[0] + ' вне сетки по y');
            }
            if (!(Math.abs(point[1]) > 0.5)) {
                problems.push('экстремум ' + point[0] + ' слишком близко к оси Ox');
            }
            if (i > 0 && !(Math.abs(point[1] - extremums[i - 1][1]) > difference)) {
                problems.push('соседние экстремумы близки по y около ' + point[0]);
            }
            const extremumsSetting = options.extremumsIsInteger;
            if (extremumsSetting && extremumsSetting.int === 'yes' && !isCloseToInteger(point[0], extremumsSetting.tolerance)) {
                problems.push('экстремум ' + point[0] + ' не целый');
            }
            if (extremumsSetting && extremumsSetting.int === 'no' && isCloseToInteger(point[0], extremumsSetting.tolerance)) {
                problems.push('экстремум ' + point[0] + ' целый');
            }
        });

        const roots = findRoots(drawn, minX, maxX);
        const rootsRange = options.numberOfRoots || { min: 0, max: 1000 };
        if (roots.length < rootsRange.min || roots.length > rootsRange.max) {
            problems.push('число корней ' + roots.length);
        }
        roots.forEach(root => {
            const rootsSetting = options.rootsIsInteger;
            if (rootsSetting && rootsSetting.int === 'yes' && !isCloseToInteger(root, rootsSetting.tolerance)) {
                problems.push('корень ' + root + ' не целый');
            }
            if (rootsSetting && rootsSetting.int === 'no' && isCloseToInteger(root, rootsSetting.tolerance)) {
                problems.push('корень ' + root + ' целый');
            }
        });

        return problems;
    }

    const splineConfigs = {
        'функция, stepForX = 4, целые экстремумы': {
            type: 'function', minX: -8, maxX: 8, minY: -9, maxY: 8, stepForX: 4, stepForY: 0.3,
            minimumDifferenceBetweenExtremes: 2, numberOfExtremes: { min: 3, max: 10 },
            extremumsIsInteger: { int: 'yes', tolerance: 0.15 },
        },
        'функция, stepForX = 3, нецелые экстремумы, не меньше двух корней': {
            type: 'function', minX: -8, maxX: 8, minY: -9, maxY: 8, stepForX: 3, stepForY: 0.3,
            minimumDifferenceBetweenExtremes: 2, numberOfExtremes: { min: 2, max: 10 }, numberOfRoots: { min: 2, max: 10 },
            extremumsIsInteger: { int: 'no', tolerance: 0.2 },
        },
        'функция, stepForX = 4, нецелые корни': {
            type: 'function', minX: -8, maxX: 8, minY: -9, maxY: 8, stepForX: 4, stepForY: 0.3,
            numberOfRoots: { min: 1, max: 10 }, rootsIsInteger: { int: 'no', tolerance: 0.2 },
        },
        'функция, stepForX = 4, целые корни': {
            type: 'function', minX: -8, maxX: 8, minY: -9, maxY: 8, stepForX: 4, stepForY: 0.3,
            numberOfRoots: { min: 1, max: 10 }, rootsIsInteger: { int: 'yes', tolerance: 0.2 },
        },
        'производная, stepForX = 4, от двух корней': {
            type: 'derivative', minX: -8, maxX: 8, minY: -9, maxY: 8, stepForX: 4, stepForY: 0.1,
            minimumDifferenceBetweenExtremes: 1, numberOfRoots: { min: 2, max: 10 },
        },
        'функция, stepForX = 6, границы не кратны шагу узлов': {
            type: 'function', minX: -10, maxX: 9, minY: -9, maxY: 8, stepForX: 6, stepForY: 0.3,
        },
        'функция, stepForX = 3, только обязательные параметры': {
            type: 'function', minX: -6, maxX: 6, minY: -5, maxY: 5, stepForX: 3,
        },
        'функция, stepForX = 1': {
            type: 'function', minX: -6, maxX: 6, minY: -5, maxY: 5, stepForX: 1,
        },
        'функция, stepForX по умолчанию': {
            type: 'function', minX: -6, maxX: 6, minY: -5, maxY: 5,
        },
        'производная, stepForX по умолчанию': {
            type: 'derivative', minX: -7, maxX: 8, minY: -9, maxY: 8,
        },
        'функция, stepForX = 2': {
            type: 'function', minX: -6, maxX: 6, minY: -5, maxY: 5, stepForX: 2,
        },
        'функция, stepForX = 3, нецелые границы': {
            type: 'function', minX: -6.5, maxX: 5.5, minY: -5, maxY: 5, stepForX: 3,
        },
    };

    Object.keys(splineConfigs).forEach(function (name) {
        QUnit.test('createSpline: ' + name, function (assert) {
            const options = splineConfigs[name];
            let generated = 0;
            let problems = [];
            for (let i = 0; i < 5; i++) {
                const { result } = generateSpline(options, 5000);
                if (!result) {
                    break;
                }
                generated++;
                problems = problems.concat(splineProblems(result, options));
            }
            assert.equal(generated, 5, 'пять функций сгенерированы, каждая не более чем за 5000 попыток');
            assert.deepEqual(problems, [], 'все требования выполнены');
        });
    });

    QUnit.test('createSpline: stepForX по умолчанию равен 3', function (assert) {
        // Узлы сплайна стоят через stepForX / 2: при шаге 3 экстремумы не бывают ближе 1,5 друг к другу
        const options = { type: 'function', minX: -6, maxX: 6, minY: -5, maxY: 5 };
        const explicit = Object.assign({ stepForX: 3 }, options);
        const count = settings => {
            const counts = [];
            for (let i = 0; i < 20; i++) {
                const { result } = generateSpline(settings, 5000);
                counts.push(result ? extremumsX(result.painFunc, settings.minX, settings.maxX).length : -1);
            }
            return counts;
        };
        const byDefault = count(options);
        assert.ok(byDefault.every(n => n >= 0), 'функции генерируются');
        assert.ok(Math.max.apply(null, byDefault) <= 6, 'экстремумов не больше шести, как при stepForX = 3 (при шаге 1 их было бы 7–11)');
        assert.ok(Math.max.apply(null, count(explicit)) <= 6, 'то же при явном stepForX = 3');
    });

    QUnit.test('createSpline: при одном и том же зерне получается один и тот же график', function (assert) {
        const options = splineConfigs['функция, stepForX = 3, только обязательные параметры'];
        const sample = function () {
            Math.random = seedrandom('одно и то же зерно');
            const { result, attempts } = generateSpline(options, 5000);
            return [attempts].concat([-5, -2.5, 0, 1.7, 4].map(x => result.func(x)));
        };
        const first = sample();
        assert.deepEqual(sample(), first, 'число попыток и значения функции совпали');
        Math.random = seedrandom('другое зерно');
        const other = generateSpline(options, 5000).result;
        assert.notDeepEqual([first[0]].concat([-5, -2.5, 0, 1.7, 4].map(x => other.func(x))), first, 'при другом зерне график другой');
    });

    QUnit.test('createSpline: на несимметричной сетке знак первого приращения перевыбирается вместе с узлами', function (assert) {
        // Сетка по y от -2 до 7. Если знак, с которого начинается чередование, выбрать один раз
        // до перевыбора узлов, графики, начинающиеся с максимума, отбраковываются чаще:
        // на этих настройках их доля падает с 0,32 до 0,23.
        const options = { type: 'function', minX: -8, maxX: 8, minY: -2, maxY: 7, stepForX: 4, stepForY: 0.3 };
        let total = 0;
        let startsWithMaximum = 0;
        while (total < 1500) {
            const { result } = generateSpline(options, 5000);
            const extremums = findExtremumsOfFunction(result.painFunc, options.minX, options.maxX, 0.01);
            const firstMinimum = extremums.minP.length ? extremums.minP[0][0] : Infinity;
            const firstMaximum = extremums.maxP.length ? extremums.maxP[0][0] : Infinity;
            if (firstMinimum === Infinity && firstMaximum === Infinity) {
                continue;
            }
            total++;
            startsWithMaximum += (firstMaximum < firstMinimum) ? 1 : 0;
        }
        const share = startsWithMaximum / total;
        assert.ok(share > 0.28 && share < 0.36, 'доля графиков, начинающихся с максимума: ' + share.toFixed(3) + ' (ожидается около 0,32)');
    });

    QUnit.test('createSpline: связь func и painFunc', function (assert) {
        let options = splineConfigs['функция, stepForX = 3, только обязательные параметры'];
        let { result } = generateSpline(options, 5000);
        assert.ok(result, 'функция сгенерирована');
        let same = true;
        for (let x = options.minX; x <= options.maxX; x += 0.37) {
            same = same && result.func(x) === result.painFunc(x);
        }
        assert.ok(same, "type: 'function' — рисуется сама функция");

        options = splineConfigs['производная, stepForX = 4, от двух корней'];
        ({ result } = generateSpline(options, 5000));
        assert.ok(result, 'производная сгенерирована');
        // Экстремумы func лежат в корнях нарисованного графика, и наоборот
        const roots = findRoots(result.painFunc, options.minX, options.maxX);
        const extremums = extremumsX(result.func, options.minX, options.maxX);
        assert.equal(extremums.length, roots.length, "type: 'derivative' — экстремумов func столько же, сколько корней графика");
        assert.ok(extremums.every((x, i) => Math.abs(x - roots[i]) < 1e-3), 'и они совпадают с корнями');
        let signs = true;
        for (let x = options.minX + 0.5; x < options.maxX; x += 0.37) {
            const growth = result.func(x + 0.01) - result.func(x - 0.01);
            signs = signs && (Math.abs(result.painFunc(x)) < 0.05 || Math.sign(growth) === Math.sign(result.painFunc(x)));
        }
        assert.ok(signs, 'знак графика совпадает с направлением изменения func');
    });

    QUnit.test('createSpline: множитель графика производной (derivativeScale)', function (assert) {
        const options = { type: 'derivative', minX: -8, maxX: 8, minY: -9, maxY: 8, stepForX: 4, stepForY: 0.1 };
        const slope = (func, x) => (func(x + 1e-4) - func(x - 1e-4)) / 2e-4;
        const points = [-6.3, -3.1, -0.4, 2.2, 5.7];
        const worstError = (result, scale) => Math.max.apply(null,
            points.map(x => Math.abs(result.painFunc(x) - scale * slope(result.func, x))));

        Math.random = seedrandom('множитель');
        const byDefault = generateSpline(options, 20000).result;
        assert.ok(byDefault, 'график с множителем по умолчанию сгенерирован');
        assert.ok(worstError(byDefault, 2) < 1e-3, 'по умолчанию нарисована удвоенная производная func');

        Math.random = seedrandom('множитель');
        const explicitTwo = generateSpline(Object.assign({ derivativeScale: 2 }, options), 20000).result;
        assert.deepEqual(points.map(x => explicitTwo.painFunc(x)), points.map(x => byDefault.painFunc(x)),
            'явный множитель 2 даёт в точности тот же график, что и умолчание');

        Math.random = seedrandom('множитель');
        const exact = generateSpline(Object.assign({ derivativeScale: 1 }, options), 20000).result;
        assert.ok(exact, 'график с множителем 1 сгенерирован');
        assert.ok(worstError(exact, 1) < 1e-3, 'при множителе 1 нарисована производная func в точности');

        Math.random = seedrandom('множитель');
        const functionGraph = generateSpline(Object.assign({}, options, { type: 'function', stepForY: 0.3, derivativeScale: 5 }), 20000).result;
        assert.ok(points.every(x => functionGraph.painFunc(x) === functionGraph.func(x)), 'на график функции множитель не влияет');
    });

    QUnit.test('createSpline: недопустимый derivativeScale даёт понятную ошибку', function (assert) {
        const options = { type: 'derivative', minX: -8, maxX: 8, minY: -9, maxY: 8, stepForX: 4, stepForY: 0.1 };
        for (const value of [0, -1, NaN, Infinity, '2', null]) {
            assert.throws(() => global.createSpline(Object.assign({}, options, { derivativeScale: value })),
                /derivativeScale должен быть положительным числом/, 'derivativeScale = ' + String(value));
        }
        assert.throws(() => global.createSpline(Object.assign({}, options, { type: 'function', derivativeScale: 0 })),
            /derivativeScale/, 'проверяется и для графика функции');
        assert.ok(generateSpline(Object.assign({}, options, { derivativeScale: 0.5 }), 20000).result, 'дробный положительный множитель допустим');
    });

    QUnit.test('createSpline: недопустимые требования отбраковываются', function (assert) {
        const impossible = Object.assign({}, splineConfigs['функция, stepForX = 3, только обязательные параметры'],
            { numberOfExtremes: { min: 50, max: 60 } });
        assert.strictEqual(generateSpline(impossible, 200).result, null, 'пятидесяти экстремумов на отрезке длины 12 не бывает');
    });

    QUnit.test('createSpline: monotoneFunction', function (assert) {
        const options = { type: 'function', minX: -6, maxX: 6, minY: -5, maxY: 5, stepForX: 3, monotoneFunction: true };
        let increasing = 0;
        let decreasing = 0;
        let problems = [];
        for (let i = 0; i < 30; i++) {
            const { result } = generateSpline(options, 2000);
            if (!result) {
                problems.push('функция не сгенерирована');
                break;
            }
            problems = problems.concat(splineProblems(result, options));
            let rises = true;
            let falls = true;
            for (let x = options.minX; x < options.maxX; x += 0.05) {
                rises = rises && result.func(x + 0.05) > result.func(x);
                falls = falls && result.func(x + 0.05) < result.func(x);
            }
            increasing += rises ? 1 : 0;
            decreasing += falls ? 1 : 0;
            if (!rises && !falls) {
                problems.push('функция не монотонна');
            }
            if (extremumsX(result.func, options.minX, options.maxX).length !== 0) {
                problems.push('у функции есть экстремум');
            }
        }
        assert.deepEqual(problems, [], 'все 30 функций монотонны и удовлетворяют требованиям');
        assert.ok(increasing > 0 && decreasing > 0, 'встречаются и возрастающие, и убывающие (' + increasing + ' и ' + decreasing + ')');
    });

    QUnit.test('createSpline: функция без экстремумов не отбраковывается', function (assert) {
        // Раньше при пустом списке экстремумов проверка расстояния до концов сравнивала с NaN
        const options = { type: 'function', minX: -6, maxX: 6, minY: -5, maxY: 5, stepForX: 3,
            monotoneFunction: true, numberOfExtremes: { min: 0, max: 0 } };
        assert.ok(generateSpline(options, 2000).result, 'функция с нулём экстремумов сгенерирована');
    });

    QUnit.test('createSpline: монотонная функция с графиком производной', function (assert) {
        const options = { type: 'derivative', minX: -8, maxX: 8, minY: -9, maxY: 8, stepForX: 4, stepForY: 0.3, monotoneFunction: true };
        const { result } = generateSpline(options, 20000);
        assert.ok(result, 'функция сгенерирована');
        assert.equal(extremumsX(result.func, options.minX, options.maxX).length, 0, 'у самой функции экстремумов нет');
        assert.equal(findRoots(result.painFunc, options.minX, options.maxX).length, 0, 'график производной не пересекает ось');
    });
};
