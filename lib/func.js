'use strict';
function okrugldo(a,b){
/**Округлить a с точностью до b*/
	if(!b)
		b=1;
	a=Math.round(a/b)*b;
	return a;
}
function sluchch(n,k,s){
/**Случайное число от n до k с шагом s.
Если s опущено - с шагом 1.
Если k опущено - от 0 до n.
Режимы печати (флажки на sh/pechmat.html) обычный режим не меняют:
- «преимущественно натуральные» (sluchch.forceIntegers): шаг, на который делится 1
  (0.5, 0.25, 0.2, 0.1, 0.001…), заменяется на 1, а числа берутся целые из диапазона:
  sl(0.1, 2, 0.001) — 1 или 2. Если целых в диапазоне меньше двух, шаг прежний;
- «только целые» (sluchch.onlyIntegers): дробный шаг заменяется на 1, целый шаг
  сохраняется, начало округляется вверх до целого, конец — вниз до последнего
  числа с этим шагом.
В обоих режимах диапазон, внутри которого целых нет вовсе (интервал (m; m+1),
например вероятность в (0; 1)), не трогается: sl(0.013, 0.089, 0.001) — как обычно.
Если n больше k, числа те же, что у sl(k, n), но шаг отсчитывается от n:
sl(-1, -5) — от -5 до -1, sl(390, 200, 195) — 390 или 195 (в режиме «только целые» —
только 390: 195 вне диапазона)*/

	// sl(x) — от 0 до x: переходим к двум границам до округления, иначе в режиме
	// «только целые» концом стало бы округлённое вверх x, и sl(3.2) давал бы 4
	if(k==undefined)
		return sluchch(0,n,1);

	if(!s)
		s=1;

	// Дальше — только режимы печати; обычный режим идёт сразу к последней строке
	if(sluchch.forceIntegers||sluchch.onlyIntegers){
		// Границы в обратном порядке: прямой диапазон от -n до -k с обратным знаком,
		// шаг по-прежнему отсчитывается от n (sluchch(2*c, 200, c) в 26892 при 2*c > 200
		// должен дать кратное c), а округление в режимах достаётся верной границе.
		// 0 - …, а не -…: иначе вместо нуля получился бы -0
		if(n>k)
			return 0-sluchch(-n,-k,s);

		// Целых в диапазоне нет вовсе — он внутри интервала (m; m+1): требование целости
		// не выполнить, и режимы его не трогают. Иначе sl(0.013, 0.089, 0.001) в режиме
		// «только целые» давал бы 0 или 1 (вне диапазона), и шаблон 320195 с do…while зависал
		if(Math.ceil(n)>k)
			return okrugldo(Math.random() * (k-n),s) + n;
	}

	// «Преимущественно натуральные»: шаг, на который делится 1 (0.5, 0.25, 0.2, 0.1, 0.001…), — на 1,
	// а границы — до целых внутри диапазона: sl(0.1, 2, 0.001) — 1 или 2 поровну, а не 0.1, 1.1 или 2.1.
	// Делимость — по 1/s, а не по 1%s: в двоичной арифметике 1%0.1 равно 0.0999…
	// Если целых в диапазоне меньше двух (sl(1.1, 2.5, 0.1)), шаг прежний:
	// иначе случайное число стало бы постоянным
	if(s<1&&sluchch.forceIntegers&&(1/s-Math.round(1/s)).abs()<1/1024/1024&&Math.ceil(n)+1<=k){
		s=1;
		n=Math.ceil(n);
		k=Math.floor(k);
	}

	if(sluchch.onlyIntegers){
		// Целый шаг (2, 5, НОК сторон…) с целым началом и так даёт целые числа: его не трогаем
		if(!Number.isInteger(s))
			s=1;
		n = Math.ceil(n);
		// Начало округлено вверх (целое в диапазоне есть, поэтому n не больше k), и диапазон
		// мог перестать делиться на шаг: конец — последнее число n + j*s, не большее k,
		// иначе округление выведет за k
		k = n + Math.floor((k - n) / s + 1e-9) * s;
	}

	return okrugldo(Math.random() * (k-n),s) + n;
}

function slKrome(a,p1,p2,p3){
/**Случайное число, кроме a:
если a - массив, то не содержащееся в нём;
если a - число или строка, то не равное ему;
если a - функция, принимающая параметр - то не удовлетворяющее ей (т. е. чтобы функция вернула 0, false, undefined и т.д.)
	пример использования с функцией:
	slKrome(function(x){return x.isPolnKvadr()}, 1, 100) - случайное число от 1 до 100, не являющееся полным квадратом
*/
	var b;
	// В режиме «преимущественно натуральные» дробный шаг sl заменён на 1, и условие, которому
	// по смыслу нужны дробные числа, целыми не выполнить: миллион попыток — 34 мс на каждую
	// попытку retryWhileError, а их у шаблона до миллиона. Поэтому в режиме — тысяча попыток,
	// а затем та же выборка без режима (slKromeWithoutForceIntegers), как в retryWhile…
	// (lib/func_assert.js): шаблон получает дробное число, а не ошибку
	var attempts = sluchch.forceIntegers ? 1000 : 1000000;

	if(a.isNumber || a.isString){
		for(let i = 0; i < attempts; i++){
			b=sl(p1,p2,p3);
			if(b!=a){
				return b;
			}
		}
		return slKromeWithoutForceIntegers(a,p1,p2,p3);
	}else if(a.isArray){
		if(!a.length){
			return sl(p1,p2,p3);
		}
		for(let i = 0; i < attempts; i++){
			b=sl(p1,p2,p3);
			if(!a.hasElem(b)){
				return b;
			}
		}
		return slKromeWithoutForceIntegers(a,p1,p2,p3);
	}else if(a.isFunction){
		for(let i = 0; i < attempts; i++){
			b=sl(p1,p2,p3);
			if(!a(b)){
				return b;
			}
		}
		return slKromeWithoutForceIntegers(a,p1,p2,p3);
	}else
		console.error('Первый параметр функции slKrome должен быть числом, строкой, массивом или функцией.');
	return b;
}

// Попытки slKrome в режиме «преимущественно натуральные» кончились: целые не подходят.
// Та же выборка без режима, затем режим возвращается. Без режима — прежняя ошибка
function slKromeWithoutForceIntegers(a,p1,p2,p3){
	if(!sluchch.forceIntegers)
		throw "Too hard restrictions for slKrome()";
	sluchch.forceIntegers = false;
	try{
		return slKrome(a,p1,p2,p3);
	}finally{
		sluchch.forceIntegers = true;
	}
}

function sluchDel(a){
/**Случайный делитель числа a*/
	return a.sluchDel();
}

function sluchiz(a,n){
/**Массив n случайных неповторяющихся элементов массива a*/
	if(!(n>=1))
		n=1;
	var b=a.slice();
	b.shuffle();
	b.length=n;
	return b;
}

function chislit(a,s1,s2,s5){
/**Вспомогательная процедура. Форма слова выбирается по модулю числа,
поэтому отрицательные числа согласуются так же, как положительные:
«-4 градуса», «-21 градус», «-5 градусов».*/
	a=Math.abs(a)%100;

	if(!a.isAlmostInteger())
		return s2;

	if((a>=5)&&(a<=20))
		return s5;

	a=a%10;
	if(a==1)
		return s1;

	if((a<=4)&&(a>=2))
		return s2;

	return s5;
}

function chislitM(p1,p2,p3,p4,tex,nots,separator){
	if(Object.prototype.toString.call(separator) !== '[object String]') {
		// Sometimes I hate JS!
		separator = ' ';
	}

	let number = '';
	if(tex && nots){
		number = '$' + p1 + '$';
	} else 	if(tex && !nots){
		number = '$' + p1.ts(true) + '$';
	} else 	if(!tex && nots){
		number = '' + p1;
	} else { // !tex && !nots
		number = p1.ts();
	}

	return number + separator + chislit(p1,p2,p3,p4);
}

