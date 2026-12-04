(function() {
	retryWhileError(function() {
		'use strict';

		NAinfo.requireApiVersion(0, 2);

		// fipiToHim, fipi — формулировки ФИПИ: машины трёх цветов (чёрные, жёлтые, зелёные),
		// «…что к нему приедет жёлтое такси» и «…что приедет жёлтое такси»;
		// fairy — сказочный транспорт и от трёх до пяти цветов
		let key = '1011';
		let preference = ['fipiToHim', 'fipi', 'fairy'];
		let variant = preference[getSelectedPreferenceFromList(key, preference)];
		let isFipi = variant !== 'fairy';

		let transportArray = generateMatrix(1, isFipi ? 3 : sl(3, 5), 2, 30).iz();
		let numberOfTransport = transportArray.sum();
		let selectedTransport = sl(0, transportArray.length - 1);
		let answer = transportArray[selectedTransport] / numberOfTransport;

		genAssertZ1000(answer, "Кривая вероятность");

		let transport = isFipi ? ['машина', 'выехала'] : [
			[
				['метла', 'ступа'].iz(), 'прилетит'
			],
			[
				['автомобиль', 'печь'].iz(), 'приедет'
			],
			[
				['волк', 'ёж'].iz(), 'прибежит'
			],
			[
				['конь', 'единорог'].iz(), 'прискачет'
			],
			['улитка', 'приползёт']
		].iz();

		let move = transport.pop();
		transport = sklonlxkand(transport[0]);

		// Цвет в роде rod: «синий» — мягкий вариант, остальные (-ый, -ой) — твёрдый
		let colorForRod = (color, rod) => color.slice(0, -2) +
			(color === 'синий' ? ['ий', 'яя', 'ее'] : [color.slice(-2), 'ая', 'ое'])[rod];

		let colors = isFipi ? ['чёрный', 'жёлтый', 'зелёный'] : om.trickyColors.iz(transportArray.length);
		let transportColor = colors.map((color, index) => {
			let plural = color.replace(/(?:ый|ой)$/, 'ых').replace(/ий$/, 'их');
			return '$' + transportArray[index] + '$ ' + chislit(transportArray[index], colorForRod(color, transport.rod), plural, plural);
		});

		let selectedColor = colors[selectedTransport];

		let question = isFipi ?
			`${variant === 'fipiToHim' ? 'к нему ' : ''}приедет ${colorForRod(selectedColor, 2)} такси` :
			`к нему ${move} ${colorForRod(selectedColor, transport.rod)} ${transport.ie}`;

		NAtask.setTask({
			text: `В фирме такси в данный момент свободно ${chislitM(numberOfTransport, transport.ie, transport.re, transport.rm, '$')}: ${transportColor.joinLast(` и `)}. По вызову ${move} ${[`один`, `одна`, `одно`][transport.rod]} из ${transport.rm}, случайно оказавш${[`ий`, `ая`, `ее`][transport.rod]}ся ближе всего к заказчику. Найдите вероятность того, что ${question}.`,
			answers: answer,
			authors: ['Суматохина Александра'],
			preference: [preference],
		});

	}, 1000);
})();
// 1011 1012 1013 1014 1015
// ФИПИ, к нему приедет (preference fipiToHim): 92BD71 031317 C77611 C8DE96
// ФИПИ, приедет (preference fipi): B3D11A B941D6

