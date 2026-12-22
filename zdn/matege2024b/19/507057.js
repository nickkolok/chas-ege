(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);
		let key = '507057';
		let preference = ['min', 'any', 'gt500', 'lt500'];
		let rand = getSelectedPreferenceFromList(key, preference);
		let preferenceRelation = ['average', 'sum'];
		let isSum = getSelectedPreferenceFromList(key, preferenceRelation);
		// Как у ФИПИ: «при делении и на 5, и на 16» (0D9C49) и «при делении на … и на …»;
		// последняя цифра — и «первая цифра справа» (95E775)
		let preferenceDivision = ['bothAnd', 'and'];
		let isPlainAnd = getSelectedPreferenceFromList(key, preferenceDivision);
		let preferenceDigit = ['first', 'middle', 'last', 'firstFromRight'];
		let digit = preferenceDigit[getSelectedPreferenceFromList(key, preferenceDigit)];
		let relation = isSum ? 'суммой' : 'средним арифметическим';
		let digitMultiplier = isSum ? 1 : 2;

		let pairs = isSum ? [[5, 16], [8, 10], [4, 5], [5, 12]] : [[6, 11], [4, 15], [6, 5], [8, 5]];
		let pair = pairs[sl(0, pairs.length - 1)];
		let A = pair[0];
		let B = pair[1];


		let conditionType = digit === 'firstFromRight' ? 'last' : digit;

		let validDigits = [];
		for (let x = 100; x < 1000; x++) {
			let a = Math.floor(x / 100);
			let b = Math.floor((x % 100) / 10);
			let c = x % 10;

			if (conditionType === 'middle') {
				if (b * digitMultiplier === a + c) {
					validDigits.push(x);
				}
			} else if (conditionType === 'last') {
				if (c * digitMultiplier === a + b) {
					validDigits.push(x);
				}
			} else {
				if (a * digitMultiplier === b + c) {
					validDigits.push(x);
				}
			}
		}

		let validNumbers = validDigits.filter(x => x % A === x % B && x % A > 0);

		genAssert(validNumbers.length > 0, 'Не найдено чисел для A=' + A + ', B=' + B);

		let answers = [];
		let textPrefix = '';
		let textSuffix = '';

		if (rand === 0) { // min
			validNumbers.sort((x, y) => x - y);
			answers = [validNumbers[0]];
			textPrefix = 'Найдите наименьшее трёхзначное натуральное число';
			textSuffix = '';
		} else if (rand === 2) { // gt500
			validNumbers = validNumbers.filter(x => x > 500);
			genAssert(validNumbers.length > 0, 'Нет чисел > 500');
			answers = validNumbers;
			textPrefix = 'Приведите пример трёхзначного натурального числа, большего $500$';
			textSuffix = '. В ответе укажите какое-нибудь одно такое число';
		} else if (rand === 3) { // lt500
			validNumbers = validNumbers.filter(x => x < 500);
			genAssert(validNumbers.length > 0, 'Нет чисел < 500');
			answers = validNumbers;
			textPrefix = 'Найдите трёхзначное натуральное число, меньшее $500$';
			textSuffix = '. В ответе укажите какое-нибудь одно такое число';
		} else { // any
			answers = validNumbers;
			textPrefix = 'Найдите трёхзначное натуральное число';
			textSuffix = '. В ответе укажите какое-нибудь одно такое число';
		}

		let digitCondText = '';
		if (conditionType === 'middle') {
			digitCondText = 'у которого средняя цифра является ' + relation + ' двух крайних цифр';
		} else if (conditionType === 'last') {
			digitCondText = 'у которого ' + (digit === 'firstFromRight' ? 'первая цифра справа' : 'последняя цифра') +
				' является ' + relation + ' двух других цифр';
		} else {
			digitCondText = 'у которого первая цифра является ' + relation + ' двух других цифр';
		}

		let division = isPlainAnd ? 'на $' + A + '$ и на $' + B + '$' : 'и на $' + A + '$, и на $' + B + '$';
		let taskText = textPrefix + ', которое при делении ' + division + ' даёт равные ненулевые остатки и ' + digitCondText + textSuffix + '.';

		NAtask.setTask({
			text: taskText,
			answers: answers,
			preference: [preference, preferenceRelation, preferenceDivision, preferenceDigit],
		});
		NAtask.modifiers.allDecimalsToStandard();
	}, 20000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=507057
//zer00player
// ФИПИ, среднее арифметическое (preference average): 666C65 4472EB 691B9F 3A31F8 FB14E3 5BBB63 10C778 29D70E 9EECA0
// ФИПИ, сумма (preference sum): 0D9C49 95E775
