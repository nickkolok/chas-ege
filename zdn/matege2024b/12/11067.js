(function() {
	retryWhileError(function() {
		NAinfo.requireApiVersion(0, 2);

		let key = '11067';
		// Вопрос и формулировка — все, что есть в ФИПИ:
		// height — «Найдите высоту, опущенную на гипотенузу» (50FBF6 и ещё 4);
		// heightLength — «Найдите длину высоты, опущенной на гипотенузу этого треугольника», без чертежа (A03373);
		// hypotenuse — «Площадь … равна 540. Один из катетов равен 24. Найдите гипотенузу…» (4FE6FE и ещё 3);
		// hypotenuseNoVerbs — без «равна» и «равен»: «Площадь прямоугольного треугольника 210. Один из катетов 21» (09CFDB и ещё 3);
		// hypotenuseNoVerbsLength — то же, но «Найдите длину гипотенузы этого треугольника» (A4C078, EFD55A)
		let preference = ['height', 'heightLength', 'hypotenuse', 'hypotenuseNoVerbs', 'hypotenuseNoVerbsLength'];
		let rand = getSelectedPreferenceFromList(key, preference);
		let withVerbs = (rand == 2);

		let a = sl(1, 50);

		let triangle = new Triangle({
			lengths: {
				lengthAB: a,
				lengthBC: slKrome(a, 1, 50),
			},
			angles: {
				angle: Math.PI / 2,
			},
			supplementary: {
				calculateHeights: true,
			}
		});

		let question = (rand < 2) ? {
			text: `В прямоугольном треугольнике катеты равны $${triangle.lengthAB}$ и $${triangle.lengthBC}$. Найдите ${['высоту, опущенную на гипотенузу', 'длину высоты, опущенной на гипотенузу этого треугольника'][rand]}.`,
			answers: triangle.heightBLength,
		} : {
			text: `Площадь прямоугольного треугольника${withVerbs ? ' равна' : ''} $${triangle.area()}$. Один из катетов${withVerbs ? ' равен' : ''} $${[triangle.lengthAB, triangle.lengthBC].iz()}$. Найдите ${(rand == 4) ? 'длину гипотенузы' : 'гипотенузу'} этого треугольника.`,
			answers: triangle.lengthCA,
		};
		genAssertZ1000(question.answers);

		let points = autoScale(triangle.vertices);

		let paint1 = function(ctx) {

			ctx.translateToCenter();

			ctx.scale(1, -1);
			ctx.strokeStyle = om.secondaryBrandColors.iz();

			ctx.lineWidth = 2;
			ctx.drawFigure(points, triangle.connectionMatrix);

			ctx.strokeStyle = om.primaryBrandColors.iz();
			ctx.arcBetweenSegments(points, 20);
		};

		NAtask.setTask({
			text: ``,
			questions: [question],
			authors: ['Александра Суматохина'],
			preference: [preference],
		});

		if (rand != 1) { // в задаче как A03373 чертежа нет
			NAtask.modifiers.addCanvasIllustration({
				width: 400,
				height: 400,
				paint: paint1,
			});
		}
		NAtask.modifiers.allDecimalsToStandard(true);
	}, 2000);

})();
// https://base.mathege.ru/clones/?position=16&parent=11067
// https://base.mathege.ru/clones/?position=16&parent=10983
// ФИПИ 09CFDB 60BF62 0D9384 66198C A4C078 EFD55A 4FE6FE 9CD0D5 143DC9 F0D28B 50FBF6 3B8906 E88A15 2AFE28 E856DF A03373
