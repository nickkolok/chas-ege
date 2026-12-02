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

        NAtask.setTask({
            text: 'В корзине ' + chislit(mushrooms, 'лежит', 'лежат', 'лежат') + ' ' + chislitlx(mushrooms, 'гриб') + ': рыжики и грузди. ' +
                'Известно, что среди любых ' + chislitlx(d1, 'гриб', 'r') + ' имеется хотя бы один рыжик, ' +
                'а среди любых ' + chislitlx(d2, 'гриб', 'r') + ' — хотя бы один груздь. ' +
                'Сколько рыжиков в корзине?',
            answers: ryzhiki,
        });
    }, 2000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226894
// ФИПИ 5B9BF7 8EFF60 5B5CD4 16ADFA 295059 B068E5 251234 D16632 34DB25 FC10C0 3A269B D1C737
