(function() {
	retryWhileError(function() {
		'use strict';
		let key = "26704";
		let preference = ['maximum', 'minimum'];
		let rand = getSelectedPreferenceFromList(key, preference);
		let [forbidMinY, forbidMaxY] = [1 - rand, rand];

		let a = sl(3, 50);
		let b = sl(1, 100);
		let k = [1,2].iz()
		let c = a*k/4;
		let arr1 = ['+', '-'];
		let maxmin1 = sl1();
		let maxmin2 = (maxmin1 + 1) % 2;

		NAtask.setMinimaxFunctionTask({
			expr: arr1[maxmin1] + a + 'tan(x)' + arr1[maxmin2] + (a*k) + 'x' + arr1.iz()+c+' pi' + arr1.iz() + b,
			leftEnd: ['0','-pi/4','-pi/3'].iz(),
			rightEnd: ['0','pi/4','pi/3'].iz(),
			primaryStep: Math.PI/12,
			secondaryStep: Math.PI/1200,
			authors: ['Алендарь Сергей','Николай Авдеев'],
			forbidMinY,
			forbidMaxY,
			preference: preference,
		});
	}, 200);
})();
//26704
