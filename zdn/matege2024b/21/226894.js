(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Груздей не больше d1 - 1, рыжиков не больше d2 - 1, а сумма этих
        // оценок равна общему числу грибов - значит, обе оценки точны.
        let mushrooms = sl(30, 90, 1);
        let ryzhiki = sl(5, mushrooms - 5, 1);
        let gruzdi = mushrooms - ryzhiki;

        let d1 = gruzdi + 1;
        let d2 = ryzhiki + 1;
        genAssert(d1 >= 3 && d2 >= 3, 'Количества в условиях должны быть содержательными');
        genAssert(d1 != d2, 'Числа в условии должны различаться');

        // согласование глагола с числительным: 1 гриб лежит, 2-4 лежат, 5+ лежат
        let verbForm = (mushrooms % 10 == 1 && mushrooms % 100 != 11) ? 'лежит' : 'лежат';

        NAtask.setTask({
            text: 'В корзине ' + verbForm + ' ' + chislitM(mushrooms, 'гриб', 'гриба', 'грибов') + ': рыжики и грузди. ' +
                'Известно, что среди любых ' + chislitM(d1, 'гриб', 'гриба', 'грибов') + ' имеется хотя бы один рыжик, ' +
                'а среди любых ' + chislitM(d2, 'гриб', 'гриба', 'грибов') + ' — хотя бы один груздь. ' +
                'Сколько рыжиков в корзине?',
            answers: ryzhiki,
        });
    }, 2000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226894
