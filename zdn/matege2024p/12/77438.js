(function() {
	retryWhileError(function() {
		'use strict';
		let a = sl(1, 50);
		let b = sl(1, 300);
		let c = sl(1, 50);
		let arr1 = [' ', '-'];
		let arr2 = ['+', '-'];
		let key = "77438";
		const forms = ['cubic', 'cubic_and_quadratic', 'without_linear', 'quadratic_linear'];
		const extrema = ['maximum', 'minimum'];
		const form = getSelectedPreferenceFromList(key, forms);
		const extremum = getSelectedPreferenceFromList(key, extrema);
		const func = [];
		if (form !== 3)
			func.push(arr1.iz() + 'x^3');
		if (form !== 0)
			func.push(arr1.iz() + a + 'x^2');
		if (form !== 2)
			func.push(arr1.iz() + b + 'x');
		func.shuffle();

		NAtask.setMinimaxFunctionTask({
			expr: func.join('+') + arr2.iz() + c,
			leftEnd: '-' + sl(1, 9, 0.5),
			rightEnd: '' + sl(1, 9, 0.5),
			primaryStep: 1,
			secondaryStep: 0.001,
			authors: ['Алендарь Сергей'],
			forbidMinY: extremum === 0,
			forbidMaxY: extremum === 1,
			preference: [forms, extrema],
		});
	}, 200);
})();
//77438
