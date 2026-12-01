(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Медведь ест вдвое быстрее Маши. Варенья съели поровну, значит по
        // времени Маша ела варенье вдвое дольше, чем Медведь: t1 = 2*t2.
        // Печенья Медведь съел 2*v*t1, Маша - v*t2 = v*t1/2, всего 2,5*v*t1,
        // поэтому доля Медведя - 4/5 от всех печений.
        let cookies = sl(20, 60, 1) * 5;

        let cookiesByBear = 4 * cookies / 5;

        let girlName = sklonlxkand(['Маша', 'Алёнушка', 'Настенька', 'Даша'].iz());
        let bearName = ['Медведь', 'Мишка', 'Топтыгин'].iz();

        NAtask.setTask({
            text: girlName.ie + ' и ' + bearName + ' съели ' + chislitM(cookies, 'печенье', 'печенья', 'печений') + ' и банку варенья, ' +
                'начав и закончив одновременно. Сначала ' + girlName.ie + ' ела варенье, а ' + bearName + ' — печенье, ' +
                'но в какой-то момент они поменялись. ' + bearName + ' и то и другое ест в два раза быстрее ' + girlName.re + '. ' +
                'Сколько печений съел ' + bearName + ', если варенья они съели поровну?',
            answers: cookiesByBear,
        });
    }, 1000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226543
