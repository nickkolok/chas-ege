(function() {
	retryWhileError(function() {
		const answerForms = ['directAnswer', 'scaledAnswer'];
		const direct = getSelectedPreferenceFromList('660709', answerForms) === 0;
		NAinfo.requireApiVersion(0, 2);

		let vectorsName = window.smallLatinLetters.iz(2);

		let vectA = [sl(-20, 20), sl(-20, 20)];
		let vectB = [slKrome(vectA[0], -20, 20), slKrome(vectA[1], -20, 20)];

		let vectors = [vectA, vectB];

		let coeffs = [sl(1,3).pm(), sl(1,3).pm()];
		let finalyVector = [0, 0];
		let condition = [];

		for (let i = 0; i < 2; i++) {
			condition.push('' + coeffs[i] + '\\vec{' + vectorsName[i] + '}');
			finalyVector = objSum(finalyVector, objUmn(vectors[i], coeffs[i]));
		}

		genAssert(finalyVector.production(), 'Слишком простой вектор');
		let answ = finalyVector.map((elem) => elem.pow(2)).sum().sqrt();

		if (direct)
			genAssert(Number.isInteger(answ));

		let resultExpr = condition.shuffle().slag().plusminus();

		NAtask.setTask({
			preference: answerForms,
			text: 'Даны векторы $\\vec{' + vectorsName[0] + '} = ( ' + vectA.join(';') + ' )$, $\\vec{' + vectorsName[1] +
				'} = ( ' +
				vectB.join(';') +
				')$. ' +
				'Найдите длину вектора $' + resultExpr + '$.',
			answers: answ,
			analys: '$' +resultExpr + '=(' + finalyVector.join('; ') + ')$',
		});
		if (!direct)
			NAtask.modifiers.multiplyAnswerBySqrt(13, {useMultiples: true});
	}, 1000);
})();

// https://ege.sdamgia.ru/problem?id=660709
