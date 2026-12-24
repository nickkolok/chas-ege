(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '1533170';
		let preference = ['twice', 'thrice', 'fourTimes']; // «в два / три / четыре раза быстрее»
		let rand = getSelectedPreferenceFromList(key, preference);
		let speedRatio = rand + 2;

		// Доля Медведя: k^2 / (k^2 + 1), где k — во сколько раз он быстрее.
		let denominator = speedRatio * speedRatio + 1;
		let cookiesCount = sl(4, 30) * denominator;
		let bearCookies = cookiesCount * speedRatio * speedRatio / denominator;

		NAtask.setTask({
			text: 'Маша и Медведь съели ' + chislitlx(cookiesCount, 'печенье', 'v$') +
				' и банку варенья, начав и закончив одновременно. Сначала Маша ела варенье, а Медведь — печенье, ' +
				'но в какой-то момент они поменялись. Медведь и то и другое ест в ' +
				['два', 'три', 'четыре'][rand] + ' раза быстрее Маши. Сколько печений съел Медведь, ' +
				'если варенья они съели поровну?',
			answers: bearCookies,
			preference: [preference],
		});
	});
})();
// ФИПИ: 1764F2 584F1E F0E454 33D9AB EE453D 32685A AEA031 2E1F09 60FF61 977127 2AD6E0 64AF36 A113ED 3C3441
