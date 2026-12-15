(function() {
	retryWhileError(function() {
		const answerForms = ['directAnswer', 'scaledAnswer'];
		const direct = getSelectedPreferenceFromList('4504', answerForms) === 0;
		NAinfo.requireApiVersion(0, 2);

		let lengthA = direct ? sl(1, 10) ** 2 : sl(1, 20);
		let lengthB = direct ? sl(1, 10) ** 2 : sl(1, 20);

		let angle = direct ? 60 : [0,30,45,60,90,120,135,150,180].iz();

		NAtask.setTask({
			preference: answerForms,
			text: 'Длины векторов $\\vec{a}$ и $\\vec{b}$ равны $'+lengthA.texsqrt(1)+'$ и $'+lengthB.texsqrt(1)+'$, а угол между ними равен $'+angle+'^\\circ$. Найдите скалярное произведение $\\vec{a}\\cdot\\vec{b}$.',
			answers: Math.sqrt(lengthA * lengthB) * (direct ? 0.5 : cosdeg(angle)),
			analys: '',
		});
		if (!direct)
			NAtask.modifiers.multiplyAnswerBySqrt(13, {useMultiples: true});
	}, 1000);
})();
//https://ege314.ru/2-vektory/reshenie-4504/
//4504
