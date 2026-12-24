(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '231198';
		let preference1 = ['uchastnik', 'uchenik']; // «участник» / «ученик»
		let preference2 = ['findCorrect', 'findWrong', 'findWrongGivenSkipped', 'findSkipped', 'findCorrectGivenSkipped'];
		let who = getSelectedPreferenceFromList(key, preference1);
		let rand = getSelectedPreferenceFromList(key, preference2);
		let person = ['участник', 'ученик'][who];

		let questionsTotal = sl(25, 75);
		let pointsForCorrect = sl(5, 10);
		let pointsForWrong = sl(9, 17);
		let wrongAnswers = sl(1, Math.min(5, pointsForCorrect));
		let skipped = sl(1, 5);
		let correctAnswers = questionsTotal - wrongAnswers - skipped;
		let score = pointsForCorrect * correctAnswers - pointsForWrong * wrongAnswers;
		genAssert(correctAnswers >= 1, 'верные ответы должны быть');
		genAssert(score > 0, 'итоговый счёт должен быть положительным');

		// единственность разбора: подходит ровно одно число верных ответов
		let solutions = 0;
		for (let c = 0; c <= questionsTotal; c++) {
			let difference = pointsForCorrect * c - score;
			if (difference < 0 || !difference.kratno(pointsForWrong))
				continue;
			let wrong = difference / pointsForWrong;
			if (wrong < 1 || c + wrong > questionsTotal)
				continue;
			solutions++;
		}
		genAssert(solutions === 1, 'разбор очков должен быть единственным');

		let scoreText = chislitlx(score, 'очко', 'v$');
		let question;
		if (rand === 0)
			question = 'Сколько верных ответов дал ' + person + ', набравший ' + scoreText +
				', если известно, что по крайней мере один раз он ошибся?';
		else if (rand === 1)
			question = 'Сколько неверных ответов дал ' + person + ', набравший ' + scoreText +
				', если известно, что по крайней мере один раз он ошибся и по крайней мере на $1$ вопрос не дал ответа?';
		else if (rand === 2)
			question = 'Сколько неверных ответов дал ' + person + ', набравший ' + scoreText +
				', если известно, что по крайней мере один раз он ошибся и не дал ответа на ' +
				chislitlx(skipped, 'вопрос', 'v$') + '?';
		else if (rand === 3)
			question = 'На сколько вопросов ' + person + ', набравший ' + scoreText +
				', не дал никаких ответов, если известно, что по крайней мере один раз он ошибся ' +
				'и по крайней мере на $1$ вопрос не дал ответа?';
		else
			question = 'Сколько верных ответов дал ' + person + ', набравший ' + scoreText +
				', если известно, что по крайней мере один раз он ошибся и по крайней мере на $1$ вопрос не дал ответа?';

		NAtask.setTask({
			text: 'Список заданий викторины состоял из ' + chislitlx(questionsTotal, 'вопрос', 'r$') +
				'. За каждый правильный ответ ' + person + ' получал ' + chislitlx(pointsForCorrect, 'очко', 'v$') +
				', за неправильный ответ с него списывали ' + chislitlx(pointsForWrong, 'очко', 'v$') +
				', а при отсутствии ответа давали $0$ очков. ' + question,
			answers: [correctAnswers, wrongAnswers, wrongAnswers, skipped, correctAnswers][rand],
			preference: [preference1, preference2],
		});
	}, 2000);
})();
// ФИПИ, верные ответы, участник (preference findCorrect, uchastnik): 64F608 4B5758 E2AD2C B6503B
// ФИПИ, верные ответы, ученик (preference findCorrect, uchenik): 041C0F 3C4CD7 A650EA 9F3465 086A86 5E004B B57807 392D0A 03871E 248027 990751 85058E AB4BBA DCD5EF 13866A B2E934
// ФИПИ, верные ответы, хотя бы один вопрос без ответа (preference findCorrectGivenSkipped, uchenik): F0AAFB BAFF55
// ФИПИ, неверные ответы (preference findWrong, uchenik): ED6372
// ФИПИ, неверные ответы, дано число пропущенных (preference findWrongGivenSkipped, uchenik): C5AA69
// ФИПИ, вопросы без ответа (preference findSkipped, uchenik): 05C94A
