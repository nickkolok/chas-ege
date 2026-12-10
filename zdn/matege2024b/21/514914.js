(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Числа — словами, как у ФИПИ: «восьми … чисел», «девятого числа», «девятое число».
        // om.porchisl есть до 20, поэтому чисел не больше 19.
        let firstCountNumber = sluchch(4, 19, 1);
        let secondCountNumber = firstCountNumber + 1;
        // У ФИПИ чисел от 4 до 10, среднее больше их количества на 1–10 и вырастает на 1–2,
        // ответы — от 12 до 30. Здесь границы шире и включают все задания ФИПИ: чисел до 19,
        // прирост среднего — до 3, ответы — от 10 до 89.
        let firstArithmeticMean = firstCountNumber + sluchch(1, 10, 1);
        let secondArithmeticMean = firstArithmeticMean + sluchch(1, 3, 1);
        let wordVarious = [' различных ', ' '].iz();

        let cardinal = ['', '', '', '', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять', 'одиннадцать',
            'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать',
            'девятнадцать'];
        let firstCountWord = lx[cardinal[firstCountNumber]].r;

        NAtask.setTask({
            text: 'Среднее арифметическое ' + firstCountWord + wordVarious + 'натуральных чисел равно ' + '$' + firstArithmeticMean + '$' + '. Среднее арифметическое ' +
                'этих чисел и ' + ordinalNumber(secondCountNumber, 'r', 2) + ' числа равно ' + '$' + secondArithmeticMean + '$' + '. Чему равно ' + ordinalNumber(secondCountNumber, 'i', 2) + ' число?',
            answers: secondCountNumber * secondArithmeticMean - firstCountNumber * firstArithmeticMean,
        });
    });
})();
//https://mathb-ege.sdamgia.ru/test?likes=514914
// ФИПИ 7EA8BE 7FBBB4 381870 C1643F 04B8A6 BC8CEB FC3AF1 26F7DC 0966CE 50AE0B 0CAD19
//zer00player
