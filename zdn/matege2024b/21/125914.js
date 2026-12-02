(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let parallelsCount = sl(10, 30);
		let meridiansCount = sl(10, 30);

		NAtask.setTask({
			text: 'На поверхности глобуса фломастером проведены ' + chislitlx(parallelsCount, 'параллель', 'v$') +
				' и ' + chislitlx(meridiansCount, 'меридиан', 'v$') +
				'. На сколько частей проведённые линии разделили поверхность глобуса? ' +
				'Меридиан — это дуга окружности, соединяющая Северный и Южный полюсы. ' +
				'Параллель — это окружность, лежащая в плоскости, параллельной плоскости экватора.',
			answers: meridiansCount * (parallelsCount + 1),
		});
	});
})();
// ФИПИ: DF9541 969E0A 812C1F 918D7F A2F525 E4E62F 4514C2 F76D9A 33E0E9 01EBDA 396133 B03F89 47B8CE 2CF3A5 A39B21
