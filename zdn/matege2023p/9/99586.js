(function() {
	NAinfo.requireApiVersion(0, 2);

	let b = sluchch(3, 25);
	let a = sluchch(500000, 1500000, 100000);

	let n;

	if (a < 1000000) {
		n = 3;
	} else {
		b = sluchch(10, 20, 10);
		n = sluchch(4, 5);
	}

	let growthFactor = 1 + b / 100;
	let progression = new GeometricProgression(a, growthFactor);
	var arr = ['Печенов', 'Оладьев', 'Коржов', 'Плюшкин', 'Прянников', 'Баранкин', 'Бубликов', 'Батонов', 'Ватрушкин',
		'Булкин'
	].iz();

	NAtask.setTask({
		text: 'Бизнесмен ' + arr + ' получил прибыль за 2000 год в размере ' + chislitlx(a, 'рубль') +
			'. Каждый следующий год его прибыль увеличивалась на ' + b +
			'% по сравнению с предыдущим годом. Сколько рублей составила его прибыль за ' + (2000 + n - 1) + ' год?',
		answers: progression.member(n),
		authors: ['Сергей Алендарь', 'Александра Суматохина'],
	});
})();
