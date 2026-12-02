(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '1512290';
		let preference = ['letterSpace', 'noLetterSpace']; // «на A , потом» / «на A, потом»
		let rand = getSelectedPreferenceFromList(key, preference);

		let lowerBound = sl(3, 7);
		let upperBound = lowerBound + sl(3, 4);
		let number = sl(2, 40);
		let A = sl(lowerBound + 1, upperBound - 1);
		let B = sl(lowerBound + 1, upperBound - 1);
		let C = sl(lowerBound + 1, upperBound - 1);
		let result = number * A + B - C;

		// Задача должна определять загаданное число однозначно: перебираем все
		// допустимые A, B и C и смотрим, какие числа могли загадать.
		let possibleNumbers = new Set();
		for (let a = lowerBound + 1; a < upperBound; a++)
			for (let b = lowerBound + 1; b < upperBound; b++)
				for (let c = lowerBound + 1; c < upperBound; c++) {
					let divisible = result - b + c;
					if (divisible > 0 && divisible % a === 0)
						possibleNumbers.add(divisible / a);
				}
		genAssert(possibleNumbers.size === 1, 'Загаданное число должно определяться однозначно');

		NAtask.setTask({
			text: 'Про натуральные числа A, B и С известно, что каждое из них больше $' + lowerBound +
				'$, но меньше $' + upperBound + '$. Загадали натуральное число, затем его умножили на A' +
				[' ', ''][rand] + ', потом прибавили к полученному произведению B и вычли С. Получилось $' +
				result + '$. Какое число было загадано?',
			answers: number,
			preference: [preference],
		});
	});
})();
// ФИПИ: 171362 4FC2F9 2751B2 F7C3D0 22FB33 C23DF6 5DA811 98DB5A F9B8AE EC2990
