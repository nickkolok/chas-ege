(function() {
	'use strict';
	const total = [20, 25, 40, 80, 100, 125].iz();
	const first = sl(2, Math.floor(total / 2));
	const second = sl(2, Math.min(Math.floor(total / 2), total - first - 1));
	const counts = [first, second, total - first - second];
	const countries = sluchiz(om.strany.re, 3);
	const target = sl(2);
	const event = ['конференцию', 'семинар'].iz();
	const order = ['первым', 'последним', 'предпоследним', 'вторым', 'третьим', sl(4, total) + '-м'].iz();

	NAtask.setTask({
		text: `На ${event} приехали учёные из трёх стран: ${first} из ${countries[0]}, ${second} из ${countries[1]} и ${counts[2]} из ${countries[2]}. ` +
			'Каждый из них делает один доклад. Порядок докладов определяется жеребьёвкой. ' +
			`Найдите вероятность того, что ${order} окажется доклад учёного из ${countries[target]}.`,
		answers: counts[target] / total,
	});
})();
