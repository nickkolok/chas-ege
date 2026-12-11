(function() {
	retryWhileError(function() {
		'use strict';
		NAinfo.requireApiVersion(0, 2);
		let key = "26713";
		let preference1 = ['positive_pow', 'negative_pow'];
		let preference2 = ['maximum', 'minimum'];
		let rand1 = getSelectedPreferenceFromList(key, preference1);
		let rand2 = getSelectedPreferenceFromList(key, preference2);
		let a = sl(1,20).pm();
		let slope = (rand2 ? 1 : -1) * (rand1 ? -1 : 1);
		let intercept = a.pm();
		let exponentSlope = [1, -1][rand1];
		let expression = [['x', a].shuffleJoin('+'), ['-x', a].shuffleJoin('+')][rand1];
		let [forbidMinY, forbidMaxY] = [1 - rand2, rand2];
		
		NAtask.setLocalExtremumTask({
			expr:
				'(' + slope + 'x+' + intercept + ') *' +
				'e^(' + expression + ')',
			authors: ['Николай Авдеев'],
			forbidMinY: !!forbidMinY,
			forbidMaxY: !!forbidMaxY,
			extremums: [-intercept / slope - 1 / exponentSlope],
			preference: [...preference1, ...preference2],
		});
	}, 20);
})();
//26713
