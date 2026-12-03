(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Числа — словами, как у ФИПИ: «восьми … чисел», «девятого числа», «девятое число».
        // om.porchisl есть до 20, поэтому чисел не больше 19.
        let firstCountNumber = sluchch(4, 19, 1);
        let secondCountNumber = firstCountNumber + 1;
        let firstArithmeticSum = firstCountNumber + sluchch(1, 25, 1);
        let secondArithmeticSum = firstArithmeticSum + sluchch(1, 25, 1);
        let wordVarious = [' различных ', ' '].iz();

        let cardinal = ['', '', '', '', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять', 'одиннадцать',
            'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать',
            'девятнадцать'];
        let firstCountWord = lx[cardinal[firstCountNumber]].r;

        NAtask.setTask({
            text: 'Среднее арифметическое ' + firstCountWord + wordVarious + 'натуральных чисел равно ' + '$' + firstArithmeticSum + '$' + '. Среднее арифметическое ' +
                'этих чисел и ' + ordinalNumber(secondCountNumber, 'r', 2) + ' числа равно ' + '$' + secondArithmeticSum + '$' + '. Чему равно ' + ordinalNumber(secondCountNumber, 'i', 2) + ' число?',
            answers: secondCountNumber * secondArithmeticSum - firstCountNumber * firstArithmeticSum,
        });
    });
})();
//https://mathb-ege.sdamgia.ru/test?likes=514914
// ФИПИ 7EA8BE 7FBBB4 381870 C1643F 04B8A6 BC8CEB FC3AF1 26F7DC 0966CE 50AE0B 0CAD19
//zer00player
