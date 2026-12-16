//Задание 320181
//В группе туристов 5 человек.
//С помощью жребия они выбирают двух человек,
//которые должны идти в село в магазин за продуктами.
//Какова вероятность того, что турист Д., входящий в состав группы, пойдёт в магазин?

(function() {
	retryWhileError(function() {
		'use strict';
		NAinfo.requireApiVersion(0, 0);
		const pairs = [];
		for (let total = 5; total <= 30; total++) {
			for (let count = 2; count < total && count <= 10; count++) {
				if ((count * 1000) % total === 0)
					pairs.push([total, count]);
			}
		}
		const [total, count] = pairs.iz();

		const person = sklonlxkand(['турист', 'пионер'].iz());
		const initial = 'АБВДИКЛМНПРСТЮЯ'.split('').iz();
		const numeral = ['двух', 'трёх', 'четырёх', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять'][count - 2];
		NAtask.setTask({
			text: `В группе ${person.rm} ${chislitM(total, 'человек', 'человека', 'человек')}. ` +
				`С помощью жребия они выбирают ${numeral} человек, которые должны идти в село в магазин за продуктами. ` +
				`Какова вероятность того, что ${person.ie} ${initial}., входящий в состав группы, пойдёт в магазин?`,
			answers: count / total,
			authors: ['Суматохина Александра'],
		});
	}, 20);
})();
