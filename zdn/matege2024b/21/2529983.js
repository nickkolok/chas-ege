(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let jumpsCount = sl(2, 30);

		NAtask.setTask({
			text: 'Кузнечик прыгает вдоль координатной прямой в любом направлении на единичный отрезок за прыжок, ' +
				'делая первый прыжок из начала координат. Сколько существует различных точек на координатной прямой, ' +
				'в которых кузнечик может оказаться, совершив ровно ' + chislitlx(jumpsCount, 'прыжок', 'v$') + '?',
			answers: jumpsCount + 1,
		});
	});
})();
// ФИПИ: 39D69B 740DFA 357FF8 269ABF CA72B7 DE46C4 CD88C9 E42896 4C026D 728F3E
