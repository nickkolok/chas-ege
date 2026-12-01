(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // Каждая партия заканчивается проигрышем одного из двух участников,
        // и проигравший пропускает следующую партию — значит, никто не может
        // проиграть две партии подряд. Отсюда число партий участника равно
        // T минус число его проигрышей, а сумма партий трёх игроков равна 2T.
        let firstGames = sl(3, 60, 1);
        let halfDifference = sl(1, 20, 1);
        let secondGames = firstGames + 2 * halfDifference;

        let players = sl1() ? om.maleNames.iz(3) : om.femaleNames.iz(3);
        let thirdGames = 2 * secondGames - firstGames - secondGames;

        NAtask.setTask({
            text: players[0] + ', ' + players[1] + ' и ' + players[2] + ' играют в настольный теннис: ' +
                'игрок, проигравший партию, уступает место игроку, не участвовавшему в ней. ' +
                'В итоге оказалось, что ' + players[0] + ' ' + selectVerbGender('сыграл', players[0]) + ' ' +
                chislitlx(firstGames, 'партия', 'v') + ', а ' + players[1] + ' — ' + secondGames + '. ' +
                'Сколько партий ' + selectVerbGender('сыграл', players[2]) + ' ' + players[2] + '?',
            answers: thirdGames,
        });
    }, 1000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226101
