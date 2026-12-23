(function() {
	'use strict';
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);

		const key = String(window.nomer) === '27971' ? '27971' : '9';
		const comparisons = ['more', 'less'];
		const comparison = getSelectedPreferenceFromList(key, comparisons);

		var c = sluchch(315, 345, 5);
		var a = sluchch(5, 15);
		var v = 1000;
		for (; v > 20;) {
			v = (c * a * 10).sluchDel();
		}
		var f0 = c * a / v - a;
		const [extremum, recognition, threshold] = [
			['максимальной', 'не смог', 'более'],
			['минимальной', 'смог', 'не менее']
		][comparison];

		NAtask.setTask({
			text: ('Перед отправкой тепловоз издал гудок с частотой $f_0 = ' + f0.ts() +
				'$ Гц. Чуть позже издал гудок подъезжающий к платформе ' +
				'тепловоз. Из-за эффекта Доплера частота второго гудка $f$ выше частоты первого гудка: ' +
				'она зависит от скорости тепловоза по ' +
				'закону $f(v)=\\frac{f_0}{1-\\frac{v}{c}}$ (Гц), где $c$ — скорость звука в воздухе (в м/с). ' +
				'Человек, стоящий на ' +
				'платформе, различает сигналы по тону, если и только если их частоты отличаются ' + threshold + ' чем на $' + a +
				'$ Гц. Определите, с какой ' + extremum +
				' скоростью приближался к платформе тепловоз, если человек ' + recognition + ' различить сигналы, а $c = ' + c +
				'$ м/с. ' +
				'Ответ выразите в м/с.').plusminus(),
			answers: v,
			preference: comparisons,
		});
		NAtask.modifiers.allDecimalsToStandard();
	}, 2000);
})();
//https://oge.sdamgia.ru/test?likes=27971
