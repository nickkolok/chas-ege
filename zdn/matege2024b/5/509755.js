(function() {
	retryWhileError(function() {
		'use strict';
		NAinfo.requireApiVersion(0, 2);
		let key = '509755';

		let relation = sl(3, 200);
		let preference1 = ['tea', 'balls', 'birds'];
		let preference2 = ['minority', 'majority'];
		let variant = getSelectedPreferenceFromList(key, preference1);
		let majority = getSelectedPreferenceFromList(key, preference2);
		let answers = (majority ? relation - 1 : 1) / relation;
		// Ответ — не больше четырёх знаков после запятой (1/16 = 0,0625 — да, 1/32 = 0,03125 — нет):
		// genAssertZ1000 пропускает не больше трёх, поэтому проверяется ответ, умноженный на 10
		genAssertZ1000(answers * 10, 'Ответ должен иметь не более четырёх знаков после запятой');
		relation--;

		let objects = sklonlxkand([
			['чёрный', 'зелёный', 'красный', 'белый', 'жёлтый'],
			om.trickyColors,
			['курица', 'гусь', 'индюк', 'перепел', 'утка', 'цесарка', 'страус']
		][variant].iz(2));

		let container = sklonlxkand(['ящик', 'коробка'].iz());
		let selected = majority ? 0 : 1;

		NAtask.setTask({
			questions: [
				[{
					text: `В коробке вперемешку лежат чайные пакетики с ${objects[0].te} и ${objects[1].te}
						чаем, одинаковые на вид, причём пакетиков с ${objects[0].te} чаем в ${chislitlx(relation, 'раз')}
						больше, чем пакетиков с ${objects[1].te}. Найдите вероятность того, что случайно
						выбранный из этой коробки чайный пакетик окажется с ${objects[selected].te} чаем.`,
					answers,
				}, {
					text: `В ${container.pe} находятся ${objects[0].im} и ${objects[1].im} шары, причём ${objects[0].rm} в ${chislitlx(relation, 'раз')}
						больше, чем ${objects[1].rm}. Из ${container.re} случайным образом достали один шар.
						Найдите вероятность того, что он будет ${objects[selected].te}.`,
					answers,
				}, {
					text: `На птицеферме есть только ${objects[0].im} и ${objects[1].im}, причём ${objects[0].rm} в ${chislitlx(relation, 'раз')} больше,
						чем ${objects[1].rm}. Найдите вероятность того, что случайно выбранная на этой
						ферме птица окажется ${objects[selected].te}.`,
					answers,
				}][variant]
			],
			authors: ['Суматохина Александра'], preference: [preference1, preference2],
		});
	}, 1000);
})();

// 509755 510110 511866 527387 527430 527451
// 510109 510111 510113
// 510896 511923 511943
// ФИПИ, чайные пакетики, вопрос о меньшей части (preference tea, minority): FBF164 0A894E C546FE
// ФИПИ, шары в коробке, вопрос о большей части (preference balls, majority): FA27E6 1D5F8F
// ФИПИ, шары в ящике, вопрос о меньшей части (preference balls, minority): D257B9 EE68AE 9B2F60
// ФИПИ, куры и гуси, вопрос о меньшей части (preference birds, minority): C3E952 823297 DA4C41 AE9FFC 6A58FE 7E2FC1 E406E3 634E6B BEB1D7 1901C5 A00C8C
