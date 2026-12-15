(function () {
	'use strict';
	retryWhileError(function () {
		NAinfo.requireApiVersion(0, 2);

		let key = '2312470';
		let preference = ['findMin', 'findDays']; // «За какое наименьшее количество дней…» / «За сколько дней…»
		let rand = getSelectedPreferenceFromList(key, preference);

		let dayClimb = sl(2, 6);
		let nightSlide = sl(1, dayClimb - 1);
		let treeHeight = slKrome(dayClimb, dayClimb + 2, 30);

		let daysCount = Math.ceil((treeHeight - dayClimb) / (dayClimb - nightSlide)) + 1;

		NAtask.setTask({
			text: 'Улитка за день заползает вверх по дереву на ' + chislitlx(dayClimb, 'метр', 'v$') +
				', а за ночь сползает на ' + chislitlx(nightSlide, 'метр', 'v$') +
				'. Высота дерева ' + chislitlx(treeHeight, 'метр', 'v$') + '. ' +
				['За какое наименьшее количество дней', 'За сколько дней'][rand] +
				' улитка доползёт до вершины дерева, начав путь от его основания?',
			answers: daysCount,
			preference: [preference],
		});
	});
})();
// ФИПИ: AA551F 93F33E 33C681 A167BF 234916 C0D9A6 32D297 5297EA 62D3E6 A9533C
