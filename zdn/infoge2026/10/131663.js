(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '131663';
		let preference = ['findMin', 'findMax'];
		let rand = getSelectedPreferenceFromList(key, preference);

		// Как у всех 31 задания ФИПИ: каждое из трёх чисел — от 200 до 499
		// (двоичное — 8–9 цифр, восьмеричное — 3, шестнадцатеричное — 2–3), поэтому
		// по длине записи ответ не угадать, нужно переводить
		let n1 = sl(200, 499);
		let n2 = slKrome(n1, 200, 499);
		let n3 = slKrome([n1, n2], 200, 499);

		let isMin = (rand === 0);
		let target = isMin ? Math.min(n1, n2, n3) : Math.max(n1, n2, n3);
		let targetWord = isMin ? 'наименьшее' : 'наибольшее';

		let text = `Определите ${targetWord} среди чисел, записанных в двоичной, восьмеричной и шестнадцатеричной системах счисления:<br/>`;
		text += `$${n1.toString(2)}_{2}$, $${n2.toString(8)}_{8}$, $${n3.toString(16).toUpperCase()}_{16}$.<br/>`;
		text += `В ответе запишите число в десятичной системе счисления. Основание системы счисления указывать не нужно.`;

		NAtask.setTask({
			text: text,
			answers: target,
			authors: ['chas-ege-selena'],
			preference: [preference],
		});
	}, 100);
})();
// ФИПИ, наименьшее (preference findMin): B267FF DAA851 B53B96 C1F994 E37935 65D130 3DEC12 DD6A9D C6073C 181C8F 37C699 A7C600
// ФИПИ, наибольшее (preference findMax): 02024F A8EDD0 61EFA0 1A81CD 83983E BCDE70 9CA824 A0E788 0824B9 56F9C8 3226D8 575DA2 506490 F3BBC6 1FADAC 0CDA02 2E64D0 9E6303 DF6C8C
