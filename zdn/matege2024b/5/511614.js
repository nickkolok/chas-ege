(function() {
	retryWhileError(function() {
		'use strict';
		NAinfo.requireApiVersion(0, 2);
		let key = '511614';

		let preference = ['two_boys', 'two_girls', 'boy', 'girl', 'boy_and_girl'];
		let variant = getSelectedPreferenceFromList(key, preference);
		let age = sl(0, 2);
		let boy = ['мальчик', 'юноша', 'мужчина'][age];
		let girl = ['девочка', 'девушка', 'женщина'][age];

		let question;
		switch (variant) {
			case 0:
				question = 'оба пришедших оказались ' + sklonlxkand(boy).tm;
				break;
			case 1:
				question = 'обе пришедшие оказались ' + sklonlxkand(girl).tm;
				break;
			case 2:
				question = 'среди пришедших есть хотя бы один ' + boy;
				break;
			case 3:
				question = 'среди пришедших есть хотя бы одна ' + girl;
				break;
			case 4:
				question = 'пришли ' + boy + ' и ' + girl;
				break;
		}

		NAtask.setTask({
			text: `$${sl(1, 28)}$ ${[sklonlxkand('апрель').re, sklonlxkand('июль').re, sklonlxkand(om.months.iz()).re][age]} на ${[`запись в первый класс`, `подачу документов`, `собеседование`][age]} независимо друг от друга пришли два будущих ${sklonlxkand([`первоклассник`, `студент`, `работник`][age]).re}. Считая, что приходы ${sklonlxkand(boy).re} и ${sklonlxkand(girl).re} равновероятны, найдите вероятность того, что ${question}.`,
			answers: [0.25, 0.25, 0.75, 0.75, 0.5][variant],
			authors: ['Суматохина Александра'], preference: [preference],
		});
	}, 100);
})();

// 511614 511654 511674 511694
// ФИПИ, оба мальчики (preference two_boys): 2598BB
// ФИПИ, обе девочки (preference two_girls): B306C9
// ФИПИ, хотя бы один мальчик (preference boy): 998481
// ФИПИ, мальчик и девочка (preference boy_and_girl): 2D6259
