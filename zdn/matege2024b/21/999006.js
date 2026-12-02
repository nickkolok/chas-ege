(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let names = om.maleNames.iz(3);
		let firstGames = sl(3, 40);
		let secondGames = 2 * firstGames + 1;

		NAtask.setTask({
			text: names[0] + ', ' + names[1] + ' и ' + names[2] + ' играют в настольный теннис: игрок, проигравший партию, ' +
				'уступает место игроку, не участвовавшему в ней. В итоге оказалось, что ' + names[0] + ' сыграл ' +
				chislitlx(firstGames, 'партия', 'v$') + ', а ' + names[1] + ' — $' + secondGames + '$. ' +
				'Сколько партий сыграл ' + names[2] + '?',
			answers: firstGames + 1,
		});
	});
})();
// ФИПИ: AF6EB8 3B8719 0F3E5E 330BA6 DC5C3E
