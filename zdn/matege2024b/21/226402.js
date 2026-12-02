(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // c + w + u = Q, p*c - m*w = S, причём w >= 1. Значит w = (p*c - S)/m
        // должно быть целым, а ответ единственен, если подходит только одно c.
        let questions = sl(30, 60, 1);
        let forCorrect = sl(6, 10, 1);
        let forWrong = sl(9, 17, 1);
        let correct = sl(8, questions - 3, 1);
        let wrong = sl(1, questions - correct - 1, 1);
        let score = forCorrect * correct - forWrong * wrong;

        genAssert(score > 0, 'Итоговый счёт должен быть положительным');

        let suitable = [];
        for (let c = 0; c <= questions; c++) {
            let rest = forCorrect * c - score;
            if (rest < 0 || !rest.kratno(forWrong)) {
                continue;
            }
            let w = rest / forWrong;
            if (w >= 1 && c + w <= questions) {
                suitable.push(c);
            }
        }
        genAssert(suitable.length == 1 && suitable[0] == correct, 'Ответ должен определяться однозначно');

        let participant = ['участник', 'ученик'].iz();

        NAtask.setTask({
            text: 'Список заданий викторины состоял из ' + chislitlx(questions, 'вопрос', 'r') + '. ' +
                'За каждый правильный ответ ' + participant + ' получал ' + chislitlx(forCorrect, 'очко', 'v') +
                ', за неправильный ответ с него списывали ' + chislitlx(forWrong, 'очко', 'v') +
                ', а при отсутствии ответа давали $0$ очков. ' +
                'Сколько верных ответов дал ' + participant + ', набравший ' + chislitlx(score, 'очко', 'v') +
                ', если известно, что по крайней мере один раз он ошибся?',
            answers: correct,
        });
    }, 3000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=226402
// ФИПИ 03871E 041C0F 05C94A 086A86 13866A 248027 392D0A 3C4CD7 4B5758 5E004B 64F608 85058E 990751 9F3465 A650EA AB4BBA B2E934 B57807 B6503B BAFF55 C5AA69 DCD5EF E2AD2C ED6372 F0AAFB
