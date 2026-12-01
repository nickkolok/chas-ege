(function() {
	retryWhileError(function() {
		'use strict';

		NAinfo.requireApiVersion(0, 2);

		let transportArray = generateMatrix(1, sl(3, 5), 2, 30).iz();
		let numberOfTransport = transportArray.sum();
		let selectedTransport = sl(0, transportArray.length - 1);
		let answer = transportArray[selectedTransport] / numberOfTransport;

		genAssertZ1000(answer, "Кривая вероятность");

		let transport = [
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

		transport.rm = transport.rm.replace('ёжей', 'ежей').replace('метл', 'метёл');

		// Цвет в роде транспорта: «синий» — мягкий вариант, остальные (-ый, -ой) — твёрдый
		let colorForRod = (color) => color.slice(0, -2) +
			(color === 'синий' ? ['ий', 'яя', 'ее'] : [color.slice(-2), 'ая', 'ое'])[transport.rod];

		let colors = om.trickyColors.iz(transportArray.length);
		let transportColor = colors.map((color, index) => {
			let plural = color.replace(/(?:ый|ой)$/, 'ых').replace(/ий$/, 'их');
			return '$' + transportArray[index] + '$ ' + chislit(transportArray[index], colorForRod(color), plural, plural);
		});

		let selectedColor = colors[selectedTransport];

		NAtask.setTask({
			text: `В фирме такси в данный момент свободно ${chislitM(numberOfTransport, transport.ie, transport.re, transport.rm, '$')}: ${transportColor.joinLast(` и `)}. По вызову ${move} ${[`один`, `одна`, `одно`][transport.rod]} из ${transport.rm}, случайно оказавш${[`ий`, `ая`, `ее`][transport.rod]}ся ближе всего к заказчику. Найдите вероятность того, что к нему ${move} ${colorForRod(selectedColor)} ${transport.ie}.`,
			answers: answer,
			authors: ['Суматохина Александра'],
		});

	}, 100);
})();
// 1011 1012 1013 1014 1015
// ФИПИ: 92BD71 031317 C77611 C8DE96 B3D11A B941D6

