(function () {
    'use strict';
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        // m меридианов делят сферу на m частей, каждая из p параллелей
        // добавляет ещё m частей.
        let parallels = sl(11, 30, 1);
        let meridians = sl(11, 30, 1);

        let parts = meridians * (parallels + 1);

        NAtask.setTask({
            text: 'На поверхности глобуса фломастером проведены ' + chislitlx(parallels, 'параллель') + ' и ' +
                chislitlx(meridians, 'меридиан') + '. На сколько частей проведённые линии разделили поверхность глобуса? ' +
                'Меридиан — это дуга окружности, соединяющая Северный и Южный полюсы. ' +
                'Параллель — это окружность, лежащая в плоскости, параллельной плоскости экватора.',
            answers: parts,
        });
    }, 1000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=229124
