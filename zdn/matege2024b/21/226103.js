(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // (a + k)(b + k) - ab = k(a + b) + k^2, поэтому прирост произведения
        // линейно зависит от прибавки: D2 = D1 * k2 / k1 + k2^2 - k1 * k2.
        let firstIncrease = sl(2, 6, 1);
        let secondIncrease = slKrome([firstIncrease], 2, 8, 1);
        let sumMultipliers = sluchch(8, 40, 1);

        let firstDifference = firstIncrease * sumMultipliers + firstIncrease * firstIncrease;
        let secondDifference = secondIncrease * sumMultipliers + secondIncrease * secondIncrease;

        NAtask.setTask({
            text: 'Если бы каждый из двух множителей увеличили на $' + firstIncrease + '$, ' +
                'их произведение увеличилось бы на $' + firstDifference + '$. ' +
                'На сколько увеличится произведение этих множителей, ' +
                'если каждый из них увеличить на $' + secondIncrease + '$?',
            answers: secondDifference,
        });
    }, 1000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226103
