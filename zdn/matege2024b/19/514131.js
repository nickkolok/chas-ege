(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let A = sl(1000, 4999);
		let B = 2 * A;
		let preference = ['any', 'above'];
		let mode = getSelectedPreferenceFromList('514131', preference);
		// Как у ФИПИ: «состоит из цифр» (451EBF) или «составлено из цифр» (DFD319, ED9FDF)
		let preferenceWording = ['consistsOf', 'composedOf'];
		let composed = getSelectedPreferenceFromList('514131', preferenceWording);
		// Порог — не первые две цифры A (иначе он почти подсказывает ответ), а сдвинутые
		// на круглое число вверх или вниз; у ФИПИ — 1500, 2500, 3500
		let lower = Math.floor(A / 100) * 100 + [-1, 1].iz() * sl(1, 5) * 100;
		
		let sA = String(A);
		let sB = String(B);
		
		genAssert(new Set(sA).size === 4, 'A does not have 4 distinct digits');
		genAssert(new Set(sB).size === 4, 'B does not have 4 distinct digits');
		
		let digitsAArray = Array.from(new Set(sA)).sort();
		let digitsA = digitsAArray.join(', ');
		let digitsB = Array.from(new Set(sB)).sort().join(', ');
		
		let allAnswers = [];
		
		for(let i = 0; i < 4; i++){
			for(let j = 0; j < 4; j++){
				if(i === j) continue;
				for(let k = 0; k < 4; k++){
					if(i === k || j === k) continue;
					for(let l = 0; l < 4; l++){
						if(i === l || j === l || k === l) continue;
						let cand = parseInt(digitsAArray[i] + digitsAArray[j] + digitsAArray[k] + digitsAArray[l], 10);
						if (cand >= 1000) {
							let candB = 2 * cand;
							if(candB >= 1000 && candB <= 9999){
								let sCandB = String(candB);
								if(new Set(sCandB).size === 4){
									let sCandBSet = Array.from(new Set(sCandB)).sort().join(', ');
									if(sCandBSet === digitsB){
										allAnswers.push(cand);
									}
								}
							}
						}
					}
				}
			}
		}
		
		let validAnswers = mode ? allAnswers.filter((cand) => cand > lower) : allAnswers;
		genAssert(validAnswers.length > 0, 'No valid answers found');
		// Порог должен ограничивать: не ниже всех четырёхзначных и отсекать хотя бы один ответ
		genAssert(!mode || lower > 1000, 'Порог не больше 1000');
		genAssert(!mode || validAnswers.length < allAnswers.length, 'Порог ничего не отсекает');
		
		NAtask.setTask({
			text: 'Четырёхзначное число $A$ ' + (composed ? 'составлено' : 'состоит') + ' из цифр ' + digitsA + ', а четырёхзначное число $B$ — из цифр ' + digitsB + '. Известно, что $B = 2A$. Найдите число $A$. В ответе укажите какое-нибудь одно такое число' + (mode ? ', большее $' + lower + '$.' : '.'),
			answers: validAnswers,
			preference: [preference, preferenceWording],
		});
		NAtask.modifiers.allDecimalsToStandard();
	}, 2000);
})();
//https://mathb-ege.sdamgia.ru/test?likes=514131
//zer00player
// ФИПИ DFD319 451EBF 245014 A45957 5CFF94 FEB655 ED9FDF 1745FB