function chislitlx(p1,p2,p3,separator){
/**Число p1 и слово p2 из словаря lx, согласованные в падеже p3: 'r', 'd', 'v', 't', 'p'
(по умолчанию именительный); '$' в p3 — число в формуле, '.' — без .ts().
При дробном числе — родительный единственного в любом падеже: «1,5 литра», «478,59 метра»,
«2,5 населённого пункта», «1,5 ежа» (полтора ежа).
Винительный одушевлённого (odu = 1) при числе ровно 2, 3 или 4 — форма родительного
множественного: «вижу 2 ежей» (двух ежей), «купила 3 кукол». У составных числительных
на два, три, четыре винительный совпадает с именительным: «22 ежа» (двадцать два ежа);
у числительных на один — винительный единственного: «21 ежа» (двадцать одного ежа).*/

	let options = String(p3 || '');
	let tex  = !!(1+options.search(/\$/g));
	options  =  options.replace(/\$/g, '');
	let nots = !!(1+options.search(/\./g));
	options  =  options.replace(/\./g, '');

	var rez=sklonlxkand(p2,undefined,0);
	// Number(): число может прийти строкой — chislitlx(`${N}`, 'месяц') (как в chislitM и chislit)
	if(!Number(p1).isAlmostInteger())
		return chislitM(p1, rez.re, rez.re, rez.re, tex, nots, separator);
	switch(options){
		case 'r': return chislitM(p1,	rez.re,	 rez.rm,                rez.rm, tex, nots, separator);
		case 'd': return chislitM(p1,	rez.de,	 rez.dm,                rez.dm, tex, nots, separator);
		case 'v': return chislitM(p1,	rez.ve,
			(rez.odu == 1 && [2, 3, 4].includes(Math.abs(p1))) ? rez.rm : (rez.r2?rez.r2:rez.re),
			rez.rm, tex, nots, separator);
		case 't': return chislitM(p1,	rez.te,	 rez.tm,                rez.tm, tex, nots, separator);
		case 'p': return chislitM(p1,	rez.pe,	 rez.pm,                rez.pm, tex, nots, separator);
		case 'i':
		default : return chislitM(p1,	rez.ie,	(rez.r2?rez.r2:rez.re),	rez.rm, tex, nots, separator);
	}
}

function multiplierPhrase(k, inWords) {
/**Кратность «в k раз(а)» - для «больше», «выше», «шире» и т.п.
inWords истинно - словами, как у ФИПИ («вдвое», «в полтора раза»; если для k
слов нет в om.multiplierWords - числом), ложно - числом («в $2$ раза»,
«в $1{,}5$ раза», «в $5$ раз»), не задано - случайно, при каждом вызове заново.*/
	if (inWords === undefined) {
		inWords = sl1();
	}
	let words = om.multiplierWords[k];
	if (inWords && words) {
		return words.iz();
	}
	return 'в ' + chislitlx(k, 'раз', '$');
}

function declensionOfAdjectives(number, adjective) {
/**Склонение прилагательных с числительными**/
	adjective = sklonlxkand(adjective);
	return chislitM(number, adjective.ie, adjective.rm, adjective.rm);
}

function ordinalNumber(number,p,gen){
	if(om.porchisl[number]){
		return om.porchisl[number][p][gen];
	}
	return '' + number + '-' + om.porchisl[1][p][gen].substr(5);
}

/**
 * Количественное числительное словами в заданном падеже: «четырёх», «двумястами», «двух тысяч».
 * Парная функция к ordinalNumber(): та даёт «четвёртый», эта — «четыре».
 * Нужна всюду, где число в тексте пишут словом, как у ФИПИ:
 * 'Жребий может выпасть каждому из ' + cardinalNumber(kol, 'r') + ' детей'.
 * Слова и окончания — из npm-пакета numeralize-ru (lib/load-chas-lib.js).
 * Существительное с числом не согласует — для этого chislitlx().
 *
 * Винительный падеж — как у неодушевлённых: «вижу два дома». С одушевлёнными
 * у 1–4 винительный совпадает с родительным: «вижу двух котов» — cardinalNumber(2, 'r').
 * Составные — снова как у неодушевлённых: «вижу двадцать два кота» — cardinalNumber(22, 'v').
 *
 * @param {number} number Целое от 0 до 999 999 999 999 999 (до квадриллиона)
 * @param {string} [p='i'] Падеж: 'i', 'r', 'd', 'v', 't', 'p' — как в lx и ordinalNumber()
 * @param {number} [gen=0] Род: 0 — мужской, 1 — женский, 2 — средний; слышен у 1 и 2: «одна», «две»
 * @returns {string} Числительное словами, например 'четырёх'
 * @example
 * cardinalNumber(4, 'r');// 'четырёх' — «каждому из четырёх детей»
 * cardinalNumber(2, 'i', 1);// 'две' — «две подруги»
 * cardinalNumber(1200, 't');// 'тысячей двумястами'
 * cardinalNumber(21000, 'r');// 'двадцати одной тысячи'
 */
function cardinalNumber(number, p, gen) {
	var cases = ['i', 'r', 'd', 'v', 't', 'p'];
	p = p || 'i';
	gen = gen || 0;

	if (!Number.isInteger(number) || number < 0 || number >= 1e15) {
		throw new Error('cardinalNumber: поддерживаются целые от 0 до 999 999 999 999 999, получено ' + number);
	}
	if (cases.indexOf(p) < 0) {
		throw new Error('cardinalNumber: неизвестный падеж ' + p);
	}
	if ([0, 1, 2].indexOf(gen) < 0) {
		throw new Error('cardinalNumber: род должен быть 0, 1 или 2, получено ' + gen);
	}

	// Порядок родов и падежей в numeralize-ru тот же: GENDER_MASCULINE = 0 … CASE_PREPOSITIONAL = 5
	var words = numeralizeRu()(number, gen, cases.indexOf(p));
	// «тысяча двести», а не канцелярское «одна тысяча двести»: единица перед тысячей
	// (миллионом, …) в начале числа не пишется. Внутри числа остаётся: «миллион одна тысяча»
	return words.replace(/^(?:один|одна|одного|одной|одному|одним|одном|одну) (?=тысяч|миллион|миллиард|триллион)/, '');
}

/**
 * Функция numeralize из numeralize-ru. В браузере и в раннере шаблонов (бандл — обычный
 * скрипт) UMD-обёртка пакета делает её глобальной. Если бандл подключён через require
 * (node-тесты, test/run-node-tests.js), та же обёртка отдаёт её в module.exports бандла,
 * а не в глобальный объект, — тогда берём сам пакет.
 */
function numeralizeRu() {
	if (typeof numeralize === 'function') {
		return numeralize;
	}
	return require('numeralize-ru');
}

var Drob={};

Drob.prov=function(p1){
	p1=Drob.fixN(p1);
	return !!p1.ch&&!!p1.zn;
}

Drob.fixN=function(p1){
	if(p1.isNumber)
		p1={ch:p1,zn:1};
	return p1;
}

Drob.sokr=function(p1){
	p1=Drob.fixN(p1);
	if(!Drob.prov(p1))return null;
	if(p1.zn<0){
		p1.ch*=-1;
		p1.zn*=-1;
	}
	var a1=p1.ch.nod(p1.zn);
	p1.ch/=a1;
	p1.zn/=a1;
	return p1;
}

function clone(obj){
	if(obj == null || typeof(obj) != 'object')
		return obj;

	var temp = {};
	if (obj instanceof Array)
		temp = [];
	for(var key in obj)
		if(obj[key] === undefined)
			temp[key]=undefined;
		else if(obj[key].isArray)
			temp[key]=obj[key].slice();
		else
			temp[key] = clone(obj[key]);
	return temp;
}

function sl1(){
	return Math.random().round();
}

function sp(a){//Я просто оставлю это здесь
	for(var i=0,c=a.split('\''),b=[];i<c.length;i++)
		b=b.concat(i%2?c[i]:c[i].split(' '));
	for(var i=0;i<b.length;b.splice(i,!b[i++])){};
	return b;
}

function cvet(a){
	return '#'+a.r.toString(16).dopdo('0',2)+a.g.toString(16).dopdo('0',2)+a.b.toString(16).dopdo('0',2);
}

function proporMezhdu(a,b,pr){
	return a.proporMezhdu(b,pr);
}

function cvetMezhdu(a,b,pr){
	return cvet({
		r:proporMezhdu(a.r,b.r,pr).round(),
		g:proporMezhdu(a.g,b.g,pr).round(),
		b:proporMezhdu(a.b,b.b,pr).round(),
	});
}

function perevodVelichin(a){
/**Наброски движка про перевод величин*/
	var edIzm=a.iz(2);
	var ishIzm=edIzm[0];
	var rezIzm=edIzm[1];
	var koef=sl(0.1,9.9,0.1)*10 .pow(sl(-1,1));
	var otv=koef*ishIzm[1]/rezIzm[1];
	window.vopr.txt='Выразите '+chislitlx(koef,ishIzm[0])+' в '+lx[rezIzm[0]].pm;
	window.vopr.ver=[otv.ts()];
}

