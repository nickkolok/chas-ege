(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '2849170';
		let preference = ['sameDigits', 'theseDigits']; // «теми же цифрами» / «этими же цифрами»
		let rand = getSelectedPreferenceFromList(key, preference);

		let lastPageBefore = sl(100, 998, 2);
		let digits = String(lastPageBefore).split('');

		let permutations = new Set();
		for (let i = 0; i < digits.length; i++)
			for (let j = 0; j < digits.length; j++)
				for (let k = 0; k < digits.length; k++) {
					if (i === j || j === k || i === k)
						continue;
					if (digits[i] === '0')
						continue;
					permutations.add(Number(digits[i] + digits[j] + digits[k]));
				}

		// Первая страница после выпавших листов нечётна (лицевая сторона листа)
		// и должна идти после последней страницы перед ними.
		let firstPageAfter = Array.from(permutations).filter(page => page % 2 && page > lastPageBefore + 1);

		genAssert(firstPageAfter.length === 1, 'Номер первой страницы после выпавших листов должен определяться однозначно');

		NAtask.setTask({
			text: 'Из книги выпало несколько идущих подряд листов. Номер последней страницы перед выпавшими листами — ' +
				'$' + lastPageBefore + '$, номер первой страницы после выпавших листов записывается ' +
				['теми же', 'этими же'][rand] + ' цифрами, но в другом порядке. Сколько листов выпало?',
			answers: (firstPageAfter[0] - lastPageBefore - 1) / 2,
			preference: [preference],
		});
	});
})();
// ФИПИ: E1A247 77CB01 4DC474 7F1575 6DB474 7EC2BB 7660B5 A8DFA8 2B7992 5C9591 E07498 560763 F11C3A E8FE8B 8D1EC3 BBC560
