'use strict';

/** @namespace chas2.task
 * Параметры задания
 */
chas2.task = {
	/** @namespace chas2.task._
	 * Функционал, используемый только внутри модуля chas2.task
	 * @private
	 */
	_ : {
		/** @function chas2.task._.validateTask
		 * Проверить корректность объекта-задания
		 * @param {String} text текст задания
		 * @param {String} analys текст разбора задания
		 * @param {String|Number|String[]|Number[]} answers правильные ответы
		 * @param {String|Number|String[]|Number[]} wrongAnswers неправильные ответы
		 * @param {String[]} tags теги
		 * @param {Function} checkAnswer функция проверки ответа
		 * @param {Function} draw функция отрисовки
		 */
		validateTask : function(o) {
			if (chaslib.getTypeOf(o.text) != '[object String]') {
				throw TypeError('Параметр text должен быть строкой');
			}

			if (chaslib.getTypeOf(o.analys) != '[object String]') {
				throw TypeError('Параметр analys должен быть строкой');
			}

			if (o.checkAnswer != undefined && chaslib.getTypeOf(o.checkAnswer) != '[object Function]') {
				throw TypeError('Параметр checkAnswer должен быть функцией или отсутствовать');
			}

			if (o.draw != undefined && chaslib.getTypeOf(o.draw) != '[object Function]') {
				throw TypeError('Параметр draw должен быть функцией или отсутствовать');
			}

			if (o.tags != undefined && chaslib.getTypeOf(o.tags) != '[object Object]') {
				throw TypeError('Параметр tags должен быть массивом строк или отсутствовать');
			}
			if (o.tags) {
				//Следующий цикл сомнителен: for-in разве не всегда возвращает строки?
				for (var t in o.tags) {
					if (chaslib.getTypeOf(t) != '[object String]') {
						throw TypeError('Параметр tags (массив) должен содержать только строки');
					}
				}
			}
		},


		/** @function chas2.task._.normalizeTask
		 * Привести объект-задание к нормальному виду
		 * @param {String} text текст задания
		 * @param {String} analys текст разбора задания
		 * @param {String|Number|String[]|Number[]|Set} answers правильные ответы
		 * @param {String|Number|String[]|Number[]|Set} wrongAnswers неправильные ответы
		 * @param {String[]} tags теги
		 * @param {Function} checkAnswer функция проверки ответа
		 * @param {Function} draw функция отрисовки
		 */
		normalizeTask : function(o) {
			o.text = o.text || '';
			o.analys = o.analys || '';
			if (o.answers instanceof Set) {
				o.answers = Array.from(o.answers);
			}
			o.answers = chaslib.toStringsArray('answers' in o ? o.answers : []);

			if (o.wrongAnswers instanceof Set) {
				o.wrongAnswers = Array.from(o.wrongAnswers);
			}
			o.wrongAnswers = chaslib.toStringsArray((('wrongAnswers' in o) && (o.wrongAnswers !== undefined)) ? o.wrongAnswers : []);
			// Просто o.answers || [] нельзя - ноль не будет передаваться
			o.authors = chaslib.toStringsArray(o.authors || o.author || []);
			o.preference = o.preference || [];
		},


		/** @function chas2.task._.unfoldTask
		 * Развернуть вопросы в стандартный объект-задание,
		 * а именно - обработать questions и postquestion
		 * и распределить ответы из markedAnswers
		 */
		unfoldTask : function(o) {
			if (o.questions) {
				let question;
				if (Array.isArray(o.questions)) {
				    question = o.questions.iz();
				} else {
				    question = o.questions; 
				}
				if (! ('answer' in question) ){
					question.answer = question.answers;
				}
				o.text += question.text;
				o.answers = chaslib.toStringsArray(question.answer);
				//TODO: черпать o.wrongAnswers из невостребованных вопросов?
				if (question.analys) {
					o.analys += question.analys;
				}
				o.markedAnswers = question.markedAnswers;
				o.invertMarkedAnswers = question.invertMarkedAnswers;
			}
			if (o.postquestion) {
				o.text += o.postquestion;
			}
			if (o.markedAnswers) {
				for (let answer of o.markedAnswers) {
					let needsInversion = Boolean(o.invertMarkedAnswers);
					let isAnswerRight = Boolean(answer[1]) ^ needsInversion;
					[o.wrongAnswers, o.answers][Number(isAnswerRight)].push(answer[0]);
				}
			}
		},


		/** @function chas2.task._.normalizeCanvasOptions
		 * Привести опции canvas к нормальному виду
		 * @param {Number} o.width ширина canvas
		 * @param {Number} o.height высота canvas
		 * @param {String} o.style стиль canvas
		 */
		normalizeCanvasOptions : function(o) {
			o.importNonExistingFrom({
				width: 600,
				height: 400,
				style: 'float:left; margin-right:1em;',
			});
		},


		/** @function chas2.task._.normalizeCanvasOptionsDisplay
		 * Привести опции canvas к нормальному виду
		 * @param {Number} o.width ширина canvas
		 * @param {Number} o.height высота canvas
		 * @param {String} o.style стиль canvas
		 */
		normalizeCanvasOptionsDisplay : function(o) {
			o.importNonExistingFrom({
				width: 600,
				height: 400,
				style: 'float:none !important; margin-top:1em; margin-left: auto; margin-right: auto; display:block;',
			});
		},


		/** @function chas2.task._.generateCanvasTag
		 * Сгенерировать тэг canvas для иллюстрации
		 * @param {Number} o.width ширина canvas
		 * @param {Number} o.height высота canvas
		 * @param {String} o.style стиль canvas
		 * @param {Number} randomId случайный идентификатор canvas
		 */
		generateCanvasTag : function(o, randomId) {
			return '<canvas style="' + o.style + '" width="' + o.width + '" height="' + o.height + '" id="canvas' + randomId + '" data-nonce="' + Math.random() + '"></canvas>';
		},

	},


	/** @function chas2.task.setTask
	 * Установить задание
	 * @param {String} text текст задания
	 * @param {String} analys текст разбора задания
	 * @param {String|Number|String[]|Number[]|Set} answers правильные ответы
	 * @param {String|Number|String[]|Number[]|Set} wrongAnswers неправильные ответы
	 * @param {String|String[]} authors авторы шаблона
	 * @param {String[]} tags теги
	 * @param {Function} checkAnswer функция проверки ответа
	 * @param {Function} draw функция отрисовки
	 */
	setTask : function(o) {
		chas2.task._.normalizeTask(o);
		chas2.task._.unfoldTask(o);
		chas2.task._.validateTask(o);

		window.vopr.podg();
		window.vopr.txt = o.text;
		window.vopr.rsh = o.analys;
		window.vopr.ver = o.answers;
		window.vopr.nev = o.wrongAnswers;
		window.vopr.authors = o.authors;
		window.vopr.preference = o.preference;
		if (o.checkAnswer) {
			window.vopr.vrn = o.checkAnswer;
		}
		if (o.draw) {
			window.vopr.dey = o.draw;
		}

		o.forbidDecimalFractions = o.forbidDecimalFractions || chas2.task.setTask.forbidDecimalFractions;

		if(o.forbidDecimalFractions){
			let decimal = /\d+[.,]\d+/g;
			genAssert(!decimal.test(o.text), 'Текст задания содержит десятичные дроби');
			genAssert(!decimal.test(o.answers.join('__')), 'Один из ответов задания содержит десятичные дроби');
		}

		window.vopr.kat.importFrom(o.tags);

		var voprcheck = dvig.validateVopr();
		if (voprcheck) {
			chas2.Lwarn('Результат проверки вопроса:\n\t' + voprcheck);
		}
	},

	/** @function chas2.task.getTask
	 * Получить задание - то же, что setTask, только наоборот
	 */
	getTask : function() {
		var o = {
			text : window.vopr.txt,
			analys : window.vopr.rsh,
			answers : window.vopr.ver,
			wrongAnswers : window.vopr.nev,
			checkAnswer : window.vopr.vrn,
			draw : window.vopr.dey,
			tags : {},
			authors : window.vopr.authors,
			preference : window.vopr.preference,
		};
		chas2.task._.normalizeTask(o);
		chas2.task._.validateTask(o);

		o.tags.importFrom(window.vopr.kat);

		var voprcheck = dvig.validateVopr();
		if (voprcheck) {
			chas2.Lwarn('Результат проверки вопроса:\n\t' + voprcheck);
		}
		return o;
	},

	/** @function chas2.task.setCountableTask
	 * Установить задание на движке расчётных задач
	 * @param {Object[]} mainList основной массив величин
	 * @param {String} mainList[].vel: название величины
	 * @param {Number} mainList[].rod: род существительного
		0: мужской
		1: женский
		2: средний
		3: только во множественном числе
	 * @param {String} mainList[].bkv: буква, которой обозначается величина. Если её нет, не упоминается.
	 * @param {String|Number} mainList[].zna: значение величины
	 * @param {String} mainList[].nmn: размерность величины. Опять же, если не указано - лесом.
	 * @param {Number|Boolean} mainList[].nah: можно ли требовать найти величину
	 * @param {String} mainList[].pre: префикс, то есть то, что пишется перед названием величины
	 * @param {String} mainList[].utv: альтернативное величине утвердительное высказывание
	 * @param {String} mainList[].vpr: альтернативный вопрос
	 * @param {String|Number} mainList[].vin: величина в винительном падеже. Если равна 1, то именительный и винительный падежи совпадают. Если не определена, то конструкции, где нужен в. п., избегаются.
	 * @param {Object} options: дополнительные опции
	 * @param {String} options.preambula то, что пишется в вопросе перед задачей
	 * @param {String} options.conclusion то, что пишется в вопросе после задачи
	 * @param {Object} taskOptions: дополнительные опции, передаваемые setTask
	 */
	setCountableTask : function(mainList, options, taskOptions) {
		var tmpObject = svVel(mainList);
		if (options) {
			if (options.preambula) {
				tmpObject.text = options.preambula + tmpObject.text;
			}
			if (options.conclusion) {
				tmpObject.text += options.conclusion;
			}
		}
		tmpObject.importFrom(taskOptions);
		chas2.task.setTask(tmpObject);
	},


	/** @function chas2.task.setJscppTask
	 * Установить задание из кода на C++, используя JSCPP
	 * @param {String} code
	 */
	setJscppTask : function(code) {

		var input = '';
		var output = '';
		var config = {
			stdio: {
				write: function(s) {
					output += s;
				}
			}
		};
		var exitCode = JSCPP.run(code, input, config);
		//В переменной output хранится всё, что отправлялось на cout

		chas2.task.setHumanReadableTask(output);
	},


	/** @function chas2.task.setHumanReadableTask
	 * Установить задание из человекочитаемого формата
	 * @param {String} output
	 */
	setHumanReadableTask : function(output) {
		var parsedOptions = output.parseHumanReadableToJSON();
		if (parsedOptions[0]) {
			parsedOptions['Задание'] = 'Необходимо указать ключевые слова! <br/> Текущий вывод: ' +
			                            output.vTag('pre') + '<br/>' + (parsedOptions['Задание'] || ' ');
		}
		chas2.task.setTask({
			text: parsedOptions['Задание'],
			answers: parsedOptions['Ответ'],
			analys: parsedOptions['Решение'],
		});
	},


	/** @function NApi.task.setEquationTask
	 * Составить задание типа 'уравнение'
	 * @param {Array} o.parts части уравнения (левая и правая)
	 * @param {String} o.handleMultipleRoots способ обработки случая, когда корней два или более
	 * @param {Boolean} o.forceMultipleRoots выводить вопрос вида "..., если корней несколько", даже если корень один
	 * @param {String} o.customPreamble фраза на замену "Найдите корень уравнения"
	 * @param {Number|String|Number[]|String[]} o.roots корни уравнения
	 * @param {Boolean} o.enablePartsExchange можно ли менять части уравнения местами?
	 * @param {Boolean} o.filterWholeRoots отобрать ли только целые корни?
	 * @param {Boolean[]} o.enablePartsSubtraction можно ли вычитать эту часть уравнения из другой?
	 * @param {Boolean[]} o.enablePartsDivision можно ли делить на эту часть уравнения?
	 * @param {String[]} o.wrapper обёртка для частей - иногда возникает
	 * @param {Object} taskOptions - то, что будет передано setTask (тэги, решение и т. д.)
	 */
	setEquationTask : function(o, taskOptions) {
		function exchangeParts() {
			//Функция обмена частей уравнения местами. Если, конечно, можно!
			if (o.enablePartsExchange == 0) {
				return;
			}
			o.parts.reverse();
			o.enablePartsSubtraction.reverse();
			o.enablePartsDivision.reverse();
		}
		//Приводим необязательные параметры к массивам
		(o.enablePartsSubtraction != undefined) || (o.enablePartsSubtraction == 0);
		(o.enablePartsDivision != undefined) || (o.enablePartsDivision == 1);
		o.enablePartsSubtraction = chaslib.toArray(o.enablePartsSubtraction, 2);
		o.enablePartsDivision = chaslib.toArray(o.enablePartsDivision, 2);

		//Заводим taskOptions, если он не указан
		if (taskOptions === undefined) {
			taskOptions = {};
		}
		
		taskOptions.preference = (o.preference || []);

		//Применяем обёртку - ДО преобразований
		if (o.wrapper) {
			o.parts[0] = o.wrapper[0] + o.parts[0] + o.wrapper[1];
			o.parts[1] = o.wrapper[0] + o.parts[1] + o.wrapper[1];
		}

		if (sl1()) {
			//Случайным образом меняем части местами
			exchangeParts();
		}
		//Если среди частей уравнения есть голое число и не указано иное, то число всегда справа
		if (('' + o.parts[0]).isNumeric() && !('' + o.parts[1]).isNumeric() && o.enablePartsExchange != 1) {
			exchangeParts();
			o.enablePartsExchange = 0;
		}
		//Если справа ноль - делить нельзя, вычитать - только ставить минус
		if (o.parts[1] == 0) {
			//Если можно и есть на то воля случая, перед левой частью ставим минус
			if (o.enablePartsSubtraction[0] && !sl(3)) {
				o.parts[0] = '-' + o.parts[0];
			}
			//Делить нельзя!
			o.enablePartsDivision = [0, 0];
			//Вычитать тоже больше нельзя
			o.enablePartsSubtraction = [0, 0];
		} else if (o.enablePartsSubtraction[0] && o.enablePartsSubtraction[1] && !sl(4)) {
			//Если можно вычитать обе части, то с вероятностью 1/5 ставим перед обоими минус
			o.parts[0] = '-' + o.parts[0];
			o.parts[1] = '-' + o.parts[1];
		} else if (o.enablePartsSubtraction[0] && !sl(3)) {
			//Если можно, вычитаем левую часть из правой
			o.parts[0] = o.parts[1] + '-' + o.parts[0];
			o.parts[1] = 0;
		} else if (o.enablePartsSubtraction[1] && !sl(3)) {
			//Или правую из левой...
			o.parts[0] = o.parts[0] + '-' + o.parts[1];
			o.parts[1] = 0;
		} else if (o.enablePartsDivision[0] && o.enablePartsDivision[1] && !sl(4)) {
			//Если можно делить на обе части, то с вероятностью 1/5 ставим обе в знаменатель
			var numerator = sl(1, 99).pm();
			o.parts[0] = numerator.texfrac(o.parts[0]);
			o.parts[1] = numerator.texfrac(o.parts[1]);
		} else if (o.enablePartsDivision[0] && !sl(3)) {
			//Если можно, правую часть на левую
			o.parts[0] = o.parts[1].frac(o.parts[0]);
			o.parts[1] = 1;
		} else if (o.enablePartsDivision[1] && !sl(3)) {
			//Или, опять же, наоборот
			o.parts[0] = o.parts[0].frac(o.parts[1]);
			o.parts[1] = 1;
		}
		//Если ничего из вышеперечисленного не получилось - стало быть, не судьба!

		//Теперь разбираемся с корнями

		o.roots = chaslib.toArray(o.roots, 1);

		if (o.filterWholeRoots) {
			//Если нужно, отбираем целые корни
			var wholeRoots = [];
			for (var i = 0; i < o.roots.length; i++) {
				if (('' + o.roots[i]).isNumeric() && (1 * o.roots[i]).isZ()) {
					wholeRoots.push(o.roots[i]);
				}
			}
			o.roots = wholeRoots;
		}
		//Если множество корней пусто - ошибка!
		if (o.roots.length == 0) {
			throw new Error('Множество корней уравнения не должно быть пусто');
		}

		var multipleRoots = (o.roots.length > 1) || o.forceMultipleRoots;
		o.roots = o.roots.sortDelDubl();

		var notListVariants = ['sum', 'production', 'min', 'max'];
		if (o.handleMultipleRoots == 'random') {
			o.handleMultipleRoots = ['list'].concat(notListVariants).iz();
		} else if (o.handleMultipleRoots == 'randomExceptList') {
			o.handleMultipleRoots = notListVariants.iz();
		}
		var multipleRootsPhrase = '';
		switch (o.handleMultipleRoots) {
			default:
			case 'sum':
				taskOptions.answers = o.roots.sum();
				multipleRootsPhrase = 'их сумму';
			break;
			case 'production':
				taskOptions.answers = o.roots.production();
				multipleRootsPhrase = 'их произведение';
			break;
			case 'min':
				taskOptions.answers = o.roots.minE();
				multipleRootsPhrase = 'меньший из них';
			break;
			case 'max':
				taskOptions.answers = o.roots.maxE();
				multipleRootsPhrase = 'больший из них';
			break;
			case 'any':
				taskOptions.answers = o.roots;
				multipleRootsPhrase = 'любой из них';
			break;
			case 'list':
				taskOptions.answers = o.roots.join(';');
				multipleRootsPhrase = 'перечислите их через точку с запятой (;) в любом порядке';
				taskOptions.checkAnswer = vopr.vrn_list;
			break;
		}

		var preamble = o.customPreamble || 'Найдите корень уравнения';


		taskOptions.text = preamble + ' $$' + o.parts[0].plusminus() + '=' + o.parts[1].plusminus() + '$$' +
			' В ответе укажите только целый корень. '.esli(o.filterWholeRoots) +
			//При желании форсированно вызвать обработку нескольких корней - просто указать два одинаковых корня
			(' Если ' + 'таких '.esli(o.filterWholeRoots) + 'корней несколько, в ответе укажите ' + multipleRootsPhrase + '.').
				esli(multipleRoots);

		//Наконец, устанавливаем задание
		chas2.task.setTask(taskOptions);
		//И на всякий случай
		chas2.task.modifiers.beautifyAlgebraicNotation();
	},


	/** @function NApi.task.setAdditiveEquationTask
	 * Составить задание типа 'уравнение, имеющее в основе сложение'
	 * @param {Array} o.parts части уравнения (слагаемые, как будто справа 0)
	 * @param {String} o.handleMultipleRoots способ обработки случая, когда корней два или более
	 * @param {Number|String|Number[]|String[]} o.roots корни уравнения
	 * @param {Boolean} o.filterWholeRoots отобрать ли только целые корни?
	 * @param {Boolean[]} o.enablePartsDivision можно ли делить на эту часть уравнения?
	 * @param {String[]} o.wrapper обёртка для частей - иногда возникает
	 * @param {Object} taskOptions - то, что будет передано setTask (тэги, решение и т. д.)
	 */
	setAdditiveEquationTask : function(o, taskOptions) {
		//Сами всё, что нужно, вычтем!
		o.enablePartsSubtraction = 0;

		o.parts = o.parts.shuffle();
		var leftCount = sl(1, o.parts.length);
		var left = o.parts.splice(0, leftCount);
		var right = o.parts.length ? o.parts : ['0'];
		//Ставим минусы в левой части
		for (var i = 0; i < left.length; i++) {
			left[i] = '-' + left[i];
		}
		// Если справа хоть что-то осталось, то левую и правую часть можно менять местами
		// (если это было изначально разрешено).
		// Иначе слева от знака равенства получится одинокий нуль, что нехорошо.
		o.enablePartsExchange = o.enablePartsExchange && o.parts.length;
		o.parts = [left.slag(), right.slag()];
		chas2.task.setEquationTask(o, taskOptions);
	},

	/** @function NApi.task.setTaskWithGraphOfFunctionDerivative
	 * Задание по рисунку: график функции y = f(x) или её производной y = f'(x),
	 * построенный случайным сплайном (createSpline из lib/math_functions.js).
	 * Ответ вычисляется по построенному графику; задача отбраковывается (genAssert),
	 * если ответ нельзя однозначно прочитать с рисунка, — поэтому функцию вызывают
	 * внутри retryWhileError.
	 * Правило чтения: особенность графика (корень, экстремум) ближе 0,2 к целой точке
	 * считается лежащей в ней; дальше 0,3 — нецелой; промежуточное отбраковывается.
	 *
	 * @param {String} o.type 'function' — нарисован график f(x); 'derivative' — график f'(x)
	 * @param {Boolean} [o.definedOnInterval=true] писать «определённой на интервале (minX; maxX)»
	 *   и рисовать выколотые концы графика
	 * @param {Object} o.boundariesOfGraph границы графика: {minX, maxX, minY, maxY, stepForX = 3, stepForY = 1};
	 *   minX, maxX — концы интервала определения; minY, maxY — график не выходит за них;
	 *   stepForX — шаг узлов сплайна по x (узлы через stepForX / 2: чем больше, тем реже экстремумы);
	 *   stepForY — шаг случайных значений в узлах
	 * @param {Object} o.canvasSettings настройки рисунка (обязателен, можно {}):
	 *   {height = 400, width = 500, scale = 20, step = 0.01, font, lineWidth = 0.1, lineDash = [4, 2],
	 *   singleSegmentX = 1, singleSegmentY = 1, monotoneFunction = false, markedPoints};
	 *   monotoneFunction — строить монотонную функцию;
	 *   markedPoints — отмеченные точки для main: 'marked_points':
	 *   {type: 'symbol' (подписи x₁, x₂, …) | 'number' (подписи числами), step = 2 — шаг между точками,
	 *   numberOfPoints: {min, max}, fontMarkedPoints, lineWidthMarkedPoints}; по умолчанию type выбирается случайно
	 * @param {Object} o.questionsF вопрос: {main, conditions, variants};
	 *   conditions и variants — непустые массивы, из каждого берётся случайный элемент.
	 *   main — что ищется: 'integer_points' (точки: сумма, произведение, количество, наибольшая, наименьшая),
	 *   'point' (одна точка), 'interval' (длина интервала), 'marked_points' (среди отмеченных точек).
	 *   Допустимые сочетания type, main, conditions и variants перечислены в начале функции
	 *   (константа supported); неподдерживаемое сочетание — Error.
	 *   variants: 'sum', 'production', 'number', 'largest', 'smallest' — для множества точек;
	 *   'empty' — найти точку; 'abscissa' — найти абсциссу точки;
	 *   'smallest_value', 'largest_value' — точка наименьшего (наибольшего) значения на отрезке;
	 *   для 'interval' — 'largest', 'smallest' (длина наибольшего или наименьшего из промежутков).
	 *   Для conditions 'derivative_is_largest' и 'derivative_is_smallest' нужны markedPoints.type: 'number'
	 * @param {Object} [o.numberOfExtremes={min: 0, max: 1000}] сколько экстремумов у нарисованного графика
	 * @param {Object} [o.numberOfRoots={min: 0, max: 1000}] сколько нулей у нарисованного графика
	 * @param {Number} [o.minimumDifferenceBetweenExtremes=1] наименьшая разность значений соседних экстремумов
	 *   нарисованного графика (и крайних экстремумов со значениями на концах)
	 * @param {Object} [o.extremumsIsInteger={int: 'no_matter', tolerance: 0.2}] абсциссы экстремумов нарисованного
	 *   графика: int: 'yes' — отличаются от целого не более чем на tolerance, 'no' — не менее, 'no_matter' — любые
	 * @param {Object} [o.rootsIsInteger={int: 'no_matter', tolerance: 0.2}] то же для нулей нарисованного графика
	 * @param {Number} [o.derivativeScale=2] множитель графика производной (type: 'derivative'): по умолчанию
	 *   рисуется удвоенная производная сплайна, чтобы график был выше; на ответы не влияет
	 * @param {Array} [o.preference] передаётся в setTask, как и остальные поля o (authors и т. п.)
	 * @throws {Error} если не задан boundariesOfGraph, canvasSettings или questionsF, пусты conditions
	 *   или variants, или сочетание настроек не поддерживается
	 */
	setTaskWithGraphOfFunctionDerivative: function (o) {
		// Без этих объектов деструктуризация ниже падала с непонятным TypeError
		if (!o || typeof o !== 'object') {
			throw new Error('setTaskWithGraphOfFunctionDerivative: не передан объект настроек');
		}
		['boundariesOfGraph', 'canvasSettings', 'questionsF'].forEach((name) => {
			if (!o[name] || typeof o[name] !== 'object') {
				throw new Error('Не задан ' + name + ': укажите объект настроек (для canvasSettings можно пустой {})');
			}
		});
		let { type,
			definedOnInterval = true,
			boundariesOfGraph: { minX, maxX, minY, maxY, stepForX = 3, stepForY = 1 },
			canvasSettings: { step = 0.01, scale = 20, height = 400, width = 500, font = "14px liberation_sans", lineWidth = 0.1, lineDash = [4, 2], singleSegmentX = 1, singleSegmentY = 1, monotoneFunction = false,
				markedPoints = { type: ['symbol', 'number'].iz(), step: 2, fontMarkedPoints: "16px liberation_sans", lineWidthMarkedPoints: 0.1, numberOfPoints: { min: 4, max: 10 }, } },
			questionsF: { main, variants, conditions },
			numberOfExtremes = { min: 0, max: 1000 },
			numberOfRoots = { min: 0, max: 1000 },
			minimumDifferenceBetweenExtremes = 1,
			extremumsIsInteger = { int: 'no_matter', tolerance: 0.2 },
			rootsIsInteger = { int: 'no_matter', tolerance: 0.2 },
			derivativeScale = 2, } = o;

		// Списков по умолчанию нет: допустимые conditions зависят от type и main,
		// а допустимые variants — от main и conditions, и общего списка, годного
		// для всех сочетаний, не существует. Прежние умолчания содержали значения,
		// которые функция не поддерживает; к тому же при пропущенном списке до них
		// не доходило — раньше падал вызов .iz() у undefined.
		if (!Array.isArray(conditions) || !conditions.length) {
			throw new Error('Не заданы questionsF.conditions: укажите непустой массив');
		}
		if (!Array.isArray(variants) || !variants.length) {
			throw new Error('Не заданы questionsF.variants: укажите непустой массив');
		}
		conditions = conditions.iz();
		variants = variants.iz();

		// Поддерживаемые сочетания: type → main → conditions → допустимые variants.
		// Остальные сочетания либо давали неверный ответ (например, сумму нецелых
		// абсцисс), либо нескладный текст («Найдите точек…»), либо падали на каждой
		// попытке, так что retryWhileError лишь исчерпывал попытки.
		const anyAggregate = ['sum', 'production', 'number', 'largest', 'smallest'];
		const countOrExtreme = ['number', 'largest', 'smallest'];
		const largestOrSmallest = ['largest', 'smallest'];
		const signConditions = ['derivative_is_positive', 'derivative_is_negative', 'function_is_positive', 'function_is_negative',
			'function_is_increasing', 'function_is_decreasing'];
		const monotonicityConditions = ['function_is_increasing', 'function_is_decreasing'];
		const pointSetConditions = ['extreme_points', 'minimum_points', 'maximum_points',
			'extreme_points_on_the_segment', 'minimum_points_on_the_segment', 'maximum_points_on_the_segment'];
		const supported = {
			function: {
				integer_points: [
					[signConditions, anyAggregate],
					[pointSetConditions, anyAggregate],
					[['derivative_is_zero', 'tangent_to_graph_abscissa', 'tangent_to_graph_const',
						'solutions_equation', 'solutions_equation_on_the_segment'], anyAggregate],
				],
				marked_points: [
					[signConditions, countOrExtreme],
					[['derivative_is_largest', 'derivative_is_smallest'], ['empty']],
				],
				point: [
					[['minimum_point_on_the_segment', 'maximum_point_on_the_segment', 'derivative_is_zero_on_the_segment',
						'solution_equation_on_the_segment', 'solution_equation'], ['empty']],
					[['derivative_is_zero', 'tangent_to_graph_abscissa', 'tangent_to_graph_const'], ['abscissa']],
				],
				interval: [
					[signConditions, largestOrSmallest],
				],
			},
			derivative: {
				integer_points: [
					[monotonicityConditions, anyAggregate],
					[pointSetConditions, anyAggregate],
					[['tangent_to_graph_abscissa', 'tangent_to_graph_const'], anyAggregate],
					// абсциссы точек касания нецелые: о них можно спросить только количество
					[['tangent_to_graph_equation'], ['number']],
				],
				marked_points: [
					[monotonicityConditions, countOrExtreme],
				],
				point: [
					[['value_on_the_segment', 'value_on_the_segment_with_ends'], ['smallest_value', 'largest_value']],
					[['extreme_point', 'minimum_point', 'maximum_point',
						'extreme_point_on_the_segment', 'minimum_point_on_the_segment', 'maximum_point_on_the_segment'], ['empty']],
					[['tangent_to_graph_abscissa', 'tangent_to_graph_const', 'tangent_to_graph_equation'], ['abscissa']],
				],
				interval: [
					[monotonicityConditions, largestOrSmallest],
				],
			},
		};
		const isSupported = ((supported[type] || {})[main] || [])
			.some(([conditionList, variantList]) => conditionList.includes(conditions) && variantList.includes(variants));
		if (!isSupported) {
			throw new Error('Сочетание не поддерживается: type: ' + type + ', main: ' + main +
				', conditions: ' + conditions + ', variants: ' + variants);
		}
		// Ответ на вопрос о производной в отмеченных точках — сама точка: на рисунке она должна быть подписана числом
		if (main === 'marked_points' && (conditions === 'derivative_is_largest' || conditions === 'derivative_is_smallest') &&
			markedPoints.type !== 'number') {
			throw new Error('Для conditions: ' + conditions + ' нужны отмеченные точки с числами: markedPoints.type: \'number\'');
		}
		let answer;

		let task = o.clone();

		let { func, painFunc } = createSpline({
			type: type,
			minX: minX,
			maxX: maxX,
			minY: minY,
			maxY: maxY,
			extremumsIsInteger: extremumsIsInteger,
			rootsIsInteger: rootsIsInteger,
			stepForX: stepForX,
			stepForY: stepForY,
			numberOfExtremes: numberOfExtremes,
			numberOfRoots: numberOfRoots,
			minimumDifferenceBetweenExtremes: minimumDifferenceBetweenExtremes,
			monotoneFunction: monotoneFunction,
			derivativeScale: derivativeScale,
		});

		let points = [];
		if (main === 'marked_points') {
			const epsilon = sl(stepForX * 0.1, stepForX * 0.5, 0.1);
			// Абсциссы считаются по номеру точки и округляются: при сложении шагов
			// накапливалась ошибка, и получалось -2.1999999999999993 вместо -2.2
			for (let k = 0; minX + epsilon + k * markedPoints.step <= maxX - epsilon; k++) {
				let x = Math.round((minX + epsilon + k * markedPoints.step) * 1e6) / 1e6;
				let farFromAxisLabels = (painFunc(x) > 0 && Math.abs(x) > 2) || (painFunc(x) < 0 && Math.abs(x) > 1);
				if (farFromAxisLabels && !isCloseToInteger(x, 0.3)) {
					points.push(x);
				}
			}
			genAssert(points.length >= markedPoints.numberOfPoints.min, 'Минимальное количество отмеченных точек ' + markedPoints.numberOfPoints.min);
			genAssert(points.length <= markedPoints.numberOfPoints.max, 'Максимальное количество отмеченных точек ' + markedPoints.numberOfPoints.max);
		}

		let paint = paintSpline({
			func: painFunc,
			minX: minX,
			maxX: maxX,
			minY: minY,
			maxY: maxY,
			scale: scale,
			step: step,
			height: height,
			width: width,
			font: font,
			lineWidth: lineWidth,
			lineDash: lineDash,
			singleSegmentX: singleSegmentX,
			singleSegmentY: singleSegmentY,
			points: points,
			markedPoints: markedPoints,
			definedOnInterval: definedOnInterval
		});

		const functionFx = 'функция $f(x)$';
		const functionsFx = 'функции $f(x)$';
		const derivativeOfFx = 'производная ' + functionsFx;

		task.text = ['На рисунке изображён график'];
		switch (type) {
			case 'function':
				task.text.push('функции $y=f(x)$');
				break;
			case 'derivative':
				task.text.push(`$y=f\'(x)$ — производной ${functionsFx}`);
				break;
			default:
				throw new Error('Не выбран тип задания. Укажите type.');
		}

		if (definedOnInterval) {
			task.text[task.text.length - 1] += ','
			task.text.push('определённой на интервале $(' + minX + ';' + maxX + ')$');
		}
		task.text[task.text.length - 1] += '.';


		switch (conditions) {
			case 'value_on_the_segment':
			case 'value_on_the_segment_with_ends':
				switch (variants) {
					case 'largest_value':
					case 'smallest_value':
						task.text.push('В какой точке отрезка');
						break;
				}
				break;
			default:
				task.text.push(['Найдите', 'Определите'].iz());
				break;
		}

		let find = '';
		let segmentOfPoint = '';
		let deriv;
		let subSegment = getRandomSubSegment(minX + 1, maxX - 1, stepForX);
		// Единое правило для особенностей графика (точек экстремума и корней).
		// Особенность либо лежит в целой точке с точностью nearInteger — тогда она
		// считается ровно этой точкой, — либо отстоит от целой точки, с которой её
		// можно спутать, не меньше чем на farFromInteger. Всё промежуточное на
		// рисунке не различить, и такая задача отбраковывается.
		const nearInteger = 0.2;
		const farFromInteger = 0.3;
		const tooCloseMessage = 'Особенность графика слишком близко к целой точке, но не в ней';
		// Граница промежутка: целая, если рядом с целой точкой, иначе обязана быть далеко от неё
		const snapBoundary = (x) => {
			if (x === minX || x === maxX) {
				return x;
			}
			if (isCloseToInteger(x, nearInteger)) {
				return Math.round(x);
			}
			genAssert(Math.abs(x - Math.round(x)) >= farFromInteger, tooCloseMessage);
			return x;
		};
		// Точка, которая идёт в ответ как целое число
		const roundToInteger = (x) => {
			genAssert(isCloseToInteger(x, nearInteger), 'Точка не лежит в целой точке');
			return Math.round(x);
		};
		// Точки из allPoints, лежащие на отрезке subSegment
		const pointsOnSegment = (allPoints) => {
			let onSegment = allPoints.filter((x) => {
				if (isCloseToInteger(x, nearInteger)) {
					x = Math.round(x);
				} else {
					// Не в целой точке: рядом с концом отрезка её положение не определить
					genAssert(Math.abs(x - subSegment[0]) >= farFromInteger && Math.abs(x - subSegment[1]) >= farFromInteger, tooCloseMessage);
				}
				return x >= subSegment[0] && x <= subSegment[1];
			});
			genAssertNonempty(onSegment, 'На отрезке нет искомых точек');
			return onSegment;
		};
		switch (type) {
			case 'function':
				switch (conditions) {
					case 'derivative_is_positive':
						find = `${derivativeOfFx} положительна`;
						answer = findIncreasingIntervals(func, minX, maxX);
						//task.analys = 'Интервалы, где производная функции положительна:'
						break;
					case 'derivative_is_negative':
						find = `${derivativeOfFx} отрицательна`;
						//task.analys = 'Интервалы, где производная функции отрицательна:'
						answer = findDecreasingIntervals(func, minX, maxX);
						break;
					case 'derivative_is_largest':
						find = `${derivativeOfFx} принимает наибольшее значение`;
						// Это удвоенная производная: разность делится на 0,001, а не на 0,002.
						// Так же удвоен и график производной в createSpline — видимо, чтобы он
						// был выше и лучше читался. Здесь значения только сравниваются между
						// собой, так что множитель на ответ не влияет; порог 1 в проверке ниже
						// соответствует разнице настоящих производных в 0,5.
						deriv = points.map((x) => 1000 * (func(x + 0.001) - func(x - 0.001)));
						genAssert(isDistinctByTolerance(deriv, 1), 'Значения производных в точках отличаются менее чем на ' + 0.5);
						answer = points[deriv.max()];
						break;
					case 'derivative_is_smallest':
						find = `${derivativeOfFx} принимает наименьшее значение`;
						deriv = points.map((x) => 1000 * (func(x + 0.001) - func(x - 0.001)));
						genAssert(isDistinctByTolerance(deriv, 1), 'Значения производных в точках отличаются менее чем на ' + 0.5);
						answer = points[deriv.min()];
						break;
					case 'tangent_to_graph_abscissa':
						find = `касательная к графику ${functionsFx} параллельна оси абсцисс или совпадает с ней`;
						//task.analys = 'Точки экстремума:'
						answer = extremumsX(func, minX, maxX);
						break;
					case 'tangent_to_graph_const':
						find = `касательная к графику ${functionsFx} параллельна прямой $y=${slKrome((c) => Math.abs(c) < 1e-9, -20, 20, 0.1)}$ или совпадает с ней`;
						//task.analys = 'Точки экстремума:'
						answer = extremumsX(func, minX, maxX);
						break;
					case 'derivative_is_zero':
						find = `${derivativeOfFx} равна нулю`;
						//task.analys = 'Точки экстремума:'
						answer = extremumsX(func, minX, maxX);
						break;
					case 'solutions_equation':
						find = 'решений уравнения $f\'(x)=0$';
						//task.analys = 'Точки экстремума:'
						answer = extremumsX(func, minX, maxX);
						break;
					case 'solution_equation':
						find = 'решение уравнения $f\'(x)=0$';
						//task.analys = 'Точки экстремума:'
						answer = extremumsX(func, minX, maxX);
						break;
					case 'extreme_points':
						find = `экстремума ${functionsFx}`;
						//task.analys = 'Точки экстремума:'
						answer = extremumsX(func, minX, maxX);
						break;
					case 'minimum_points':
						find = `минимума ${functionsFx}`;
						//task.analys = 'Точки минимума:'
						answer = minimumsX(func, minX, maxX);
						break;
					case 'maximum_points':
						find = `максимума ${functionsFx}`;
						//task.analys = 'Точки максимума:'
						answer = maximumsX(func, minX, maxX);
						break;
					case 'function_is_positive':
						find = 'функция положительна';
						//task.analys = 'Интервалы, где функции положительна:'
						answer = findPositiveIntervals(func, minX, maxX);
						break;
					case 'function_is_negative':
						find = 'функция отрицательна';
						//task.analys = 'Интервалы, где функции отрицательна:'
						answer = findNegativeIntervals(func, minX, maxX);
						break;
					case 'function_is_increasing':
						find = `${functionFx} возрастает`;
						//task.analys = 'Интервалы, где функция возрастает:'
						answer = findIncreasingIntervals(func, minX, maxX);
						break;
					case 'function_is_decreasing':
						find = `${functionFx} убывает`;
						//task.analys = 'Интервалы, где функция убывает:'
						answer = findDecreasingIntervals(func, minX, maxX);
						break;
					case 'extreme_points_on_the_segment':
						find = `экстремума ${functionsFx}, принадлежащих отрезку $[${subSegment[0]};${subSegment[1]}]$`;
						//task.analys = 'Точки экстремума на отрезке $[' + subSegment[0] + ';' + subSegment[1] + ']$:'
						answer = pointsOnSegment(extremumsX(func, minX, maxX));
						break;
					case 'minimum_points_on_the_segment':
						find = `минимума ${functionsFx}, принадлежащих отрезку $[${subSegment[0]};${subSegment[1]}]$`;
						//task.analys = 'Точки минимума на отрезке $[' + subSegment[0] + ';' + subSegment[1] + ']$:'
						answer = pointsOnSegment(minimumsX(func, minX, maxX));
						break;
					case 'maximum_points_on_the_segment':
						find = `максимума ${functionsFx}, принадлежащих отрезку $[${subSegment[0]};${subSegment[1]}]$`;
						//task.analys = 'Точки максимума на отрезке $[' + subSegment[0] + ';' + subSegment[1] + ']$:'
						answer = pointsOnSegment(maximumsX(func, minX, maxX));
						break;
					case 'minimum_point_on_the_segment':
						// Отрезки строятся так же, как в ветке для графика производной;
						// ответ — массив из одной точки, как там же
						answer = transformExtremumsToIntervals(func, minX, maxX, true).intIntervalsMinimums;
						genAssertNonempty(answer, 'Нет точки минимума, для которой строится отрезок');
						answer = answer.iz();
						genAssert(answer.leftEnd != answer.rightEnd, 'Начало и конец отрезка совпали');
						find = `минимума ${functionsFx}, принадлежащую отрезку $[${answer.leftEnd};${answer.rightEnd}]$`;
						answer = [roundToInteger(answer.ext)];
						break;
					case 'maximum_point_on_the_segment':
						answer = transformExtremumsToIntervals(func, minX, maxX, true).intIntervalsMaximums;
						genAssertNonempty(answer, 'Нет точки максимума, для которой строится отрезок');
						answer = answer.iz();
						genAssert(answer.leftEnd != answer.rightEnd, 'Начало и конец отрезка совпали');
						find = `максимума ${functionsFx}, принадлежащую отрезку $[${answer.leftEnd};${answer.rightEnd}]$`;
						answer = [roundToInteger(answer.ext)];
						break;
					case 'derivative_is_zero_on_the_segment':
						// Как в solution_equation_on_the_segment: точка экстремума не совпадает с концом отрезка
						answer = transformExtremumsToIntervals(func, minX, maxX, true);
						answer = [answer.intIntervalsMinimums.iz(), answer.intIntervalsMaximums.iz()].iz();
						genAssert(answer.leftEnd != answer.rightEnd, 'Начало и конец отрезка совпали');
						// «Найдите точку отрезка [a;b], в которой производная функции f(x) равна нулю»
						segmentOfPoint = `$[${answer.leftEnd.floor()};${answer.rightEnd.ceil()}]$`;
						find = `${derivativeOfFx} равна нулю`;
						//task.analys = 'Точки экстремума:'
						answer = [roundToInteger(answer.ext)];
						break;
					case 'solutions_equation_on_the_segment':
						find = `решений уравнения $f\'(x)=0$, принадлежащих отрезку $[${subSegment[0]};${subSegment[1]}]$`;
						//task.analys = 'Точки экстремума:'
						answer = pointsOnSegment(extremumsX(func, minX, maxX));
						break;
					case 'solution_equation_on_the_segment':
						answer = transformExtremumsToIntervals(func, minX, maxX, true);
						answer = [answer.intIntervalsMinimums.iz(), answer.intIntervalsMaximums.iz()].iz();
						genAssert(answer.leftEnd != answer.rightEnd, 'Начало и конец отрезка совпали');
						find = `решение уравнения $f\'(x)=0$, принадлежащее отрезку $[${answer.leftEnd.floor()};${answer.rightEnd.ceil()}]$`;
						answer = [roundToInteger(answer.ext)];
						//task.analys = 'Точки экстремума:'
						break;
					default:
						throw new Error('conditions: ' + conditions + ' не найдено');
				}
				break;
			case 'derivative':
				switch (conditions) {
					case 'value_on_the_segment':
						answer = transformExtremumsToIntervals(func, minX, maxX);
						break;
					case 'value_on_the_segment_with_ends':
						answer = findIntervalsOfIncreaseAndDecrease(func, minX, maxX);
						break;
					case 'extreme_points':
						find = `экстремума ${functionsFx}`;
						//task.analys = 'Точки экстремума:'
						answer = extremumsX(func, minX, maxX);
						break;
					case 'minimum_points':
						find = `минимума ${functionsFx}`;
						//task.analys = 'Точки минимума:'
						answer = minimumsX(func, minX, maxX);
						break;
					case 'maximum_points':
						find = `максимума ${functionsFx}`;
						//task.analys = 'Точки максимума:'
						answer = maximumsX(func, minX, maxX);
						break;
					case 'extreme_point':
						find = `экстремума ${functionsFx}`;
						//task.analys = 'Точки экстремума:'
						answer = extremumsX(func, minX, maxX);
						break;
					case 'minimum_point':
						find = `минимума ${functionsFx}`;
						//task.analys = 'Точки минимума:'
						answer = minimumsX(func, minX, maxX);
						break;
					case 'maximum_point':
						find = `максимума ${functionsFx}`;
						//task.analys = 'Точки максимума:'
						answer = maximumsX(func, minX, maxX);
						break;
					case 'extreme_points_on_the_segment':
						find = `экстремума ${functionsFx}, принадлежащих отрезку $[${subSegment[0]};${subSegment[1]}]$`;
						//task.analys = 'Точки экстремума на отрезке $[' + subSegment[0] + ';' + subSegment[1] + ']$:'
						answer = pointsOnSegment(extremumsX(func, minX, maxX));
						break;
					case 'minimum_points_on_the_segment':
						find = `минимума ${functionsFx}, принадлежащих отрезку $[${subSegment[0]};${subSegment[1]}]$`;
						//task.analys = 'Точки минимума на отрезке $[' + subSegment[0] + ';' + subSegment[1] + ']$:'
						answer = pointsOnSegment(minimumsX(func, minX, maxX));
						break;
					case 'maximum_points_on_the_segment':
						find = `максимума ${functionsFx}, принадлежащих отрезку $[${subSegment[0]};${subSegment[1]}]$`;
						//task.analys = 'Точки максимума на отрезке $[' + subSegment[0] + ';' + subSegment[1] + ']$:'
						answer = pointsOnSegment(maximumsX(func, minX, maxX));
						break;
					case 'extreme_point_on_the_segment':
						answer = transformExtremumsToIntervals(func, minX, maxX, true)
						answer = [answer.intIntervalsMinimums.iz(), answer.intIntervalsMaximums.iz()].iz();
						genAssert(answer.leftEnd != answer.rightEnd, 'Начало и конец отрезка совпали');
						find = `экстремума ${functionsFx}, принадлежащую отрезку $[${answer.leftEnd};${answer.rightEnd}]$`;
						answer = [roundToInteger(answer.ext)];
						break;
					case 'minimum_point_on_the_segment':
						answer = transformExtremumsToIntervals(func, minX, maxX, true)
						answer = answer.intIntervalsMinimums.iz();
						genAssert(answer.leftEnd != answer.rightEnd, 'Начало и конец отрезка совпали');
						find = `минимума ${functionsFx}, принадлежащую отрезку $[${answer.leftEnd};${answer.rightEnd}]$`;
						answer = [roundToInteger(answer.ext)];
						break;
					case 'maximum_point_on_the_segment':
						answer = transformExtremumsToIntervals(func, minX, maxX, true)
						answer = answer.intIntervalsMaximums.iz();
						genAssert(answer.leftEnd != answer.rightEnd, 'Начало и конец отрезка совпали');
						find = `максимума ${functionsFx}, принадлежащую отрезку $[${answer.leftEnd};${answer.rightEnd}]$`;
						answer = [roundToInteger(answer.ext)];
						break;
					case 'function_is_increasing':
						find = `${functionFx} возрастает`;
						//task.analys = 'Интервалы, где функция возрастает:'
						answer = findIncreasingIntervals(func, minX, maxX);
						break;
					case 'function_is_decreasing':
						find = `${functionFx} убывает`;
						//task.analys = 'Интервалы, где функция убывает:'
						answer = findDecreasingIntervals(func, minX, maxX);
						break;
					case 'tangent_to_graph_const':
						find = `касательная к графику ${functionsFx} параллельна прямой $y=${slKrome((c) => Math.abs(c) < 1e-9, -20, 20, 0.1)}$ или совпадает с ней`;
						//task.analys = 'Точки экстремума:'
						answer = extremumsX(func, minX, maxX);
						break;
					case 'tangent_to_graph_abscissa':
						answer = extremumsX(func, minX, maxX);
						find = `касательная к графику ${functionsFx} параллельна оси абсцисс или совпадает с ней`;
						break;
					case 'tangent_to_graph_equation':
						answer = intPointsWithTolerance
							(painFunc, {
								minX: minX + 1,
								maxX: maxX - 1,
								minY: minY,
								maxY: maxY,
								step: 1,
								tolerance: 0.1,
							});
						genAssertNonempty(answer, 'На графике нет точек с целыми координатами');
						answer = answer.iz()
						genAssert(answer[1].round() != 0, '0x не подходит');
						let extY = extremumsY(painFunc, minX, maxX);
						extY.forEach(elem => genAssert(Math.abs(elem - answer[1].round()) > 1, 'Точки пересечения невозможно понять'));
						// Если значение на выколотом конце близко к угловому коэффициенту, по рисунку
						// не понять, пересекает ли график прямую y = k до конца. Порог 0,5 — тот же,
						// что createSpline требует для нулей на концах графика производной.
						[minX, maxX].forEach(end => genAssert(Math.abs(painFunc(end) - answer[1].round()) >= 0.5,
							'Значение производной на конце графика близко к угловому коэффициенту'));
						find = `касательная к графику ${functionsFx} параллельна `;
						find += `прямой $y=${[+slKrome((c) => Math.abs(c) < 1e-9, -20, 20, 0.1), answer[1].round() + 'x'].shuffleJoin('+').plusminus()}$`;
						find += ` или совпадает с ней`;
						break;
					default:
						throw new Error('conditions: ' + conditions + ' не найдено');
				}
				break;
			default:
				throw new Error('Не получилось образовать вопрос. Попробуйте сменить main или conditions main: ' + main + ' conditions: ' + conditions);
		}
		if (Array.isArray(answer))
			genAssertNonempty(answer, 'Ответ не образован на первом этапе');

		if (main !== 'interval')
			switch (conditions) {
				case 'derivative_is_positive':
				case 'derivative_is_negative':
				case 'function_is_positive':
				case 'function_is_negative':
				case 'function_is_increasing':
				case 'function_is_decreasing':
					//task.analys+= ' ' + answer.map((elem)=>'$['+elem[0].ts()+' ;'+elem[1].ts()+']$').join(', ');
					answer = answer.map((elem) => elem.map(snapBoundary));
					// По графику функции знак производной читается по наклону графика. Если
					// в точке, о которой спрашивают, график почти горизонтален, а экстремума
					// там нет («полка»), знак на рисунке не определить: задача отбраковывается.
					// minReadableSlope = 0,2 — подъём на клетку не меньше чем через пять клеток.
					if (type === 'function' && ['derivative_is_positive', 'derivative_is_negative',
						'function_is_increasing', 'function_is_decreasing'].includes(conditions)) {
						const minReadableSlope = 0.2;
						const extremumAbscissas = extremumsX(func, minX, maxX);
						let readPoints = points;
						if (main == 'integer_points') {
							readPoints = [];
							for (let n = Math.floor(minX) + 1; n < maxX; n++) {
								readPoints.push(n);
							}
						}
						readPoints.forEach((x) => {
							// В самой точке экстремума производная равна нулю, и это видно
							if (extremumAbscissas.some((extremum) => Math.abs(x - extremum) <= nearInteger)) {
								return;
							}
							const slope = (func(x + 0.001) - func(x - 0.001)) / 0.002;
							genAssert(Math.abs(slope) >= minReadableSlope, 'График почти горизонтален в точке ' + x + ': знак производной не читается');
						});
					}
					if (main == 'integer_points') {
						// Промежутки возрастания и убывания замкнуты: целая точка экстремума
						// входит в оба соседних промежутка. Условия на знак строгие: граница
						// промежутка — нуль, и в ответ она не входит.
						let closedIntervals = conditions == 'function_is_increasing' || conditions == 'function_is_decreasing';
						answer = answer.flatMap((elem) => findIntegerPointsInInterval(elem, minX, maxX, false, false, undefined, !closedIntervals));
					}
					if (main == 'marked_points') {
						// Отмеченная точка рядом с границей промежутка: знак в ней на рисунке не определить
						answer.forEach((elem) => elem.forEach((end) => points.forEach((point) => genAssert(
							end === minX || end === maxX || Math.abs(point - end) >= farFromInteger,
							'Отмеченная точка слишком близко к границе промежутка'))));
						answer = answer.flatMap((elem) => findPointsInIntervals(points, elem));
					}
					break;
				case 'extreme_points_on_the_segment':
				case 'minimum_points_on_the_segment':
				case 'maximum_points_on_the_segment':
				case 'derivative_is_zero':
				case 'derivative_is_zero_on_the_segment':
				case 'extreme_points':
				case 'minimum_points':
				case 'maximum_points':
				case 'extreme_point':
				case 'minimum_point':
				case 'maximum_point':
				case 'tangent_to_graph_abscissa':
				case 'tangent_to_graph_const':
				case 'solutions_equation':
				case 'solution_equation':
				case 'solutions_equation_on_the_segment':
					// В вопросе о количестве точки могут быть и не целыми; иначе в ответ идут их абсциссы
					answer = answer.map((elem) => (variants === 'number') ? elem.round() : roundToInteger(elem));
					break;
				case 'tangent_to_graph_equation':
					{
						// answer — точка графика [x, y] с целыми координатами, y — угловой коэффициент
						let tangentPoints = findIntersectionPoints(painFunc, answer[1].round(), minX, maxX);
						if (main == 'integer_points') {
							answer = tangentPoints;
						}
						if (main == 'point') {
							genAssert(tangentPoints.length === 1, 'Точка с таким угловым коэффициентом касательной не единственна');
							genAssert(Math.abs(tangentPoints[0] - answer[0]) < 0.2, 'Точка касания далеко от целой точки');
							answer = [answer[0].round()];
						}
					}
					break;
				case 'value_on_the_segment':
				case 'solution_equation_on_the_segment':
				case 'value_on_the_segment_with_ends':
					break;
			}
		switch (main) {
			case 'integer_points':
				//task.analys+= '$'+answer.join(', ') + '$';
				switch (variants) {
					case 'sum':
						task.text.push('сумму');
						answer = answer.sum();
						break;
					case 'production':
						task.text.push('произведение');
						answer = answer.production();
						break;
					case 'number':
						task.text.push('количество');
						answer = answer.length;
						break;
					case 'largest':
						task.text.push('наибольшую из');
						answer = answer.maxE();
						break;
					case 'smallest':
						task.text.push('наименьшую из');
						answer = answer.minE();
						break;
					default:
						throw new Error('variants: ' + variants + ' не найдено');
				};
				break;
			case 'point':
				switch (variants) {
					case 'smallest_value':
						find = `${functionFx} принимает наименьшее значение`;
						if (conditions == 'value_on_the_segment') {
							answer = answer.intIntervalsMinimums.iz();
							genAssert(answer.leftEnd != answer.rightEnd, 'Начало и конец отрезка совпали');
							task.text.push('$[' + answer.leftEnd + ';' + answer.rightEnd + ']$');
							answer = roundToInteger(answer.ext);
						}
						if (conditions == 'value_on_the_segment_with_ends') {
							if (sl1()) {
								answer = answer.decreasingIntervals.iz();
								task.text.push('$[' + (answer[0] + 1).floor() + ';' + (answer[1] - 1).ceil() + ']$');
								genAssert((answer[0] + 1).floor() < (answer[1] - 1).ceil(), 'Отрезок не помещается в промежуток монотонности');
								answer = (answer[1] - 1).ceil()
							} else {
								answer = answer.increasingIntervals.iz();
								genAssert((answer[0] + 1).floor() < (answer[1] - 1).ceil(), 'Отрезок не помещается в промежуток монотонности');
								task.text.push('$[' + (answer[0] + 1).floor() + ';' + (answer[1] - 1).ceil() + ']$');
								answer = (answer[0] + 1).floor()
							}
						}
						break;
					case 'largest_value':
						find = `${functionFx} принимает наибольшее значение`;
						if (conditions == 'value_on_the_segment') {
							answer = answer.intIntervalsMaximums.iz();
							genAssert(answer.leftEnd != answer.rightEnd, 'Начало и конец отрезка совпали')
							task.text.push('$[' + answer.leftEnd + ';' + answer.rightEnd + ']$');
							answer = roundToInteger(answer.ext);
						}
						if (conditions == 'value_on_the_segment_with_ends') {
							if (sl1()) {
								answer = answer.decreasingIntervals.iz();
								genAssert((answer[0] + 1).floor() < (answer[1] - 1).ceil(), 'Отрезок не помещается в промежуток монотонности')
								task.text.push('$[' + (answer[0] + 1).floor() + ';' + (answer[1] - 1).ceil() + ']$');
								answer = (answer[0] + 1).floor()
							} else {
								answer = answer.increasingIntervals.iz();
								genAssert((answer[0] + 1).floor() < (answer[1] - 1).ceil(), 'Отрезок не помещается в промежуток монотонности')
								task.text.push('$[' + (answer[0] + 1).floor() + ';' + (answer[1] - 1).ceil() + ']$');
								answer = (answer[1] - 1).ceil()
							}
						}
						break;
					case 'abscissa':
						task.text.push('абсциссу')
						//task.analys = 'Угловой коэффициент равен $'+answer[1]+'$, искомая точка $x='+answer[0]+'$.'
						genAssert(answer.length === 1, 'Искомая точка не единственна');
						answer = answer.iz();
						break;
					case 'empty':
						genAssert(answer.length === 1, 'Искомая точка не единственна');
						answer = answer.iz();
						break;
					default:
						throw new Error('variants: ' + variants + ' не найдено');
				}
				break;
			case 'interval':
				//task.analys += answer.map((elem)=>'$['+elem[0].round()+' ;'+elem[1].round()+']$').join(', ')
				// Концы интервала — точки экстремума — должны читаться с рисунка как целые
				answer = answer.map((elem) => elem.map((end) => (end === minX || end === maxX) ? end : roundToInteger(end)));
				answer = answer.map((elem) => elem[1].round() - elem[0].round());
				let whichLength;
				switch (variants) {
					case 'largest':
						whichLength = 'наибольшего';
						answer = answer.maxE()
						break;
					case 'smallest':
						whichLength = 'наименьшего';
						answer = answer.minE()
						break;
					default:
						throw new Error('variants: ' + variants + ' не найдено');
				}
				genAssert(answer !== 0, 'Интервал не может быть нулевой длины')
				// «Наименьший по длине интервал, на котором функция возрастает» не существует:
				// подходит любой его подынтервал. Спрашиваем о промежутках (наибольших
				// по включению), как принято: «Найдите промежутки возрастания функции f(x).
				// В ответе укажите длину наименьшего из них».
				if (conditions === 'function_is_increasing' || conditions === 'function_is_decreasing') {
					task.text.push('промежутки ' + (conditions === 'function_is_increasing' ? 'возрастания' : 'убывания') + ' функции $f(x)$.');
				} else {
					task.text.push('промежутки, на которых ' + find + '.');
				}
				find = 'В ответе укажите длину ' + whichLength + ' из них';
				break;
			case 'marked_points':
				let description = 'На оси абсцисс отмечены ' + chislitlx(points.length, 'точка') + ': $';
				if (markedPoints.type == 'symbol') {
					if (points.length > 5) {
						description += 'x_1, x_2, x_3, \\dots, x_' + points.length;
					} else {
						description += points.map((_, index) => 'x_' + (index + 1)).join(', ');
					}
				}
				else {
					description += points.map((point) => point).join('; ');
				}
				description += '$.';
				task.text.splice(-1, 0, description);
				switch (variants) {
					case 'number':
						task.text.push('количество');
						answer = answer.length;
						break;
					case 'largest':
						task.text.push('наибольшую из');
						answer = answer.maxE();
						break;
					case 'smallest':
						task.text.push('наименьшую из');
						answer = answer.minE();
						break;
					case 'empty':
						break;
					default:
						throw new Error('variants: ' + variants + ' не найдено');
				};
				break;
			default:
				throw new Error('Не указано, что будут находиться точки или интервал. Определите main.');
		}

		// Конец условия уже записан целиком: find в него не добавляется
		let questionIsComplete = false;
		const monotonicityIntervals = (conditions === 'function_is_increasing' ? 'возрастания' : 'убывания') + ' функции $f(x)$';
		if (main != 'interval')
			switch (conditions) {
				case 'derivative_is_positive':
				case 'derivative_is_negative':
				case 'function_is_positive':
				case 'function_is_negative':
				case 'function_is_increasing':
				case 'function_is_decreasing':
					if (main == 'integer_points') {
						if (conditions === 'function_is_increasing' || conditions === 'function_is_decreasing') {
							// Промежутки монотонности замкнуты, и целая точка экстремума входит
							// в ответ (см. closedIntervals), а «функция возрастает в точке
							// экстремума» неверно. Поэтому, как принято: «Найдите промежутки
							// убывания функции f(x). В ответе укажите сумму целых точек,
							// входящих в эти промежутки».
							const aggregate = task.text.pop(); // «сумму», «количество» и т. п.
							task.text.push('промежутки ' + monotonicityIntervals + '. В ответе укажите', aggregate,
								'целых точек, входящих в эти промежутки.');
							questionIsComplete = true;
						} else {
							task.text.push('целых точек, в которых');
						}
					}
					// Вопрос только об отмеченных точках, как у ФИПИ: «Найдите количество
					// отмеченных точек, в которых производная функции f(x) положительна».
					// Без «отмеченных» он был бы о всех точках интервала.
					if (main == 'marked_points') {
						if (conditions === 'function_is_increasing' || conditions === 'function_is_decreasing') {
							task.text.push('отмеченных точек, принадлежащих промежуткам ' + monotonicityIntervals + '.');
							questionIsComplete = true;
						} else {
							task.text.push('отмеченных точек, в которых');
						}
					}
					break;
				// Нули производной — точки экстремума, а не все целые точки промежутка:
				// «количество точек, в которых производная функции f(x) равна 0», как у ФИПИ
				case 'derivative_is_zero':
				case 'tangent_to_graph_const':
				case 'tangent_to_graph_abscissa':
				case 'tangent_to_graph_equation':
					if (main == 'integer_points')
						task.text.push('точек, в которых');
					if (main == 'point')
						task.text.push('точки, в которой');
					break
				case 'derivative_is_zero_on_the_segment':
					task.text.push('точку отрезка ' + segmentOfPoint + ', в которой');
					break;
				// Как у ФИПИ: «В какой из этих точек значение производной функции f(x)
				// наибольшее? В ответе укажите эту точку». Прежнее «Найдите точку, в которой
				// производная принимает наибольшее значение» спрашивало о всём интервале.
				case 'derivative_is_largest':
				case 'derivative_is_smallest':
					task.text.pop(); // «Найдите» или «Определите»
					task.text.push('В какой из этих точек значение производной функции $f(x)$ ' +
						(conditions === 'derivative_is_largest' ? 'наибольшее' : 'наименьшее') + '? В ответе укажите эту точку.');
					questionIsComplete = true;
					break;
				case 'extreme_points':
				case 'minimum_points':
				case 'maximum_points':
				case 'extreme_points_on_the_segment':
				case 'minimum_points_on_the_segment':
				case 'maximum_points_on_the_segment':
					task.text.push('точек');
					break;
				case 'extreme_point':
				case 'minimum_point':
				case 'maximum_point':
				case 'extreme_point_on_the_segment':
				case 'minimum_point_on_the_segment':
				case 'maximum_point_on_the_segment':
					task.text.push('точку');
					break;
				default:
					break;
			}

		// Условие вида «В какой точке отрезка … принимает наибольшее значение» — вопрос
		if (!questionIsComplete) {
			task.text.push(find + (task.text.includes('В какой точке отрезка') ? '?' : '.'));
		}
		task.text = task.text.join(' ');
		task.answers = answer;

		NAtask.setTask(task);
		// Сначала текстовые модификаторы, потом иллюстрация: иначе allDecimalsToStandard
		// обрабатывает и добавленный тег <canvas> (его атрибут data-nonce — Math.random())
		NAtask.modifiers.allDecimalsToStandard();
		NAtask.modifiers.addCanvasIllustration({
			width: width,
			height: height,
			paint: paint,
		});
	},

	setCorrespondenceTask: function({ left, right, text, leftHeader, rightHeader, postText, autoLaTeXLeft, autoLaTeXRight, preference, analys }) {

		genAssert(new Set(right).size === right.length, 'setCorrespondenceTask: в правом столбце есть повторяющиеся элементы');
		left.forEach(item => genAssert(right.includes(item.solution), 'setCorrespondenceTask: solution левого элемента отсутствует в правом столбце'));
		left.shuffle();
		let shuffledSolutions = [...right].shuffle();
		let leftCol = '';
		for (let i = 0; i < left.length; i++) {
			let letter = String.fromCharCode(65 + i);
			let the$ = '$'.esli(autoLaTeXLeft && (left[i].expr.search('\\$') === -1));
			leftCol += letter + ') ' + the$ + left[i].expr + the$ + '<br>';
		}
		let rightCol = '';
		let solutionToIndex = {};
		for (let i = 0; i < shuffledSolutions.length; i++) {
			let num = i + 1;
			let the$ = '$'.esli(autoLaTeXRight && (shuffledSolutions[i].search('\\$') === -1));
			rightCol += num + ') ' + the$ + shuffledSolutions[i] + the$ + '<br>';
			solutionToIndex[shuffledSolutions[i]] = num;
		}
		let answerSequence = left.map(item => solutionToIndex[item.solution]);

		chas2.task.setTask({
			text: text + '<br><br>' +
				'<table style="border-collapse: collapse; width: 100%;"><tr>' +
				'<td style="vertical-align: top; padding-right: 20px;"><strong>' + leftHeader + '</strong><br>' + leftCol + '</td>' +
				'<td style="vertical-align: top;"><strong>' + rightHeader + '</strong><br>' + rightCol + '</td>' +
				'</tr></table><br>' +
				'<span style="font-family: monospace; font-size: 18px;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span><br>' +
				postText,
			answers: answerSequence.join(''),
			analys: analys || '',
			preference,
		});
	},


	/** @function NApi.task.setDilationTask
	 * Составить задание о растяжении геометрической фигуры
	 * @param {Array} o.measurements величины {name, power, primary, all}: name — название
	 * («ребро», «площадь поверхности»), power — степень; all: true — в условии «все его рёбра»,
	 * а не «его ребро» (у данной величины, когда она во множественном числе осмысленна)
	 * @param {boolean} [o.forbidDirectReplacements] притяжательное — перед всем названием данной
	 * величины («его площадь грани»), а не перед последним существительным («площадь его грани»)
	 */
	setDilationTask: function (o) {
		let dilationCoefficient = o.dilationCoefficient || sl(2, 10);
		let figureName = sklonlxkand(o.figureName);
		let action = ['увелич', 'уменьш'].iz();

		//перемешаем ещё разок! А то вдруг положили не перемешанный
		if (!o.measurements[1].primary)
			o.measurements = o.measurements.shuffle();

		//подготовка к 3м переменным
		o.measurements.forEach(element => element.name = sklonlxkand(element.name));

		//Будет ли дополнение?
		let PS = o.PS || undefined;
		let figureInPS;

		if (PS != undefined)
			for (let i = 0; i < o.measurements.length; i++) {
				if (o.measurements[i].wordToClarify) {
					figureInPS = o.measurements[i];
					o.measurements.splice(i, 1);
					break;
				}
			}

		let first = ['первого', 'первой', 'первого', 'первых'][figureName.rod];
		let second = ['второго', 'второй', 'второго', 'вторых'][figureName.rod];
		let bigger = ['больше', 'меньше'].iz(); // TODO: 'превосходит' ?

		//TODO: разнонаправленное больше-меньше
		let phrase1 =
			'во сколько раз ' + o.measurements[0].name.ie + ' ' + first + ' ' + figureName.re + ' ' + bigger + ' ' +
			o.measurements[0].name.re + ' ' + second + ' ' + figureName.re;
		let phrase2 =
			o.measurements[1].name.ie + ' ' + first + ' ' + figureName.re + ' в ' + chislitlx(dilationCoefficient.pow(o.measurements[1].power), 'раз', 'v') + ' ' +
			bigger + ', чем ' + o.measurements[1].name.ie + ' ' + second + ' ' + figureName.re;

		let textOptions = [
			phrase1.toZagl() + ', если ' + phrase2 + '?',
			phrase2.toZagl() + '. ' + phrase1.toZagl() + '?',
		];

		// Притяжательное — перед тем, что принадлежит фигуре: перед последним существительным
		// названия вместе с его прилагательными. «его ребро», «радиус его основания», «площадь
		// его боковой поверхности», «длина окружности его основания», а не «его площадь грани».
		// С forbidDirectReplacements — перед всем названием, как написано в шаблоне
		const withPossessive = (phrase, possessive) => {
			const words = phrase.split(' ');
			let i = words.length - 1;
			// Прилагательные в родительном перед последним существительным: «боковой», «большого», «полных»
			while (i > 1 && /(?:ой|ого|его|ых|их)$/.test(words[i - 1])) {
				i--;
			}
			if (o.forbidDirectReplacements || words.length === 1) {
				i = 0;
			}
			return words.slice(0, i).concat(possessive, words.slice(i)).join(' ');
		};
		// С all: true у измерения — «все его рёбра» (правильный тетраэдр в 27085:
		// «если все его рёбра увеличить в два раза»)
		const givenWithPossessive = (singularCase, pluralCase) => {
			const given = o.measurements[1];
			const possessive = ['его', 'её', 'его', 'их'][figureName.rod];
			return given.all ? 'все ' + withPossessive(given.name[pluralCase], possessive) :
				withPossessive(given.name[singularCase], possessive);
		};

		if (o.measurements[1].primary) {
			textOptions.push(
				'Во сколько раз ' + action + 'ится ' + o.measurements[0].name.ie + ' ' +
				figureName.re + ', если ' + givenWithPossessive('ve', 'vm') + ' ' + action + 'ить в ' +
				chislitlx(dilationCoefficient.pow(o.measurements[1].power), 'раз', 'v') + '?'
			);
		}
		else {
			textOptions.push(
				'Во сколько раз ' + action + 'или ' + o.measurements[0].name.ve + ' ' +
				figureName.re + ', если ' + givenWithPossessive('ie', 'im') + ' ' +
				action + ['ился', 'илась', 'илось', 'ились'][o.measurements[1].all ? 3 : o.measurements[1].name.rod] + ' в ' +
				chislitlx(dilationCoefficient.pow(o.measurements[1].power), 'раз', 'v') + '?'
			);
		}

		//выберем вариант задачи

		let choosePhrase = (o.choosePhrase == undefined) ? sl(0, textOptions.length - 1) : o.choosePhrase;

		let task = o.clone();
		task.text = textOptions[choosePhrase];

		if (figureInPS !== undefined) {

			if (PS.verb.isArray)
				PS.verb = PS.verb[figureInPS.name.rod];

			let mass = [figureInPS.name.ie + ' ' + PS.verb,''];
			for (let i = 0; i < PS.proposal.length; i++)
				task.text += PS.proposal[i] + mass[i];
		}

		task.answers = [dilationCoefficient.pow(o.measurements[0].power)];
		NAtask.setTask(task);
	},


	/** @function NApi.task.setEvaluationTask
	 * Составить задание о нахождении значения выражения
	 * @param {String} o.expr выражение, значение которого нужно найти
	 * @param {Array}  o.forbiddenAnswers (необязательно) массив значений, которые не должны получаться (например, 0)
	 * @param {Object}  o.variables (необязательно) переменные, которые надлежит подставить
	 */
	setEvaluationTask: function (o) {
		let task = o.clone();

		let expr = math.parse(o.expr);
		expr = math.simplify(expr,[mathjs_helpers.slEvaluate]);

		let variableValues = {};
		if (o.variables) {
			// TODO: честная символьная подстановка!
			for (let v in o.variables) {
				if (o.variables[v] === '-0') {
					o.variables[v] = '0';
				}
				o.variables[v] = math.parse('' + o.variables[v]);
				variableValues[v] = o.variables[v].evaluate();
			}
		}

		let answer = expr.evaluate(variableValues);
		genAssert(!isNaN(answer), "Ответ не определен. answer: " + answer);

		o.forbiddenAnswers = o.forbiddenAnswers || [];
		genAssert(!o.forbiddenAnswers.hasElem(answer), 'Ответ находится в списке запрещённых');
		genAssert(!o.forbiddenAnswers.hasElem(answer.ts()), 'Ответ находится в списке запрещённых');

		if(!o.askAboutFraction){
			genAssertZ1000(answer, 'Ответ существенно нецелый');
			genAssert(answer.ts().length < 7, 'Ответ слишком длинный');
		}

		//TODO: o.maxAnswer, o.minAnswer, o.maxAnswerLength, o.minAnswerLength
		genAssert(answer <  1000000, 'Ответ слишком большой'  );
		genAssert(answer > -1000000, 'Ответ слишком маленький');
		genAssert(answer.abs() > 2/1024/1024 || answer === 0, 'Ответ слишком маленький (по модулю)');

		let textAboutFraction = "";
		if(o.askAboutFraction){
			genAssert(!answer.isAlmostInteger(), 'Ответ должен быть дробью, а не целым числом');
			answer = math.fraction(answer);
			genAssert(answer.n < 1000000, 'Числитель дроби слишком большой (по модулю)');
			genAssert(answer.d <= (o.maxDenominator || 20), 'Знаменатель дроби слишком большой');
			genAssert(answer.d >= (o.minDenominator ||  2), 'Знаменатель дроби слишком маленький');

			// Вносим минус в числитель
			answer.n *= answer.s;

			textAboutFraction = " Представьте результат в виде несократимой обыкновенной дроби. ";
			task.analys =
				(task.analys || "") +
				" Значение выражения в виде дроби: " +
				answer.n.ts() + "/" + answer.d.ts();
			if(sl1()){
				answer = answer.n;
				textAboutFraction += "В ответ запишите числитель этой дроби."
			} else {
				answer = answer.d;
				textAboutFraction += "В ответ запишите знаменатель этой дроби."
			}

			genAssert(answer.ts().length < 7, 'Ответ слишком длинный - вероятна ложная точность');
		}

		if (o.simplifyConstant){
			expr = math.simplifyConstant(expr);
		}

		if (!o.keepFractionsIrreduced){
			expr = math.simplify(expr,mathjsRules.reduceFractions);
			expr = math.simplify(expr,mathjsRules.reduceFractionsPi);
		}

		expr = math.simplify(expr, mathjsRules.clearFracAsPower);
		expr = math.simplify(expr, mathjsRules.omit1pi);
		expr = math.simplify(expr, mathjsRules.omit1sqrt);
		expr = math.simplify(expr, mathjsRules.trig2trigPow);

		if (o.rulesBeforePrinting) {
			expr = math.simplify(expr, o.rulesBeforePrinting);
		}

		let tex = expr.toTex().allDecimalsToStandard(true);

		let vars = '';
		if (o.variables) {
			vars = '<br/>при ';
			for (let v in o.variables) {
				vars += '$' + v + '=' + o.variables[v].toTex() + '$, ';
			}
			// В конце перечисления переменных у нас образовалась запятая.
			// Заменяем её на точку
			vars = vars.replace(/,\s$/, '.');
		}

		task.text =
			"Найдите значение выражения:" +
			"$$" + tex + "$$" +
			vars +
			textAboutFraction;
		task.answers = answer;

		NAtask.setTask(task);
	},


	/** @function NApi.task.setMinimaxFunctionTask
	 * Составить задание о нахождении минимального/максимального значения функции на промежутке
	 * @param {String}  o.expr mathjs-запись исследуемой функции
	 * @param {String}  o.leftEnd mathjs-запись левого конца отрезка
	 * @param {String}  o.rightEnd mathjs-запись правого конца отрезка
	 * @param {Number}  o.primaryStep шаг первичного перебора значений x, по умолчанию 0.001
	 * @param {Number}  o.secondaryStep шаг вторичного перебора значений x, по умолчанию o.primaryStep.sqr()
	 * @param {Boolean}  o.forbidMinY запретить спрашивать минимум
	 * @param {Boolean}  o.forbidMaxY запретить спрашивать максимум
	 * @param {Boolean}  o.forbidAnalys запретить писать решение (если оно кривое)
	 * @param {Boolean}  o.forbidOpenEnds запретить полуинтервалы и интервалы, спрашивать только про отрезок (в ФИПИ так)
	 * @param {Array}   o.forbiddenAnswers (необязательно) массив значений, которые не должны получаться (например, 0)
	 * @param {Boolean}  o.simplifyConstant упростить константы силами mathjs - численно
	 * @param {Boolean}  o.keepFractionsIrreduced не сокращать дроби
	 * @param {Boolean}  o.keepSumOrder не изменять порядок слагаемых
	 * @param {Boolean}  o.avoidTrivialSimplification избегать тривиальных упрощений - например, не превращать 1x в x
	 */
	setMinimaxFunctionTask: function (o) {
		let expr = math.parse(o.expr);
		expr = math.simplify(expr,[mathjs_helpers.slEvaluate]);

		let lEnd = math.parse(o.leftEnd).evaluate();
		let rEnd = math.parse(o.rightEnd).evaluate();

		let minY = expr.evaluate({x:rEnd});
		let maxY = minY;
		let minX = rEnd;
		let maxX = rEnd;

		o.epsilon = (o.epsilon || 1/1024/1024);
		o.primaryStep = (o.primaryStep || 0.01);
		o.secondaryStep = (o.secondaryStep || o.primaryStep.sqr());
		o.forbiddenAnswers = o.forbiddenAnswers || [];
		o.forbidOpenEnds = o.forbidOpenEnds || chas2.task.setMinimaxFunctionTask.forbidOpenEnds;

		genAssert((lEnd - rEnd).abs() > o.primaryStep, "Отрезок очень мал. Необходимо уменьшить primaryStep");

		let compiledExpr = math.compile(expr.toString());

		for (let x = lEnd; x <= rEnd + o.epsilon; x += o.primaryStep) {
			let y = compiledExpr.evaluate({x});
			if (y > maxY) {
				maxX = x;
				maxY = y;
			} else if (y < minY) {
				minX = x;
				minY = y;
			}
		}

		//Sharpen the values a bit...
		minY += 0.5;
		let xFrom = Math.max(minX - 3 * o.primaryStep, lEnd);
		let xTo   = Math.min(minX + 3 * o.primaryStep, rEnd);
		for (let x = xFrom; x <= xTo + o.epsilon; x += o.secondaryStep) {
			let y = compiledExpr.evaluate({x});
			if (y < minY) {
				minX = x;
				minY = y;
			}
		}

		maxY -= 0.5;
		xFrom = Math.max(maxX - 3 * o.primaryStep, lEnd);
		xTo   = Math.min(maxX + 3 * o.primaryStep, rEnd);
		for (let x = xFrom; x <= xTo + o.epsilon; x += o.secondaryStep) {
			let y = compiledExpr.evaluate({x});
			if (y > maxY) {
				maxX = x;
				maxY = y;
			}
		}


		console.log('minX: ' + minX + " ; minY: " + minY + " ;   maxX: " + maxX + " ; maxY: " + maxY);

		if (!(minY*1000).isAlmostInteger() || o.forbidMinY) {
			minY = null;
		}

		if (!(maxY*1000).isAlmostInteger() || o.forbidMaxY) {
			maxY = null;
		}

		genAssert(minY !== null || maxY !== null, 'Экстремальное значение запрещено или не удовлетворяет условиям');

		let whatToFind = ['min', 'max'];
		let chosenX;
		let chooseMinMax;
		switch(true){
			case o.forbidMinY && maxY !== null:
				whatToFind = 'max';
				break;
			case o.forbidMaxY && minY !== null:
				whatToFind = 'min';
				break;
			default:
				whatToFind = whatToFind.shuffle().iz()			
		}

		o.answers = {min: minY, max: maxY}[whatToFind];
		chosenX = {min: minX, max: maxX}[whatToFind];
		chooseMinMax = {min: 'наименьшее', max: 'наибольшее'}[whatToFind];

		o.answers = o.answers.ts();
		genAssert(o.answers.length < 7, 'Ответ слишком длинный - вероятно, бесконечная десятичная дробь');
		genAssert(!o.forbiddenAnswers.hasElem(o.answers), 'Ответ находится в списке запрещённых');

		if (o.simplifyConstant){
			expr = math.simplifyConstant(expr);
		}

		if (!o.keepFractionsIrreduced){
			expr = math.simplify(expr,mathjsRules.reduceFractions);
			expr = math.simplify(expr,mathjsRules.reduceFractionsPi);
		}

		if (!o.keepSumOrder){
			expr = math.simplify(expr, mathjsRules.shuffleSums);
		}

		if (!o.avoidTrivialSimplification){
			expr = math.simplify(expr, mathjsRules.safeTrivialSimplification);
		}

		expr = math.simplify(expr, mathjsRules.clearFracAsPower);
		expr = math.simplify(expr, mathjsRules.omit1pi);
		expr = math.simplify(expr, mathjsRules.omit1sqrt);
		expr = math.simplify(expr, [{l: 'n1+-c2*n3', r: 'n1-c2 n3'}]);
		expr = math.simplify(expr, [{l: 'n1+-n2*n3', r: 'n1-n2*n3'}]);
		expr = math.simplify(expr, [{l: 'n1+c2*-n3', r: 'n1-c2 n3'}]);
		expr = math.simplify(expr, [{l: 'n1+n2*-c3', r: 'n1-c3 n2'}]);
		expr = math.simplify(expr, [{l: 'n1+n2*-n3', r: 'n1-n2*n3'}]);


		if (!o.forbidAnalys) {
			// In case of Russian-style tg(x)
			var expr2diff = math.simplify(expr, mathjsRules.rusTrig2eng);

			//Don't simplify in order to prevent numerical evaluation
			let derivative = math.derivative(expr2diff, 'x', {simplify: false});

			//... but simplify something that is safe
			derivative = math.simplify(derivative, mathjsRules.safeTrivialSimplification);
			derivative = math.simplify(derivative, mathjsRules.trig2trigPow);
			//TODO: a separate rule for this?
			derivative = math.simplify(derivative, [{l: 'n1+-n2*n3', r: 'n1-n2*n3'}]);
			derivative = math.simplify(derivative, [{l: 'n1+n2*-n3', r: 'n1-n2*n3'}]);

			o.analys = "Производная функции: $y' = " +
				derivative.toTex() + "$" +
				(o.analys || '');
		}

		expr = math.simplify(expr, mathjsRules.trig2trigPow);
		expr = math.simplify(expr, mathjsRules.engTrig2rus);
		//TODO: tan^2 x -> tg^2 x
		// Костылик для убирания лишних скобок вокруг логарифма от степени
		expr = math.simplify(expr, [{ l: 'log(n1)', r: 'ln(n1)' }]);

		let intervalName = 'отрезке';
		let intervalEndL = '[';
		let intervalEndR = ']';

		if (!o.forbidOpenEnds) {
			if (!sl(3) && (chosenX - lEnd).abs() > 2 * o.primaryStep && (chosenX - rEnd).abs() > 2 * o.primaryStep) {
				intervalName = 'интервале';
				intervalEndL = '(';
				intervalEndR = ')';
			} else if (!sl(2) && (chosenX - lEnd).abs() > 2 * o.primaryStep) {
				intervalName = 'полуинтервале';
				intervalEndL = '(';
				intervalEndR = ']';
			} else if (!sl(1) && (chosenX - rEnd).abs() > 2 * o.primaryStep) {
				intervalName = 'полуинтервале';
				intervalEndL = '[';
				intervalEndR = ')';
			}
		}

		let tex = expr.toTex().allDecimalsToStandard(true);
		o.text =
			'Найдите '+ chooseMinMax + ' значение функции $y=' + tex + '$ на ' + intervalName + ' ' +
			'$\\left' + intervalEndL + math.parse(o.leftEnd).toTex().allDecimalsToStandard(true) + ' ; ' +
			math.parse(o.rightEnd).toTex().allDecimalsToStandard(true) + '\\right' + intervalEndR + '$.'

		chas2.task.setTask(o);
	},


	/** @function NApi.task.setLocalExtremumTask
	 * Составить задание о нахождении минимального/максимального значения функции на промежутке
	 * @param {String}  o.expr mathjs-запись исследуемой функции
	 * @param {String}  o.leftEnd mathjs-запись левого конца отрезка
	 * @param {String}  o.rightEnd mathjs-запись правого конца отрезка
	 * @param {Number}  o.primaryStep шаг первичного перебора значений x, по умолчанию 0.001
	 * @param {Number}  o.secondaryStep шаг вторичного перебора значений x, по умолчанию o.primaryStep.sqr()
	 * @param {Boolean|0|1}  o.forbidMinY запретить спрашивать минимум
	 * @param {Boolean|0|1}  o.forbidMaxY запретить спрашивать максимум
	 * @param {Boolean}  o.forbidAnalys запретить писать решение (если оно кривое)
	 * @param {Boolean}  o.forbidOpenEnds запретить полуинтервалы и интервалы, спрашивать только про отрезок (в ФИПИ так)
	 * @param {Boolean}  o.simplifyConstant упростить константы силами mathjs - численно
	 * @param {Boolean}  o.keepFractionsIrreduced не сокращать дроби
	 * @param {Boolean}  o.keepSumOrder не изменять порядок слагаемых
	 * @param {Function}  o.domain функция области допустимых значений: принимает x и возвращает Boolean
	 */
	setLocalExtremumTask: function (o) {
		let expr = math.parse(o.expr);
		//TODO: parse sl()
		expr = math.simplify(expr, mathjsRules.safeTrivialSimplification);

		if (!o.extremums) {
			// We have to find them here...
			let expr2 = math.simplify(expr, [{l:'ln(n1)', r:'log(n1)'}]);
			expr2 = math.simplify(expr2, [{l:'log(n1,n2)', r:'(log(n1)/log(n2))'}]);
			let derivative = math.derivative(expr2, 'x', {simplify: false});
			derivative = math.simplify(derivative, mathjsRules.safeTrivialSimplification);

			// Some trick to avoid problems with equations...
			let eq = 'eq(' + derivative.toString() + ')';
			eq = math.simplify(eq, [{l:'n1*n2 + n1*n3', r:'n1*(n2+n3)'}]);
			eq = math.simplify(eq, [{l:'eq(n1*e^n2)', r:'eq(n1)'}]);
			eq = eq.args[0];
			console.log(eq.toString());
			// Solve the equation eq using nerdamer

			let roots = nerdamer.solve(eq.toString()+'=0', 'x').toString().replace(/^\[/,'').replace(/\]$/,'').split(',');
			console.log(roots);

			o.extremums = [];
			for (let root of roots) {
				let stringRoot = root.toString();
				genAssert(stringRoot.length < 7, 'Слишком кривой ноль производной');
				o.extremums.push(stringRoot);
			}

			//o.extremums = roots.toString().replace(/^\[/,'').replace(/\]$/,'').split(',');
		}


		let domain = (typeof o.domain === 'function') ? o.domain : function(){ return true; };
		o.extremums = o.extremums.filter(function(e){
			try {
				var x = eval(''+e);
				return !!domain(x);
			} catch (err) {
				return false;
			}
		});

		let sortedExtremums = {min:[], max:[], not:[]};

		//sort extremums
		for (let e of o.extremums) {
			console.log(e);
			sortedExtremums[
				mathjs_helpers.testLocalExtremum(expr.toString(), ''+e, '1/100')
			].push(e);
		}

		if (sortedExtremums.min.length !== 1) {
			delete sortedExtremums.min;
		}
		if (sortedExtremums.max.length !== 1) {
			delete sortedExtremums.max;
		}
		delete sortedExtremums.not;

		let whatToFind = Object.keys(sortedExtremums).shuffle();
		genAssertNonempty(whatToFind, 'Искать-то нечего!');

		switch(true){
			case Boolean(o.forbidMinY):
				whatToFind = 'max';
				break;
			case Boolean(o.forbidMaxY):
				whatToFind = 'min';
				break;
			default:
				whatToFind = whatToFind.shuffle()[0];
		}
			
		let theExtremum = sortedExtremums[whatToFind];

		theExtremum = eval(theExtremum);
		if (typeof domain === 'function') {
			genAssert(domain(theExtremum), 'Точка экстремума не принадлежит области допустимых значений');
		}
		genAssertZ1000(theExtremum, 'Бесконечные десятичные дроби запрещены');

		let extremumName = {min: 'минимум', max: 'максимум'}[whatToFind];

		let tex = expr.toTex({parenthesis: 'auto'}).allDecimalsToStandard(true);
		o.text = 'Найдите точку '+ extremumName + 'а функции $y=' + tex + '$.'

		o.answers = theExtremum;

		chas2.task.setTask(o);
	},

	/** @function NApi.task.setTwoStatementTask
	 * Составить задание о двух утверждениях
	 * @param {String|Object[]} stA первое утверждение (или массив утверждений)
	 * @param {Boolean} trueA истинность первого утверждения
	 * @param {String} stB второе утверждение
	 * @param {Boolean} trueB истинность второго утверждения
	 * @param {String|String[]} pre префикс задания
	 */
	setTwoStatementTask : function(stA, trueA, stB, trueB, pre) {
		if (stA.isArray) {
			var two = stA.iz(2);
			chas2.task.setTwoStatementTask(two[0][0], two[0][1], two[1][0], two[1][1], trueA);
			return;
		}
		if (!pre) {
			pre = [[
					'Какое утверждение является истинным?',
					'Какое утверждение верно?',
				], [
					'Какое утверждение не является истинным?',
					'Какое утверждение является ложным?',
					'Какое утверждение неверно?',
				]];
		}
		if (pre.isArray && pre[1] && sl1()) {
			if (pre[1].isArray) {
				pre = pre[1].iz();
			} else {
				pre = pre[1];
			}
			trueA = !trueA;
			trueB = !trueB;
		} else if (pre.isArray) {
			if (pre[0].isArray) {
					pre = pre[0].iz();
			} else {
				pre = pre[0];
			}
		}
		var wrongAnswers = [
			'Ни А, ни Б',
			'Только Б',
			'Только А',
			'А и Б',
		];
		var answers = wrongAnswers.splice(2 * trueA + trueB, 1);
		var br = '<br/>';
		var text = pre + br + br + 'А) ' + stA + br + 'Б) ' + stB + br + br;
		chas2.task.setTask({
			text: text,
			answers: answers,
			wrongAnswers: wrongAnswers,
		});
		AtoB();
	},


	/** @function chas2.task.replaceCodeInText
	 * Заменить специальный код на пояснения
	 * @param {String} code код
	 * @param {String|String[]} explanations пояснения
	 */
	replaceCodeInText : function(code, explanations) {
		vopr.txt = vopr.txt.replaceCode(code, explanations[i]);
	},


	modifiers : {
		/** @function chas2.task.modifiers.beautifyAlgebraicNotation
		 * Превращает (1x+-1) в (x-1) и тому подобное
		 */
		beautifyAlgebraicNotation : function(m) {
			var o = chas2.task.getTask();
			o.text = o.text.plusminus();
			o.analys = o.analys.plusminus();
			chas2.task.setTask(o);
		},


		/** @function chas2.task.modifiers.addJqplot
		 * Добавить график с применением jqplot
		 * Нет, можно, конечно, и в лоб, но зачем?
		 * @param {Array} dataArray массив, передаваемый jqplot согласно его документации (второй параметр вызова $.jqplot)
		 * @param {Array} options опции, передаваемые jqplot согласно его документации (третий параметр вызова $.jqplot)
		 * @param {String} height высота иллюстрации в единицах CSS либо пикселях
		 * @param {String} width ширина иллюстрации в единицах CSS либо пикселях
		 */
		addJqplot : function(m) {
			var o = chas2.task.getTask();
			var randomDivId = 'jqplotTarget' + sl(1000000);
			var height = m.height || '320px';
			var width = m.width || 'auto';
			typeof(height) == 'string' || (height += 'px');
			typeof(width) == 'string' || (width += 'px');
			o.text = '<div id="' + randomDivId + '" style="text-align:center;height:' + height + ';width:' + width +
				'" data-html-differentiator="' + Math.random() + '"></div>' + o.text;
			var previousDraw = o.draw;
			o.draw = function() {
				//Замыкание же!
				previousDraw();
				$.jqplot(randomDivId, m.dataArray, m.options);
			};
			chas2.task.setTask(o);
		},


		/** @function chas2.task.modifiers.variativeABC
		 * Перемешать буквы латинского алфавита в заданиях, например, на геометрию
		 */
		variativeABC : (function() {
			var alph = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
			return function(variativeABCstrings, o) {
				o = o || {};
				var alph1 = alph.slice();
				if (o.preserve) {
					alph1 = alph1.filter(e => !o.preserve.includes(e));
				}
				var alph2 = alph1.slice().shuffle();
			
				var task = chas2.task.getTask();
				
				var originalPreference = task?.preference?.slice() || [];
				var originalAuthors = task?.authors?.slice() || [];

				var mappedTask = mapRecursive(
					task,
					function(str) {
						return ('' + str).cepZamena(alph1, alph2);
					}
				);

				if (variativeABCstrings) {
					for (let i = 0; i < variativeABCstrings.length; i++) {
						variativeABCstrings[i] =
							variativeABCstrings[i].cepZamena(alph1, alph2);
					}
				}
				
				mappedTask.preference = originalPreference;
				mappedTask.authors = originalAuthors;
				
				chas2.task.setTask(mappedTask);
			};
		})(),

		/** @function chas2.task.modifiers.multiplyAnswerBySqrt
		 * Добавить фразу "Ответ умножьте на $\sqrt{..}$." и домножить сам ответ.
		 * @param {Number} n Максимальное число, до которого можно домножать на корень
		 * @param {Boolean} opts.useMultiples Можно ли умножать/делить на конструкции вида 2\sqrt{3}
		 */
		multiplyAnswerBySqrt : function(n, opts) {
			var o = chas2.task.getTask();
			if (o.answers.length != 1){
				throw new TypeError('Fixme: cannot apply multiplyAnswerBySqrt() to multiple answers')
			}
			//Меняем запятую на точку для корректной работы Number
			var ans = Number(o.answers[0].replace(',', '.'));

			opts = opts || {};
			opts.useMultiples = opts.useMultiples || false;

			if ((ans*1000).isAlmostInteger()){
				//Ответ и так хорош!
				return;
			}

			var possibleMultipliers = [2,3];
			for (var i = 5; i <= n; i++){
				if(!i.isPolnKvadr()){
					possibleMultipliers.push(i);
				}
			}
			possibleMultipliers.shuffle();
			console.log(possibleMultipliers);
			for (var i of possibleMultipliers){
				if(sl1() && (ans/i.sqrt()*1000).isAlmostInteger()){
					o.text += ' Ответ разделите на $' + i.texsqrt(opts.useMultiples) + '$.';
					o.answers = [(ans / i.sqrt()).okrugldo((10).pow(-6)).ts()]
					chas2.task.setTask(o);
					return;
				} else if((ans*i.sqrt()*1000).isAlmostInteger()){
					o.text += ' Ответ умножьте на $' + i.texsqrt(opts.useMultiples) + '$.';
					o.answers = [(ans * i.sqrt()).okrugldo((10).pow(-6)).ts()]
					chas2.task.setTask(o);
					return;
				}
			}
			throw new RangeError('multiplyAnswerBySqrt(): can find no appropriate square root');
		},

		/** @function chas2.task.modifiers.multiplyAnswerByPI
		 * Добавить фразу "Ответ умножьте на $\PI$." и домножить сам ответ.
		 * Добавить фразу "Ответ разделите на $\PI$." и разделить сам ответ.
		 */
		multiplyAnswerByPI : function() {
			var o = chas2.task.getTask();
			if (o.answers.length != 1){
				throw new TypeError('Fixme: cannot apply multiplyAnswerByPI() to multiple answers')
			}
			//Меняем запятую на точку для корректной работы Number
			var ans = Number(o.answers[0].replace(',', '.'));

			if ((ans*1000).isAlmostInteger()){
				//Ответ и так хорош!
				return;
			}

			if ((ans / Math.PI * 1000).isAlmostInteger()) {
				o.text += ' Ответ разделите на $\\pi$.';
				o.answers = [(ans / Math.PI).okrugldo((10).pow(-6)).ts()]
				chas2.task.setTask(o);
				return;
			}

			if ((ans * Math.PI * 1000).isAlmostInteger()) {
				o.text += ' Ответ умножьте на $\\pi$.';
				o.answers = [(ans * Math.PI).okrugldo((10).pow(-6)).ts()]
				chas2.task.setTask(o);
				return;
			}

			throw new RangeError('multiplyAnswerByPI(): the answer is not integer when multiplied or divided by PI');
		},

		/** @function chas2.task.modifiers.roundUpTo
		 * Добавить фразу "Округлить до ..." и округлить сам ответ.
		 * @param {Number} n степень 10 (округлить до 10^n)
		 */
		roundUpTo : function(n) {
			var rndInt = [
				'десятков',
				'сотен',
				'тысяч',
				'десятков тысяч',
				'сотен тысяч',
				'миллионов',
				'десятков миллионов',
				'сотен миллионов',
				'миллиардов',
			];
			var rndFrac = [
				'десятых',
				'сотых',
				'тысячных',
				'десятитысячных',
				'стотысячных',
				'миллионных',
				'десятимилионных',
				'стомиллионных',
				'миллиардных',
			];
			var o = chas2.task.getTask();
			var ans = Number(o.answers[0].replace(',', '.')); //меняем запятую на точку для корректной работы Number
			var cntFrac = String(ans).includes('.') ? String(ans).split('.')[1].length : 0;
			var cntInt = String(ans).includes('.') ? String(ans).split('.')[0].length : String(ans).length;
			if(n < 0){
				var nAuto = (cntFrac < -n) || ((-n - 1) > 8) ? cntFrac : -n;
				nAuto = Math.min(nAuto, rndFrac.length);
				o.text += ' Ответ округлите до ' + (nAuto ? rndFrac[nAuto - 1] : 'целого') + '.';
				o.answers = Math.round(ans * Math.pow(10, nAuto)) / Math.pow(10, nAuto);
			}
			else if(n > 0) {
				var nAuto = (cntInt < n) || ((n - 1) > 8) ? cntInt : n;
				nAuto = Math.min(nAuto, rndInt.length);
				o.text += ' Ответ округлите до ' + (nAuto ? rndInt[nAuto - 1] : 'целого') + '.';
				o.answers = Math.round(ans / Math.pow(10, nAuto)) * Math.pow(10, nAuto);
			}
			else { //если параметр n не задан или равен 0
				o.text += ' Ответ округлите до целого.';
				o.answers = Math.round(ans);
			}
			chas2.task.setTask(o);
		},

		/** @function chas2.task.modifiers.addCanvasIllustration
		 * Добавить иллюстрацию на основе canvas
		 * @param {Number} o.width ширина canvas
		 * @param {Number} o.height высота canvas
		 * @param {Boolean} o.belowText расположить под текстом (по умолчанию false)
		 * @param {String} o.style стиль canvas
		 * @param {Function} o.paint функция отрисовки
		 */
		addCanvasIllustration : function(o) {
			var currentTask = chas2.task.getTask();
			var randomId = getRandomInt(1, 1000000000); // Случайный идентификатор canvas (на случай, если их окажется несколько).
			// Math.random() использовать нельзя - в id тэга не должно быть точки

			if (o.belowText) {
				chas2.task._.normalizeCanvasOptionsDisplay(o);
				currentTask.text = currentTask.text + '<br/>' + chas2.task._.generateCanvasTag(o, randomId) + '<br/>';
			} else {
				chas2.task._.normalizeCanvasOptions(o);
				currentTask.text = chas2.task._.generateCanvasTag(o, randomId) + currentTask.text;
			}
			var savedDrawFunction = currentTask.draw;
			var paint = o.paint; // На всякий случай сохраняем ссылку прямо на свойство объекта

			currentTask.draw = function() {
				if (savedDrawFunction instanceof Function) {
					savedDrawFunction();
				}
				var currentCanvas = document.getElementById('canvas' + randomId);
				var ct = currentCanvas.getContext('2d');
				paint(ct);

				$(currentCanvas).attr('id', '');
			};
			chas2.task.setTask(currentTask);

		},

		/** @function chas2.task.modifiers.askAboutPoint
		 * Спросить про точку
		 * @param {String} название точки
		 * @param {Array} координаты точки
		 */
		askAboutPoint : function(name, coordinates) {
			var currentTask = chas2.task.getTask();
			var what;
			var coord = sl(coordinates.length - 1);
			switch(coord){
				case 0:
					what = 'абсциссу';
				break;
				case 1:
					what = 'ординату';
				break;
				case 2:
					what = 'аппликату';
				break;

			}
			var answ = coordinates[coord];

			currentTask.text += ' Найдите ' + what + ' точки ' + name + '. ';
			currentTask.answers = [answ];
			chas2.task.setTask(currentTask);
		},

		/** @function NAtask.modifiers.allDecimalsToStandard
		Применяет .ts() ко всем цифрам с излишней точностью в задании.
		*/
		allDecimalsToStandard : function(p1) {
			var o = NAtask.getTask();
			o.text = o.text.allDecimalsToStandard(p1);
			o.analys = o.analys.allDecimalsToStandard(p1);
			NAtask.setTask(o);
		},

		/** @function NAtask.modifiers.assertSaneDecimals
		Вызывает ошибку при наличии слишком длинных десятичных дробей.
		*/
		assertSaneDecimals : function() {
			let o = NAtask.getTask();
			let insaneDecimal = /(\d|[.,]|\{[.,]\}){8}/;
			genAssert(!insaneDecimal.test(o.text), 'Текст задания содержит слишком длинные десятичные дроби');
			genAssert(!insaneDecimal.test(o.analys), 'Решение задания содержит слишком длинные десятичные дроби');
			genAssert(!insaneDecimal.test(o.answers.join('__')), 'Один из ответов задания содержит слишком длинные десятичные дроби');
		},
	},
};
