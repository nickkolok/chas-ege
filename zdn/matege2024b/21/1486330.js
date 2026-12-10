(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '1486330';
		let preference = ['askRyzhiki', 'askGrzdi']; // «Сколько рыжиков» / «Сколько груздей»
		let rand = getSelectedPreferenceFromList(key, preference);

		let mushroomsTotal = sl(20, 60);
		let anyRyzhikAmong = sl(Math.ceil(mushroomsTotal / 2), mushroomsTotal - 2);
		let anyGrzdAmong = mushroomsTotal + 2 - anyRyzhikAmong;
		genAssert(anyGrzdAmong >= 2, 'грузди должны присутствовать');
		genAssert(anyRyzhikAmong + anyGrzdAmong === mushroomsTotal + 2, 'оценки должны быть сопряжёнными');

		NAtask.setTask({
			text: 'В корзине ' + chislit(mushroomsTotal, 'лежит', 'лежат', 'лежит') + ' ' +
				chislitlx(mushroomsTotal, 'гриб', 'v$') + ': рыжики и грузди. Известно, что среди любых ' +
				chislitlx(anyRyzhikAmong, 'гриб', 'r$') + ' имеется хотя бы один рыжик, а среди любых ' +
				chislitlx(anyGrzdAmong, 'гриб', 'r$') + [' — ', ' '].iz() + 'хотя бы один груздь. Сколько ' +
				['рыжиков', 'груздей'][rand] + ' в корзине?',
			answers: [anyGrzdAmong - 1, anyRyzhikAmong - 1][rand],
			preference: [preference],
		});
	}, 1000);
})();
// ФИПИ, рыжики (preference askRyzhiki): 5B9BF7 34DB25 FC10C0 3A269B D1C737
// ФИПИ, грузди (preference askGrzdi): 8EFF60 5B5CD4 16ADFA 295059 B068E5 251234 D16632
