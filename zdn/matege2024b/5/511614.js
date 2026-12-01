(function() {
	retryWhileError(function() {
		'use strict';
		NAinfo.requireApiVersion(0, 2);
		let key = '511614';

		let preference = ['two_boys', 'two_girls', 'boy', 'girl', 'boy_and_girl'];
		let variant = getSelectedPreferenceFromList(key, preference);
		let age = sl(0, 2);

		let male = sklonlxkand(['мальчик', 'юноша', 'мужчина'][age]);
		let female = sklonlxkand(['девочка', 'девушка', 'женщина'][age]);
		let newcomer = sklonlxkand(['первоклассник', 'студент', 'работник'][age]);

		let question;
		switch (variant) {
			case 0:
				question = 'оба пришедших оказались ' + male.tm;
				break;
			case 1:
				question = 'обе пришедшие оказались ' + female.tm;
				break;
			case 2:
				question = 'среди пришедших есть хотя бы один ' + male.ie;
				break;
			case 3:
				question = 'среди пришедших есть хотя бы одна ' + female.ie;
				break;
			case 4:
				question = 'пришли ' + male.ie + ' и ' + female.ie;
				break;
		}

		NAtask.setTask({
			text: `$${sl(1, 28)}$ ${[sklonlxkand('апрель').re, sklonlxkand('июль').re, sklonlxkand(om.months.iz()).re][age]} на ${[`запись в первый класс`, `подачу документов`, `собеседование`][age]} независимо друг от друга пришли двое будущих ${newcomer.rm}. Считая, что приходы ${male.re} и ${female.re} равновероятны, найдите вероятность того, что ${question}.`,
			answers: [0.25, 0.25, 0.75, 0.75, 0.5][variant],
			authors: ['Суматохина Александра'], preference: [preference],
		});
	}, 100);
})();

// 511614 511654 511674 511694
// 2598BB
// B306C9
// 2D6259
// 998481

