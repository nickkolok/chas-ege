(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Сумма N чисел равна N * oldAverage; после добавления нового числа
        // сумма (N + 1) чисел равна (N + 1) * newAverage, значит новое число —
        // их разность. Набор из N различных натуральных чисел с такой суммой
        // существует, если сумма не меньше 1 + 2 + ... + N.
        let count = sl(4, 10, 1);
        let oldAverage = sluchch(4, 25, 1);
        let difference = sl(1, 5, 1);
        let newAverage = oldAverage + difference;

        genAssert(count * oldAverage >= count * (count + 1) / 2, 'Среднее арифметическое слишком мало для различных натуральных чисел');

        let newNumber = (count + 1) * newAverage - count * oldAverage;
        genAssert(newNumber >= 1, 'Новое число должно быть натуральным');

        let countWords = { 4: 'четырёх', 5: 'пяти', 6: 'шести', 7: 'семи', 8: 'восьми', 9: 'девяти', 10: 'десяти' };
        let ordinalWords = ['пятого', 'шестого', 'седьмого', 'восьмого', 'девятого', 'десятого', 'одиннадцатого'];
        let ordinalNeuter = ['пятое', 'шестое', 'седьмое', 'восьмое', 'девятое', 'десятое', 'одиннадцатое'];

        NAtask.setTask({
            text: 'Среднее арифметическое ' + countWords[count] + ' различных натуральных чисел равно ' +
                '$' + oldAverage + '$. Среднее арифметическое этих чисел и ' + ordinalWords[count - 4] + ' числа равно ' +
                '$' + newAverage + '$. Чему равно ' + ordinalNeuter[count - 4] + ' число?',
            answers: newNumber,
        });
    }, 1000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226102
