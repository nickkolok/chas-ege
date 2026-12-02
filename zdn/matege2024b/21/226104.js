(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        let key = '226104';
        let preference = ['findEntrances', 'findFloors', 'findFlatsPerFloor'];
        let rand = getSelectedPreferenceFromList(key, preference);

        // f * q * p = N, где f - этажей, q - квартир на этаже, p - подъездов,
        // причём f > q > p > 1. Тогда N - произведение трёх различных простых
        // чисел, и p - наименьший из них.
        let primes = [2, 3, 5, 7, 11, 13, 17];
        let p = primes[sl(1, 4, 1)];
        let q = primes[slKrome([primes.indexOf(p)], 3, 5, 1)];
        let f = primes[slKrome([primes.indexOf(p), primes.indexOf(q)], 4, 6, 1)];
        genAssert(f > q && q > p, 'Должно быть: этажей больше, чем квартир на этаже, а квартир на этаже больше, чем подъездов');

        let totalFlats = f * q * p;
        let questionVariants = ['подъездов', 'этажей', 'квартир на этаже'];

        NAtask.setTask({
            text: 'Во всех подъездах дома одинаковое число этажей, а на всех этажах одинаковое число квартир. ' +
                'При этом число этажей в доме больше числа квартир на этаже, ' +
                'число квартир на этаже больше числа подъездов, а число подъездов больше одного. ' +
                'Сколько ' + questionVariants[rand] + ' в доме, если всего в нём ' + chislitlx(totalFlats, 'квартира') + '?',
            answers: [p, f, q][rand],
            preference: [preference],
        });
    }, 1000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226104
