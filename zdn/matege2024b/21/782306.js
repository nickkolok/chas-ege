(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let names = om.childMaleNames;
		let pupil = sklonlxkand(names.iz());
		let marksCount = 5; // во всех заданиях прототипа пять отметок
		let marks = [];
		for (let i = 0; i < marksCount; i++)
			marks.push(sl(2, 5));
		let cutMask = sl(1, 15); // знаков умножения хотя бы один
		let chunks = [marks[0]];
		for (let t = 1; t < marksCount; t++) {
			if (cutMask >> (t - 1) & 1)
				chunks.push(marks[t]);
			else
				chunks[chunks.length - 1] = chunks[chunks.length - 1] * 10 + marks[t];
		}
		let product = 1;
		for (let i = 0; i < chunks.length; i++)
			product *= chunks[i];
		genAssert(product >= 100 && product <= 9999, 'произведение должно быть четырёхзначным');

		// единственность: при таком произведении итоговая отметка одна
		let grades = new Set();
		for (let seqI = 0; seqI < 1024; seqI++) {
			let seq = [];
			let sum = 0;
			for (let i = 0; i < marksCount; i++) {
				seq.push(2 + ((seqI >> (2 * i)) & 3));
				sum += 2 + ((seqI >> (2 * i)) & 3);
			}
			for (let cut = 1; cut < 16; cut++) {
				let chunks2 = [seq[0]];
				for (let t = 1; t < marksCount; t++) {
					if (cut >> (t - 1) & 1)
						chunks2.push(seq[t]);
					else
						chunks2[chunks2.length - 1] = chunks2[chunks2.length - 1] * 10 + seq[t];
				}
				let product2 = 1;
				for (let i = 0; i < chunks2.length; i++)
					product2 *= chunks2[i];
				if (product2 === product)
					grades.add(Math.round(sum / marksCount));
			}
		}
		let marksSum = marks[0] + marks[1] + marks[2] + marks[3] + marks[4];
		let answer = Math.round(marksSum / marksCount);
		genAssert(grades.size === 1 && grades.has(answer), 'итоговая отметка должна определяться однозначно');

		NAtask.setTask({
			text: 'В конце четверти ' + pupil.ie + ' выписал подряд все свои отметки по одному из предметов, их оказалось ' +
				['$5$', 'пять'].iz() + ', и поставил между некоторыми из них знаки умножения. Произведение получившихся чисел ' +
				'оказалось равным $' + product + '$. Какая отметка выходит у ' + pupil.re +
				' в четверти по этому предмету, если учитель ставит только отметки «2», «3», «4» или «5» ' +
				'и итоговая отметка в четверти является средним арифметическим всех текущих отметок, ' +
				'округлённым по правилам округления? ' +
				['(Например, 3,2 округляется до 3; 4,5 — до 5; 2,8 — до 3.)',
					'(Например, 3,1 округляется до 3; 4,5 — до 5; а 2,8 — до 3.)'].iz(),
			answers: answer,
		});
	}, 2000);
})();
// ФИПИ: D8D81E 15B142 D2F545 E29140 E73042 89FE4D 75D904 CBE70D 60C500 C02C74 2CD7BC 56B7B4 14071E 28FA2B 4572D4 9918D8 34A0D8 475D5F FCDF5F 289DE8 C102EA 79426C 7EFB8D EF0454 F594E4 0BEFE2 863405 D04F30
