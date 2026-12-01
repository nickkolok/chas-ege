(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // За d-1 полных суток улитка поднимается на (d-1)(day - night) метров,
        // а на d-й день проползает ещё day метров и достигает вершины.
        let dayClimb = sl(2, 8, 1);
        let nightDown = sl(1, dayClimb - 1, 1);
        let treeHeight = sl(dayClimb + 3, 50, 1);

        let days = ((treeHeight - dayClimb) / (dayClimb - nightDown)).ceil() + 1;
        genAssert(days >= 2, 'Улитка должна ползти хотя бы два дня');

        NAtask.setTask({
            text: 'Улитка за день заползает вверх по дереву на ' + chislitlx(dayClimb, 'метр', 'v') +
                ', а за ночь сползает на ' + chislitlx(nightDown, 'метр', 'v') + '. ' +
                'Высота дерева ' + chislitlx(treeHeight, 'метр', 'v') + '. ' +
                'За какое наименьшее количество дней улитка доползёт до вершины дерева, начав путь от его основания?',
            answers: days,
        });
    }, 1000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226401