function s3ug(Ax,Ay,Bx,By,Cx,Cy){
/**Площадь треугольника по координатам трёх вершин.*/
	return 0.5*(Ax*By+Ay*Cx+Bx*Cy-By*Cx-Cy*Ax-Ay*Bx).abs();
}

function isZ(n){
/**Является ли n целым числом.*/
	return n.isZ();
}

function isPolnKvadr(n){
/**Является ли n полным квадратом.*/
	return n.isPolnKvadr();
}

function hasErrors(p,bdr){
	if(p==undefined)
		return 'undefined; '
	if(p.isFunction)
		return 0;
	var rez='';
	if(p.isNumber)
		p=''+p;
	if(p.isString){
		if(p.match(/NaN/))
			rez+='NaN; ';
		if(p.match(/undefined/))
			rez+='undefined; ';
		if(p.match(/Infinity/))
			rez+='Infinity; ';
		if(p.match(/[.,][0-9]*00000/))
			rez+='00000; ';
		if(!bdr && p.reverse().match(/[0-9]{6,}[.,](?!0("|sir))/))
			rez+='6 и более цифр после десятичной запятой '+
				'(если так и должно быть, установите vopr.kat.bdr значение 1; ';
	}
	if(p.isArray){
		for(var i=0;i<p.length;i++){
			rez+=hasErrors(p[i]);
		}
	}
	return rez;
}

function rang_mat(A){//Отсюда: http://liloisproj.narod.ru/mat_rang.htm
	var i=A.length;
	var j=A[0].length;
	var q = Math.min(i,j);

	while(q) // проверка: порядок матрицы меньше или равен минимальному из размеров матрицы?
	{ // если да
		var B = []; // создаем новую матрицу размера q
		for(var w=0;w<q;w++)
			B[w]=[];

		for(var a=0;a<(i-(q-1));a++) // тут начинается перебор матриц q-го порядка
		{
			for(var b=0;b<(j-(q-1));b++)
			{
				for(var c=0;c<q;c++)
				{
					for(var d=0;d<q;d++)
					{
						B[c][d] = A[a+c][b+d];
					}
				}

				if(B.det()) // если определитель матрицы отличен от нуля
				{ // то
					return q; // присваиваем рангу значение q
				}
			}
		}
		q--;
	}
	return 0;
}

function getLen(x1, x2, y1, y2){
	return Math.sqrt( Math.pow(x1-x2, 2)+Math.pow(y1-y2, 2) );
}

function getRandomInt(min, max){
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeStruct(strNames){
	var names = strNames.split(' ');
	var count = names.length;
	function constructor(){
		for (var i = 0; i < count; i++){
			this[names[i]] = arguments[i];
		}
	}
	return constructor;
}

function make2Array(ch,k) {
/**из числа делает массив 0 и 1 с количеством элементов k*/
	var x=[];
	for (var i=0; i<k; i++) {
		var t=ch % 2;
		ch = Math.floor(ch / 2);
		x.push(t);
	}
	return x;
}

function roughHTML2LaTeX(str){
	str = '' + str; // In case if not a string!

	// Support for HTML tables (обрабатываем ПЕРВЫМИ, чтобы получить немодифицированный HTML)
	// Используем временные маркеры, чтобы защитить обработанные таблицы от дальнейших замен
	var tableMarkers = [];
	str = str.replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, function(match, inner) {
		var rows = inner.match(/<tr[^>]*>([\s\S]*?)<\/tr>/gi) || [];
		if (rows.length === 0) return match;

		var firstRowCells = rows[0].match(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi) || [];
		var colCount = firstRowCells.length;
		if (colCount === 0) return match;

		var preamble = '|' + Array(colCount).fill('c|').join('');
		var latex = '\\begin{tabular}{' + preamble + '}\n\\hline\n';

		// Match full row tags to check for <th>
		var rowMatches = inner.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || [];
		rowMatches.forEach(function(row) {
			var cells = row.match(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi) || [];
			var cellContents = cells.map(function(cell) {
				var isCellHeader = cell.toLowerCase().indexOf('<th') !== -1;
				var content = cell.replace(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/i, '$1').trim();
				var latexContent = roughHTML2LaTeX(content);
				return isCellHeader ? '\\textbf{' + latexContent + '}' : latexContent;
			});

			latex += cellContents.join(' & ') + ' \\\\\n\\hline\n';
		});

		latex += '\\end{tabular}\n% ' + match.replace(/%/g, '\\%').replace(/\n/g, ' ');
		
		// Сохраняем результат и возвращаем временный маркер
		var marker = '___TABLE_PLACEHOLDER_' + tableMarkers.length + '___';
		tableMarkers.push(latex);
		return marker;
	});

	// Теперь применяем все остальные замены (они НЕ затронут обработанные таблицы)
	str = str.
		// Escape LaTeX comments,
		// but don't ruin if they've been already escaped!
		replace(/\\?%/g, '\\%').
		replace(/<br>/gi, '\\\\').
		replace(/<br\/>/gi, '\\\\').
		replace(/<b>/gi, '\\textbf{').
		replace(/<\/b>/gi, '}').
		replace(/\" /g, '"\\space ').
		// Знак ударения - комбинируемый символ U+0301 после буквы (так у ФИПИ
		// пишут «уже» и «большим» с ударением). pdflatex с T2A и inputenc его
		// не знает: «Unicode character (U+0301) not set up for use with LaTeX»,
		// и PDF не собирается. Поэтому ставим ударение командой \'{}
		replace(/([^\s\\{}$])\u0301/g, "\\'{$1}");

	// Восстанавливаем обработанные таблицы из маркеров
	tableMarkers.forEach(function(latex, index) {
		str = str.replace('___TABLE_PLACEHOLDER_' + index + '___', latex);
	});

	// Just throw canvases out!
	str = str.
		replace(/\n?<canvas/gi, '\n%<canvas').
		replace(/\n?<\/canvas>/gi, '\n%</canvas>\n%\includegraphics{}\n');
	// And the same for images!
	str = str.
		replace(/\n?<img/gi, '\n%<img').
		replace(/\n?<\/img>/gi, '\n%</img>\n%\includegraphics{}\n');

	// TODO: treat images, expecially base64-encoded, more rigorously

	return str.trim();
}

function slLetter(b) {
/**генерирует случайную букву английского алфавита*/
	var a = '';
	if (!b)
		a = String.fromCharCode('a'.charCodeAt(0)+sluchch(25));
	else {
		if (b.isString) {
			var temp = b.charCodeAt(0)-'a'.charCodeAt(0);
			a = String.fromCharCode('a'.charCodeAt(0)+slKrome(temp,25));
		}
		else if (b.isArray) {
			var temp=[];
			for (var i=0; i<b.length; i++)
				temp[i] = b[i].charCodeAt(0)-'a'.charCodeAt(0);
			a = String.fromCharCode('a'.charCodeAt(0)+slKrome(temp,25));
		}
	}
	return a;
}

/**
 * Изменяет форму глагола в прошедшем времени в зависимости от рода существительного.
 * Обычные глаголы на -л получают -а/-о/-и (купил -> купила), прочие - -ла/-ло/-ли
 * (мог -> могла). Неправильные формы (нёс -> несла, шёл -> шла, жёг -> жгла)
 * берутся из словаря lib/lxglagol.js по самому длинному подходящему окончанию,
 * поэтому приставочные глаголы работают сами (нашёл -> нашла, привёз -> привезла).
 * Возвратные глаголы обрабатываются вместе с остальными: -ся -> -сь (нёсся -> неслась).
 *
 * @param {string} verb - Глагол в прошедшем времени мужского рода.
 * @param {string|object|number} nounOrRod - Существительное в именительном падеже, объект с полем rod или число, указывающее на род (0 - муж, 1 - жен, 2 - ср, 3 - мнж).
 * @returns {string} Изменённый глагол.
 * @throws {Error} Если verb или nounOrRod не определены.
 */
function selectVerbGender(verb, nounOrRod) {
	if (typeof verb === 'undefined') {
		throw new Error('Verb must be defined');
	}
	if (typeof nounOrRod === 'undefined') {
		throw new Error('nounOrRod must be defined');
	}

	let rod;
	switch(true) {
		case nounOrRod.rod !== undefined: // род уже определён у слова
			rod = nounOrRod.rod;
			break;
		case (1 * nounOrRod == nounOrRod): // род передан в виде числа
			rod = nounOrRod;
			break;
		default: // род определяется по слову
			rod = sklonlxkand(nounOrRod).rod; 
	}

	rod = 1 * rod;
	if (!rod) {
		return verb; // мужской род: форма исходная
	}

	let postfix = '';
	let base = verb;
	if (/ся$/.test(base)) { // возвратный глагол: -ся -> -сь после гласной (несла -> неслась)
		base = base.slice(0, -2);
		postfix = 'сь';
	}

	let forms;
	// Неправильные формы: самое длинное подходящее окончание из lxglagol
	for (let ending of lxglagolEndings) {
		if (base.endsWith(ending)) {
			let stem = base.slice(0, -ending.length);
			forms = lxglagol[ending].map(function(form) { return stem + form; });
			break;
		}
	}
	// Обычные глаголы на -л: купил -> купила/купило/купили
	if (!forms && /л$/.test(base)) {
		forms = [base + 'а', base + 'о', base + 'и'];
	}
	// Прочие (мог, рос, тёр, мёрз, умер...): -ла/-ло/-ли
	if (!forms) {
		forms = [base + 'ла', base + 'ло', base + 'ли'];
	}

	return forms[rod - 1] + postfix;
}

/**
 * Формирует краткое причастие нужного рода/числа
 * @param {string} participle - полное причастие (например, "зарегистрированный")
 *        или краткая форма мужского рода ("готов"); слова с беглой гласной из lib/lxkratk.js —
 *        в любой из двух форм ("равный" и "равен" -> "равен", "равна", "равно", "равны")
 * @param {number|object} nounOrRod - род (0-муж, 1-жен, 2-сред, 3-мнж) или объект со свойством .rod
 * @returns {string} краткое причастие нужной формы
 */
function selectParticipleGender(participle, nounOrRod) {
	if (typeof participle === 'undefined') {
		throw new Error('Participle must be defined');
	}
	if (typeof nounOrRod === 'undefined') {
		throw new Error('nounOrRod must be defined');
	}

	let rod;
	switch(true) {
		case nounOrRod.rod !== undefined: // род уже определён у слова
			rod = nounOrRod.rod;
			break;
		case (1 * nounOrRod == nounOrRod): // род передан в виде числа
			rod = nounOrRod;
			break;
		default: // род определяется по слову
			rod = sklonlxkand(nounOrRod).rod;
	}

	// Неправильные краткие формы (беглая гласная) - из словаря lxkratk (lib/lxkratk.js),
	// и по краткой форме мужского рода («равен»), и по полной («равный»: lxkratkPoln).
	// hasOwnProperty, а не lxkratk[participle]: иначе 'constructor' нашёлся бы у Object.prototype
	let masculine = Object.prototype.hasOwnProperty.call(lxkratkPoln, participle) ? lxkratkPoln[participle] : participle;
	if (Object.prototype.hasOwnProperty.call(lxkratk, masculine)) {
		return (1 * rod === 0) ? masculine : lxkratk[masculine][1 * rod - 1];
	}

	// Убираем окончание полного причастия (-нный, -ный, -тый, -вший, -ший и т.д.)
	// и формируем краткую форму

	// Причастия на -нный/-ная/-ное/-ные -> краткие: -н, -на, -но, -ны
	if (/нный$/.test(participle)) {
		const base = participle.replace(/нный$/, 'н');
		return base + ['', 'а', 'о', 'ы'][rod];
	}

	// Причастия на -ный (после шипящих и ц): печёный, стриженый
	if (/ный$/.test(participle)) {
		const base = participle.replace(/ный$/, 'н');
		return base + ['', 'а', 'о', 'ы'][rod];
	}

	// Причастия на -тый: закрытый, открытый
	if (/тый$/.test(participle)) {
		const base = participle.replace(/тый$/, 'т');
		return base + ['', 'а', 'о', 'ы'][rod];
	}

	// Причастия на -вший: читавший, писавший
	if (/вший$/.test(participle)) {
		const base = participle.replace(/вший$/, 'в');
		return base + ['', 'а', 'о', 'и'][rod];
	}

	// Причастия на -ший: несший, шедший
	if (/ший$/.test(participle)) {
		const base = participle.replace(/ший$/, 'ш');
		return base + ['', 'а', 'о', 'и'][rod];
	}

	// Краткие причастия/прилагательные мужского рода (уже без окончания)
	// Например: готов, зарегистрирован, открыт, закрыт
	// Нужно добавить окончания для других родов: -а, -о, -ы
	if (/[бвгджзйклмнпрстфхцчшщ]$/.test(participle)) {
		// Слово оканчивается на согласную - это мужской род краткой формы
		return participle + ['', 'а', 'о', 'ы'][rod];
	}
	
	return participle;
}

function genPifag(maxSide){
	/** Случайная пифагорова тройка [меньший катет, больший катет, гипотенуза]
	 * с гипотенузой не больше maxSide. По умолчанию maxSide = 125: такой была наибольшая гипотенуза
	 * у прежнего genPifag(), который брал тройку из om.pifagtr с множителем от 1 до 5.
	 * Тройка выбирается вызовом sl() среди всех троек (и примитивных, и кратных) с гипотенузой
	 * не больше maxSide. Все тройки лежат в кэше genPifag.cache, отсортированные по гипотенузе.
	 * Кэш строится при первом вызове и покрывает гипотенузы как минимум до 125;
	 * если запрошена гипотенуза больше, чем покрывает кэш, кэш перестраивается до неё
	 * (по формуле Евклида: до 1000 это 881 тройка, около 2 мс при первом построении).
	 * Возвращается копия тройки, кэш шаблон не испортит.
	 * Узнаваемые тройки для методических целей — по-прежнему om.pifagtr. */
	if (maxSide === undefined)
		maxSide = 125;
	if (!Number.isFinite(maxSide) || maxSide < 5)
		throw new RangeError('genPifag: maxSide должно быть числом не меньше 5, получено ' + maxSide);
	maxSide = Math.floor(maxSide);
	if (maxSide > genPifag.cache.maxSide) {
		let cacheMaxSide = Math.max(maxSide, 125);
		let triples = [];
		for (let m = 2; m * m + 1 <= cacheMaxSide; m++) {
			for (let n = 1; n < m; n++) {
				if ((m - n) % 2 !== 1 || m.nod(n) !== 1)
					continue;
				let hypotenuse = m * m + n * n;
				for (let k = 1; k * hypotenuse <= cacheMaxSide; k++) {
					let legs = [k * (m * m - n * n), k * 2 * m * n].sort((a, b) => a - b);
					triples.push([legs[0], legs[1], k * hypotenuse]);
				}
			}
		}
		triples.sort((t1, t2) => t1[2] - t2[2] || t1[0] - t2[0]);
		genPifag.cache = {maxSide: cacheMaxSide, triples: triples};
	}
	let count = 0;
	while (count < genPifag.cache.triples.length && genPifag.cache.triples[count][2] <= maxSide)
		count++;
	return genPifag.cache.triples[sl(0, count - 1)].slice();
}
genPifag.cache = {maxSide: 0, triples: []};

function mapRecursive(obj,fun){
	if(obj===undefined || obj.isNumber || obj.isString){
		return fun(obj);
	}
	if(obj.isFunction){
		return obj;
	}
	if(obj.isArray){
		var len=obj.length;
		var rez=[];
		for(var i=0;i<len;i++){
			rez[i]=mapRecursive(obj[i],fun);
		}
		return rez;
	}
	if(obj.isObject){
		var rez={};
		for(var chto in obj){
			rez[chto]=mapRecursive(obj[chto],fun);
		}
		return rez;
	}
	return obj;
}

function compareObjects(a,b,propList){
	var len=propList.length;
	for(var i=0;i<len;i++){
		if(a[propList[i]]<b[propList[i]])
			return -1;
		else if (a[propList[i]]>b[propList[i]])
			return 1;
	}
	return 0;
}

function safeinc(obj,prop){
	if(!obj[prop])
		obj[prop]=1;
	else
		obj[prop]++;
}

function setProps(obj,props){
	for(var chto in props){
		obj[chto]=props[chto];
	}
}

function isCppCode(code){
	return /int\s+main\s*\(.*\)/.test(code);
}

function generateSuperincSequence(length, start, mingap, maxgap) {
	if (start === undefined) {
		start = 1;
	}
	if (mingap === undefined) {
		mingap = 1;
	}
	if (maxgap === undefined) {
		maxgap = 16; // От балды
	}
	var seq = [start];
	while (seq.length < length) {
		seq.push(seq.sum()+sl(mingap,maxgap));
	}
	return seq;
}

function graph9AdrawAxes_20_300(ct){
	//TODO: vary the parameters
	var h = 300;
	ct.lineWidth = 0.5;
	ct.setka(20, 20);
	ct.lineWidth = 1.5;
	ct.translate(-10, -10);
	ct.drawArrow(h / 2, h - 10, h / 2, 30);
	ct.drawArrow(30, h / 2, h - 10, h / 2 );
	//ХУ
	ct.font = "12px liberation_sans";
	ct.fillText(`y`, h / 2 + 5, 30);
	ct.fillText(`x`, h - 20, h / 2 + 13);
	ct.font = "10px liberation_sans";
	ct.fillText(`1`, 170, 160);
	ct.fillText(`1`, 140, 140);
	ct.fillText(`0`, 140, 160);
	ct.translate(10, 10);
}

function graph9AmarkCircles(ct, XY, maxQuantity, radius){
	if(maxQuantity !== undefined){
		XY = XY.iz(maxQuantity).filter(function(e){return e;});
	}
	radius || (radius = 3);
	for (let i = 0; i < XY.length; i++){
		ct.fillKrug(XY[i][0], XY[i][1], radius);
	}
}

function graph9AdrawFunction(ct, f, o){
	o.maxY || (o.maxY = +Infinity);
	o.minY || (o.minY = -Infinity);

	if (f instanceof Array){
		for(let fun of f){
			graph9AdrawFunction(ct, fun, o);
		}
		return;
	}

	for (let i = o.minX; i <= o.maxX; i += o.step)
		if (f(i - o.step) <= o.maxY && f(i - o.step) >= o.minY && f(i) <= o.maxY && f(i) >= o.minY)
			ct.drawLine(i - o.step, f(i - o.step), i, f(i));
}

function primeFactors(number) {
	let factors = [];
	for (let i = 2; i <= number; i++) {
		while (i.isPrime() && number % i === 0) {
			factors.push(i);
			number /= i;
		}
	}
	return factors;
}

function coordinatesMiddleOfSegment(x1, y1, x2, y2) {
	/** Находит координаты середины отрезка по его концам*/
	return [0.5 * (x1 + x2), 0.5 * (y1 + y2)];
}

function segmentIntersectionCount(x1, y1, x2, y2, x3, y3, x4, y4) {
	/** Число точек пересечения двух отрезков, заданных плоскими координатами концов:
	 * первый — (x1, y1)-(x2, y2), второй — (x3, y3)-(x4, y4).
	 * Обёртка над Array.prototype.mt_otrPeres (lib/array_mt.js): возвращает 0, 1 или Infinity.
	 * Векторы-массивы [x1, y1, x2, y2] удобно передавать так: segmentIntersectionCount(...vectorA, ...vectorB).*/
	return [{x: x1, y: y1}, {x: x2, y: y2}, {x: x3, y: y3}, {x: x4, y: y4}].mt_otrPeres();
}

function labelPositionAwayFrom(point, from, distance) {
	/** Точка для подписи точки point: на расстоянии distance от неё, в направлении от точки from.
	 * Например, подпись вершины фигуры — наружу от её центра.
	 * Точки — объекты с полями x и y; point и from не должны совпадать */
	let dx = point.x - from.x;
	let dy = point.y - from.y;
	let length = Math.hypot(dx, dy);
	return {
		x: point.x + distance * dx / length,
		y: point.y + distance * dy / length,
	};
}

function labelPositionOutsideSegment(point, segmentStart, segmentEnd, from, distance) {
	/** Точка для подписи точки point, лежащей на отрезке от segmentStart до segmentEnd:
	 * на расстоянии distance по нормали к отрезку, с той стороны, где нет точки from.
	 * Например, подпись точки на стороне фигуры — наружу, если from — центр фигуры.
	 * Точки — объекты с полями x и y; from не должна лежать на прямой отрезка */
	let normalX = segmentEnd.y - segmentStart.y;
	let normalY = segmentStart.x - segmentEnd.x;
	if (normalX * (point.x - from.x) + normalY * (point.y - from.y) < 0) {
		normalX = -normalX;
		normalY = -normalY;
	}
	return labelPositionAwayFrom(point, { x: point.x - normalX, y: point.y - normalY }, distance);
}

function segmentsFromConnectionMatrix(points, connectionMatrix) {
	/** Отрезки фигуры по матрице смежности в формате ctx.drawFigure():
	 * истинный элемент connectionMatrix[i][j] задаёт отрезок points[i+1] — points[j].
	 * Возвращает массив пар точек в порядке обхода матрицы.
	 * Рёбра не нужно перечислять вручную второй раз: они уже заданы матрицей. */
	let segments = [];
	connectionMatrix.forEach((row, i) => {
		row.forEach((col, j) => {
			if (col) {
				segments.push([points[i + 1], points[j]]);
			}
		});
	});
	return segments;
}

function labelPositionAwayFromSegments(point, segments, distance, directions) {
	/** Точка для подписи точки point в стороне от отрезков фигуры:
	 * из directions равномерных направлений (по умолчанию 12) на расстоянии distance
	 * выбирается то, где расстояние до ближайшего отрезка segments максимально.
	 * При равенстве берётся первое направление (вдоль оси X). Зазоры сравниваются
	 * с допуском 1e-9: направления, равные с точностью до округления
	 * (например, симметричные относительно отрезков), считаются равными,
	 * и выбор между ними не зависит от последнего бита вычислений.
	 * Точки — объекты с полями x и y; segments — массив пар точек,
	 * например из segmentsFromConnectionMatrix(). */
	if (!Number.isFinite(distance))
		throw new TypeError('labelPositionAwayFromSegments: distance должно быть числом, получено ' + distance);
	if (directions === undefined)
		directions = 12;
	if (!Number.isInteger(directions) || directions < 1)
		throw new RangeError('labelPositionAwayFromSegments: directions должно быть целым положительным числом, получено ' + directions);
	let tolerance = 1e-9;
	let best = null;
	let bestGap = -Infinity;
	for (let k = 0; k < directions; k++) {
		let angle = 2 * Math.PI * k / directions;
		let candidate = {
			x: point.x + distance * Math.cos(angle),
			y: point.y + distance * Math.sin(angle),
		};
		let gap = Infinity;
		segments.forEach((segment) => {
			let d = distanceFromPointToSegment(candidate, segment[0], segment[1]);
			if (d < gap) {
				gap = d;
			}
		});
		if (gap > bestGap + tolerance) {
			bestGap = gap;
			best = candidate;
		}
	}
	return best;
}

function calculateEndpointLineAtAngle (x, y, angle, length) {
	/** Вычисляет координаты конечной точки для линии заданной длины под заданным углом */
	let coordinateX = x + angle.cos() * length;
	let coordinateY = y + angle.sin() * length;
	return {x: coordinateX, y: coordinateY};
};

/**
 * Окружность ли это: Circle из @flatten-js/core или объект {center: {x, y}, radius} (или r)
 */
function isCircleObj(obj) {
	return obj !== null && typeof obj === 'object' &&
		obj.center !== null && typeof obj.center === 'object' &&
		typeof obj.center.x === 'number' &&
		typeof obj.center.y === 'number' &&
		typeof (obj.radius !== undefined ? obj.radius : obj.r) === 'number';
}

/**
 * Точки, по которым фигура проверяется на попадание в поле: вершина — сама собой,
 * окружность — двумя противоположными вершинами описанного квадрата
 */
function rangePoints(vertex) {
	const points = [];
	for (const v of vertex) {
		if (isCircleObj(v)) {
			const r = v.radius !== undefined ? v.radius : v.r;
			points.push({ x: v.center.x - r, y: v.center.y - r }, { x: v.center.x + r, y: v.center.y + r });
		} else {
			points.push(v);
		}
	}
	return points;
}

function verticesInGivenRange(vertex, {
	startX, finishX, startY, finishY
}) {
	const points = rangePoints(vertex);
	for (let i = 0; i < points.length; i++)
		if ((!points[i].x.mzhd(startX, finishX) || !points[i].y.mzhd(startY, finishY)))
			return false;
	return true;
}

/**
 * Вершина или окружность, сдвинутая на (dx, dy) и растянутая в k раз от начала координат:
 * у окружности — центр и радиус ({center: {x, y}, radius}), у вершины — {x, y}
 */
function scaleShiftVertex(v, k, dx, dy) {
	if (isCircleObj(v)) {
		return {
			center: { x: v.center.x * k + dx, y: v.center.y * k + dy },
			radius: (v.radius !== undefined ? v.radius : v.r) * k,
		};
	}
	return { x: v.x * k + dx, y: v.y * k + dy };
}

function autoScale(vertex, camera = {
	x: 0,
	y: 0,
	z: 0,
	scale: 1,
	rotationX: 0,
	rotationY: 0,
	rotationZ: 0,
}, vertex2D = [], {
	startX = -180, finishX = 180, startY = -160, finishY = 160, step = 0.1, maxScale = 100, shrink = false, center = false
} = {}) {
	// Check if the input is 3D or 2D
	const is3D = vertex[0] && vertex[0].z !== undefined;

	// Окружность (Circle или {center, radius}) — только в 2D: в 3D проекция может превратить её в эллипс
	if (is3D && vertex.some(isCircleObj)) {
		throw new Error('autoScale: Circle не поддерживается в 3D-режиме (проекция может превратить круг в эллипс)');
	}

	const range = {
		startX: startX,
		finishX: finishX,
		startY: startY,
		finishY: finishY
	};
	const st = step || 0.1;
	const initialScale = camera.scale;
	// Во сколько раз уменьшена большая фигура (только при shrink)
	let shrinkFactor = 1;
	// Куда при center переносится середина габаритов фигуры: в середину поля
	const centerX = center ? (startX + finishX) / 2 : 0;
	const centerY = center ? (startY + finishY) / 2 : 0;

	// Проекция на k-м шаге, масштаб (initialScale + k * step) / shrinkFactor (без накопления погрешности от сложений)
	const scaleAtStep = (k) => {
		camera.scale = (initialScale + k * st) / shrinkFactor;
		if (is3D) {
			// If 3D, project to 2D
			return vertex.map((coord3D) => project3DTo2D(coord3D, camera));
		}
		// If 2D, apply scaling directly (у окружности — центр и радиус)
		return vertex.map((coord2D) => scaleShiftVertex(coord2D, camera.scale, 0, 0));
	};
	// То же, а при center ещё и сдвиг: середина габаритов фигуры — в середину поля
	const projectAtStep = (k) => {
		const projected = scaleAtStep(k);
		if (!center) {
			return projected;
		}
		const points = rangePoints(projected);
		const xs = points.map((p) => p.x);
		const ys = points.map((p) => p.y);
		const shiftX = centerX - (Math.min(...xs) + Math.max(...xs)) / 2;
		const shiftY = centerY - (Math.min(...ys) + Math.max(...ys)) / 2;
		return projected.map((p) => scaleShiftVertex(p, 1, shiftX, shiftY));
	};
	const fitsAtStep = (k) => {
		const projected = projectAtStep(k);
		// Масштаб — не больше maxScale (с допуском на погрешность сложения: 1 + 29 * 0.1 > 3.9):
		// упёршись в maxScale, фигура получает ровно его, как и до 12.2026
		return initialScale + k * st <= maxScale + Math.abs(st) * 1e-9 && verticesInGivenRange(projected, range);
	};

	// Initialize vertex2D if not provided
	if (vertex2D.length === 0) {
		vertex2D = vertex.map((coord) => scaleShiftVertex(coord, 1, 0, 0));
	}

	// При center в поле должна помещаться уже сдвинутая фигура
	if (center) {
		vertex2D = projectAtStep(0);
	}

	// Большая фигура при shrink не отбраковывается, а уменьшается в 10, 100, 1000... раз,
	// пока не поместится в поле. Дальше она увеличивается как обычно, будто её координаты
	// заранее поделили на shrinkFactor (maxScale тоже отсчитывается от уменьшенной фигуры).
	if (shrink && !verticesInGivenRange(vertex2D, range)) {
		while (shrinkFactor < 1e300 && !verticesInGivenRange(projectAtStep(0), range)) {
			shrinkFactor *= 10;
		}
		vertex2D = projectAtStep(0);
	}

	genAssert(verticesInGivenRange(vertex2D, range));

	// Ищем первый шаг k >= 1, на котором фигура выходит из поля или масштаб превышает maxScale.
	// Координаты проекции пропорциональны масштабу, поэтому k сразу оцениваем формулой,
	// а затем доводим той же проверкой, что и при пошаговом переборе: результат совпадает с ним.
	let k = 1;
	const scale1 = initialScale + st;
	if (st > 0 && scale1 > 0 && fitsAtStep(1)) {
		// У окружности край поля задевают края описанного квадрата, а не центр
		const projected1 = rangePoints(projectAtStep(1));
		// Во сколько раз ещё можно увеличить проекцию первого шага (отсчёт от centerX, centerY)
		const growthLimit = (value, start, finish) => {
			if (value > 0) {
				return Math.max(start, finish) / value;
			}
			if (value < 0) {
				return Math.min(start, finish) / value;
			}
			return Infinity;
		};
		const growth = Math.min(...projected1.map((p) => Math.min(
			growthLimit(p.x - centerX, startX - centerX, finishX - centerX),
			growthLimit(p.y - centerY, startY - centerY, finishY - centerY)
		)));
		k = Math.min(
			Math.ceil((scale1 * growth - initialScale) / st),
			Math.ceil((maxScale - initialScale) / st)
		);
		if (!(k >= 2 && k <= Number.MAX_SAFE_INTEGER)) {
			k = 2;
		}
		while (k > 2 && !fitsAtStep(k - 1)) {
			k--;
		}
	}
	while (fitsAtStep(k)) {
		k++;
	}
	// Шаг k — первый, на котором фигура уже не помещается (или масштаб больше maxScale);
	// результат — предыдущий, последний помещающийся. До 12.2026 возвращался шаг k: фигура
	// выходила за поле на шаг (в шаблонах devel — до 2,6 % ширины поля, 9 px). Проекция
	// считается заново и для того, чтобы camera.scale соответствовал результату
	return projectAtStep(k - 1);
}

/**
 * Генерирует координаты вершин правильного многоугольника
 * @param {number} radius - Радиус описанной окружности
 * @param {number} n - Количество сторон многоугольника
 * @param {Object} [center={x:0,y:0}] - Центр многоугольника
 * @returns {Array<{x: number, y: number}>} Массив точек вершин
 */
function generatePolygonPoints(side, n, center = {x:0, y:0}) {

	if (!Number.isFinite(side) || side <= 0) {
		throw new Error('Длина стороны должна быть положительным числом');
	}

	if (!Number.isInteger(n) || n < 3) {
		throw new Error('Количество сторон должно быть целым числом ≥ 3');
	}
	
	if (!Number.isFinite(center.x) || !Number.isFinite(center.y)) {
		throw new Error('Координаты центра должны быть числами');
	}

	const points = [];

	for (let i = 0; i < n; i++) {
		const angle = 2 * Math.PI * i / n;
		points.push({
			x: center.x + side * Math.cos(angle),
			y: center.y + side * Math.sin(angle)
		});
	}

	return points;
}

function distanceFromPointToSegment(point, segmentStart, segmentEnd) {
	const dx = segmentEnd.x - segmentStart.x;
	const dy = segmentEnd.y - segmentStart.y;
	const len_sq = dx * dx + dy * dy;
	let param = -1;
	if (len_sq != 0) { // избегаем деления на ноль
		const t = ((point.x - segmentStart.x) * dx + (point.y - segmentStart.y) * dy) / len_sq;
		param = Math.max(0, Math.min(1, t));
	}
	const xx = segmentStart.x + param * dx;
	const yy = segmentStart.y + param * dy;

	return Math.sqrt((point.x - xx) * (point.x - xx) + (point.y - yy) * (point.y - yy));
}

function graphNoIntersectionWithSquare(f, x, y, epsilon, numberOfSteps) {
	return f(x) !== y && ![...Array(2*epsilon*numberOfSteps+1).keys()].map(i => (x - epsilon + i/numberOfSteps)).some(x => f(x) >= y - epsilon && f(x) <= y + epsilon);
}

function getAdequateVehicles(velocity){
	let result = [];

	for(let i in om.adequateSpeed.vehicle)
		if(velocity >= om.adequateSpeed.vehicle[i][0] && velocity <= om.adequateSpeed.vehicle[i][1])
			result.push(i);

	return result;
}

function getAdequateDestinations(velocity){
	let result = [];

	for(let i in om.adequateSpeed.destination)
		if(velocity >= om.adequateSpeed.destination[i][0] && velocity <= om.adequateSpeed.destination[i][1])
			result.push(i);

	return result;
}

function coordAxis_drawMarkPoint(ct, coord, text, markForm, textPosition, options = {}) {
//@author : zer00player
//coordAxis_drawMarkPoint функция, которая рисует отметку на координатной оси (точку, выколтую точку, засечку или ничего) с подписью.
/*
 * @param {CanvasRenderingContext2D} ct Контекст отрисовки.
 * @param {number} coord Координата по оси X, где нужно поставить отметку.
 * @param {string} text Подпись
 * @param {'dot'|'emptyDot'|'line'|'nothing'} markForm Форма метки: точка,выколотая точка, засечка, отсутствие метки.
 * @param {'underAxis'|'overAxis'|'onAxis'} textPosition Позиция текста относительно оси.
 * @param {Object} [options={}] Дополнительные параметры оформления.
*/
	let {
		font = "16px liberation_sans",
		fillStyle = om.secondaryBrandColors[0],
		strokeStyle = fillStyle,
		lineWidth = 1.5,
		textOffsetX
	} = options;
	/* 
	 * @param {string} [options.font="16px liberation_sans"] Шрифт подписи.
	 * @param {string} [options.fillStyle=om.secondaryBrandColors[0]] Цвет подписи и заливки точки.
	 * @param {string} [options.strokeStyle=fillStyle] Цвет засечки (по умолчанию совпадает с fillStyle).
 	 * @param {number} [options.lineWidth=1.5] Толщина линии засечки.
	 * @param {number} [options.textOffsetX] смещение текста по X.
	*/

	let prevFillStyle = ct.fillStyle;
	let prevStrokeStyle = ct.strokeStyle;
	let prevFont = ct.font;
	let prevLineWidth = ct.lineWidth;
	/* 
	 * @private
 	 * @type {string} prevFillStyle сохраняет текущий цвет перед временной заменой
	 * @type {string} prevStrokeStyle сохраняет текущий цвет перед временной заменой
	 * @type {string} prevFont сохраняет текущий шрифт перед заменой
	 * @type {number} prevLineWidth сохраняет текущую толщину перез заменой
 	*/

	ct.fillStyle = fillStyle;
	ct.strokeStyle = strokeStyle;
	ct.font = font;
	ct.lineWidth = lineWidth;
	/*
 	 * Устанавливает новые параметры рисования перед отрисовкой объекта.
 	 * @param {string} fillStyle Цвет заливки (например, для текста или точки).
 	 * @param {string} strokeStyle Цвет обводки (например, для засечек).
 	 * @param {string} font Шрифт текста (например, "16px liberation_sans").
 	 * @param {number} lineWidth Толщина линий.
 	*/

	//* @param {'dot'|'emptyDot'|'line'|'nothing'} markForm Форма метки: точка,выколотая точка, засечка, отсутствие метки.
	switch (markForm) {
		case "dot":
			ct.drawFilledCircle(coord, 0, 5);
			break;
		case "emptyDot":
			ct.drawFilledCircle(coord, 0, 5);
			ct.fillStyle = "#ffffff";
			ct.drawFilledCircle(coord, 0, 3);
			ct.fillStyle = fillStyle;
			break;	
		case "line":
			ct.lineWidth = 1.5;
			ct.drawLine(coord, -6, coord, 6);
			break;
		case "nothing":
			break;
	}

	//* @param {'underAxis'|'overAxis'|'onAxis'} textPosition Позиция текста относительно оси.Под осью(для чёрточек), Над осью(для точек) и по линии оси(после стрелки).
	switch (textPosition) {
		case "underAxis":
			ct.fillText(text, coord - (textOffsetX || 4), 20);
			break;
		case "overAxis":
			ct.fillText(text, coord - (textOffsetX || 4), -10);
			break;
		case "onAxis":
			ct.fillText(text, coord + (textOffsetX || 6), 5);
			break;
	}

	ct.fillStyle = prevFillStyle;
	ct.strokeStyle = prevStrokeStyle;
	ct.font = prevFont;
	ct.lineWidth = prevLineWidth;
	/*
 	 * Возвращает исходные параметры рисования после завершения работы функции.
 	 * @see prevFillStyle возвращает исходный цвет
 	 * @see prevStrokeStyle возвращает исходный цвет
 	 * @see prevFont возвращет исходный шрифт
 	 * @see prevLineWidth возвращает исходную толщину
 	*/
}

function coordAxis_prepare(ct, { width = 400, height = 100, strokeStyle = om.primaryBrandColors[0], lineWidth = 2 } = {}) {
	/*
	 * coordAxis_prepare подготавливает прямую со стрелкой к отрисовке.
	 * @param {CanvasRenderingContext2D} ct Контекст отрисовки.
	 * @param {Object} [params={}] Опции настройки оси.
	 * @param {number} [params.width=400] Ширина области.
	 * @param {number} [params.height=100] Высота области.
	 * @param {string} [params.strokeStyle=om.primaryBrandColors[0]] Цвет линии оси.
	 * @param {number} [params.lineWidth=2] Толщина оси.
	*/

	ct.__coordAxisW = width;
	ct.__coordAxisH = height;
	/*
	 * @param {number} width Желаемая ширина координатной оси в пикселях.
	 * @param {number} height Желаемая высота координатной оси в пикселях.
	*/

	let prevStroke = ct.strokeStyle;
	let prevLineWidth = ct.lineWidth;
	/* 
	 * @private
	 * @type {string} prevStrokeStyle сохраняет текущий цвет перед временной заменой
	 * @type {number} prevLineWidth сохраняет текущую толщину перез заменой
 	*/

	ct.translate(0, height / 2);
	/*
 	 * Смещает систему координат: вертикально центрирует ось X.
 	 * @param {number} x Горизонтальное смещение (в данном случае 0).
 	 * @param {number} y Вертикальное смещение — половина высоты canvas.
 	 * @this {CanvasRenderingContext2D}
 	*/

	ct.strokeStyle = strokeStyle;
	ct.lineWidth = lineWidth;
	/*
 	 * @param {string} strokeStyle установка цвет линии оси.
 	 * @param {number} lineWidth установка толщина оси.
 	*/

	ct.drawArrow(10, 0, width - 10, 0);
	/*
 	 * Рисует горизонтальную ось с направляющей стрелкой.
 	 * @param {number} x1 Начальная координата оси.
 	 * @param {number} y1 Начальная координата по оси Y (0).
 	 * @param {number} x2 Конечная координата оси.
 	 * @param {number} y2 Конечная координата по оси Y (0).
 	*/

	ct.strokeStyle = prevStroke;
	ct.lineWidth = prevLineWidth;
	/*
 	 * Возвращает исходные параметры рисования после завершения работы функции.
 	 * @see prevStrokeStyle
 	 * @see prevLineWidth
 	*/
}

function mathToCanvas(x, min, scale, x0) {
	return x0 + (x - min) * scale;
}

function coordAxis_drawAuto(ct, {
	points = [], // [{ value: число, label: строка, mark: 'dot'|'line'|'nothing', labelPos: 'overAxis'|'underAxis'|'onAxis' }]
	margin = 20,
	width = 400,
	height = 100
} = {}) {
	coordAxis_prepare(ct, { width, height });

	if (points.length === 0) {
		return;
	};

	let values = points.map(p => p.value);
	let min = values.minE();
	let max = values.maxE();

	if (min === max) {
		min -= 1;
		max += 1;
	} else {
		let padding = (max - min) * 0.05;
		min -= padding;
		max += padding;
	} 
	let range = max - min;

	let x0 = margin;
	let x1 = width - margin;
	let scale = (x1 - x0) / range;

	for (let { value, label, mark, labelPos } of points) {
		let x = mathToCanvas(value, min, scale, x0);
		coordAxis_drawMarkPoint(ct, x, label, mark, labelPos);
	}
}

/**
 * Функция для использования предпочтений.
 * 
 * @param {string} preferenceKey - Ключ предпочтения - номер шаблона. 
 * @param {Array} preference - Предпочтения.
 * @returns {Array} - Массив или объект предпочтений. Пример
 * Для случая, когда переменная определяется единственным образом
 * preference = {
				preference: 'minimum',
				preferenceValue: true,
			}
 * Для случая, когда из двух нескольких вариантов нужно выбрать один
 * preference = [{
				preference: 'minimum',
				preferenceValue: 'максимума',
			}, {
				preference: 'maximum',
				preferenceValue: 'минимума',
	}]
 */
function getListedPreference(key, preference, defaultValue) {
	let pref = defaultValue;
	if (nabor.preferences && nabor.preferences[key]) {
		nabor.preferences[key].forEach((value) => {
			if (Array.isArray(preference)) {
				preference.forEach((elem) => {
					if (value === elem.preference) {
						pref = elem.preferenceValue;
					}
				});
			} else {
				if (value === preference.preference) {
					pref = preference.preferenceValue;
				}
			}
		});
	}
	return pref;
}

function getSelectedPreferenceFromList(key, preference) {
	if (typeof key !== 'string') {
		throw new TypeError('Параметр key должен быть строкой');
	}

	if (!Array.isArray(preference)) {
		throw new TypeError('Параметр preference должен быть массивом');
	}

	if (preference.length === 0) {
		throw new Error('Массив preference не может быть пустым');
	}

	return getListedPreference(key, preference.map((pref, index) => ({
		preference: pref,
		preferenceValue: index
	})), sl(preference.length - 1));
}

/**
 * Generates all possible combinations from multiple arrays
 * @param {...Array} arrays - Variable number of input arrays
 * @returns {Array} Array of all possible combinations
 * 
 * Example:
 * Input: [1,2], [3,4], [5,6]
 * Output: [
 *   [1,3,5], [1,3,6],
 *   [1,4,5], [1,4,6],
 *   [2,3,5], [2,3,6],
 *   [2,4,5], [2,4,6]
 * ]
 */

function generateVariations(arrays) {
    // Handle empty input
    if (!arrays || arrays.length === 0) return [];
    
    // If input is a one-dimensional array, wrap each element in an array
    if (!Array.isArray(arrays[0])) {
        return arrays.map(item => [item]);
    }
    
    // Start with first array converted to array of arrays
    let result = arrays[0].map(item => [item]);
    
    // For each additional array
    for (let i = 1; i < arrays.length; i++) {
        const currentArray = arrays[i];
        const temp = [];
        
        // For each existing combination
        for (let existingComb of result) {
            // For each element in current array
            for (let newElement of currentArray) {
                // Create new combination
                temp.push([...existingComb, newElement]);
            }
        }
        
        // Update result with new combinations
        result = temp;
    }
    
    return result;
}

/**
 * Подбирает слово-признак для формулировки «Найдите <слово> корень уравнения»,
 * зная искомый корень sol и второй корень otherRoot. Возвращает прилагательное
 * («наибольший», «наименьший», «положительный», «отрицательный»,
 * «неотрицательный», «неположительный») — при нескольких подходящих вариантах
 * выбирает случайный. Если корни равны, возвращает пустую строку.
 * Вынесено из шаблонов квадратных уравнений (zdn/mat2014/B7/26667.js,
 * zdn/matege2024b/17/26667.js), чтобы не дублировать логику выбора корня.
 * @param {Number} sol искомый корень
 * @param {Number} otherRoot второй корень уравнения
 * @returns {String} слово-признак корня (или '' при равных корнях)
 */
function rootSelectionWord(sol, otherRoot) {
	if(sol == otherRoot)
		return '';

	if(sol > 0 && otherRoot < 0)
		return [
			'наибольший',
			'положительный',
			'неотрицательный',
		].iz();

	if(sol < 0 && otherRoot > 0)
		return [
			'наименьший',
			'отрицательный',
			'неположительный',
		].iz();

	if(sol > 0 && otherRoot > sol)
		return 'наименьший';

	if(otherRoot > 0 && sol > otherRoot)
		return 'наибольший';

	if(sol < 0 && otherRoot < sol)
		return 'наибольший';

	if(otherRoot < 0 && sol < otherRoot)
		return 'наименьший';

	if(sol == 0 && otherRoot > 0)
		return [
			'наименьший',
			'неположительный',
		].iz();

	if(sol == 0 && otherRoot < 0)
		return [
			'наибольший',
			'неотрицательный',
		].iz();

	if(otherRoot == 0 && sol > 0)
		return [
			'наибольший',
			'положительный',
		].iz();

	if(otherRoot == 0 && sol < 0)
		return [
			'наименьший',
			'отрицательный',
		].iz();
}

try{
	global. okrugldo = module.exports. okrugldo = okrugldo ;
	global. sl = module.exports. sl =
	global. sluchch = module.exports. sluchch = sluchch ;
	global. slKrome = module.exports. slKrome = slKrome ;
	global. sluchDel = module.exports. sluchDel = sluchDel ;
	global. sluchiz = module.exports. sluchiz = sluchiz ;
	global. chislit = module.exports. chislit = chislit ;
	global. s3ug = module.exports. s3ug = s3ug ;
	global. chislitM = module.exports. chislitM = chislitM ;
	global. chislitlx = module.exports. chislitlx = chislitlx ;
	global. multiplierPhrase = module.exports. multiplierPhrase = multiplierPhrase ;
	global. declensionOfAdjectives = module.exports. declensionOfAdjectives = declensionOfAdjectives ;
	global. cardinalNumber = module.exports. cardinalNumber = cardinalNumber ;
	global. clone = module.exports. clone = clone ;
	global. sl1 = module.exports. sl1 = sl1 ;
	global. sp = module.exports. sp = sp ;
	global. cvet = module.exports. cvet = cvet ;
	global. proporMezhdu = module.exports. proporMezhdu = proporMezhdu ;
	global. cvetMezhdu = module.exports. cvetMezhdu = cvetMezhdu ;
	global. perevodVelichin = module.exports. perevodVelichin = perevodVelichin ;
	global. isZ = module.exports. isZ = isZ ;
	global. isPolnKvadr = module.exports. isPolnKvadr = isPolnKvadr ;
	global. hasErrors = module.exports. hasErrors = hasErrors ;
	global. rang_mat = module.exports. rang_mat = rang_mat ;
	global. getLen = module.exports. getLen = getLen ;
	global. getRandomInt = module.exports. getRandomInt = getRandomInt ;
	global. makeStruct = module.exports. makeStruct = makeStruct ;
	global. make2Array = module.exports. make2Array = make2Array ;
	global. slLetter = module.exports. slLetter = slLetter ;
	global. genPifag = module.exports. genPifag = genPifag ;
	global. mapRecursive = module.exports. mapRecursive = mapRecursive ;
	global. compareObjects = module.exports. compareObjects = compareObjects ;
	global. safeinc = module.exports. safeinc = safeinc ;
	global. setProps = module.exports. setProps = setProps ;
	global. isCppCode = module.exports. isCppCode = isCppCode ;
	global. coordinatesMiddleOfSegment = module.exports. coordinatesMiddleOfSegment = coordinatesMiddleOfSegment ;
	global. segmentIntersectionCount = module.exports. segmentIntersectionCount = segmentIntersectionCount ;
	global. labelPositionAwayFrom = module.exports. labelPositionAwayFrom = labelPositionAwayFrom ;
	global. labelPositionOutsideSegment = module.exports. labelPositionOutsideSegment = labelPositionOutsideSegment ;
	global. segmentsFromConnectionMatrix = module.exports. segmentsFromConnectionMatrix = segmentsFromConnectionMatrix ;
	global. labelPositionAwayFromSegments = module.exports. labelPositionAwayFromSegments = labelPositionAwayFromSegments ;
	global. generateSuperincSequence = module.exports. generateSuperincSequence = generateSuperincSequence ;
	global. autoScale = module.exports. autoScale = autoScale ;
  global. verticesInGivenRange = module.exports. verticesInGivenRange = verticesInGivenRange ;
  global. isCircleObj = module.exports. isCircleObj = isCircleObj ;
  global. getAdequateVehicles = module.exports. getAdequateVehicles = getAdequateVehicles ;
	global. getAdequateDestinations = module.exports. getAdequateDestinations = getAdequateDestinations ;
	global. getListedPreference = module.exports. getListedPreference = getListedPreference ;
	global. selectVerbGender = module.exports. selectVerbGender = selectVerbGender ;
	global. selectParticipleGender = module.exports. selectParticipleGender = selectParticipleGender ;
	global. getSelectedPreferenceFromList = module.exports. getSelectedPreferenceFromList = getSelectedPreferenceFromList ;
	global. generateVariations = module.exports. generateVariations = generateVariations ;
	global. rootSelectionWord = module.exports. rootSelectionWord = rootSelectionWord ;
} catch (e) {
}
