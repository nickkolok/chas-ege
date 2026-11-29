// Функции проверки поведения данных
function isIncreasing(interval) {
	if (interval.length < 2)
		return false;
	return interval.every((val, i) => i === 0 || val > interval[i - 1]);
}

function isDecreasing(interval) {
	if (interval.length < 2)
		return false;
	return interval.every((val, i) => i === 0 || val < interval[i - 1]);
}

function isNonIncreasing(interval) {
	if (interval.length < 2)
		return true;
	return interval.every((val, i) => i === 0 || val <= interval[i - 1]);
}

function isNonDecreasing(interval) {
	if (interval.length < 2)
		return true;
	return interval.every((val, i) => i === 0 || val >= interval[i - 1]);
}

// Функции проверки диапазона значений
function isMore(interval, value) {
	return interval.length > 0 && interval.every(item => item > value);
}

function isLess(interval, value) {
	return interval.length > 0 && interval.every(item => item < value);
}

function isNotMore(interval, value) {
	return interval.length > 0 && interval.every(item => item <= value);
}

function isNotLess(interval, value) {
	return interval.length > 0 && interval.every(item => item >= value);
}

// Функции для поиска экстремумов в интервалах
/**
 * Находит индекс интервала, содержащего глобальный экстремум.
 * @param {Array} intervals - массив интервалов (массивов значений)
 * @param {Array} values - массив значений для поиска экстремума
 * @param {Function} extremumFn - функция math.max или math.min
 * @returns {number|null} индекс интервала или null
 */
function findExtremumInIntervals(intervals, values, extremumFn) {
	if (!intervals.length || !values.length)
		return null;

	const globalExtremum = extremumFn(values);
	const indices = [];

	intervals.forEach((interval, i) => {
		if (interval.some(val => math.equal(val, globalExtremum))) {
			indices.push(i);
		}
	});

	return indices.length === 1 ? indices[0] : null;
}

function findMaxInIntervals(intervals, values) {
	return findExtremumInIntervals(intervals, values, math.max);
}

function findMinInIntervals(intervals, values) {
	return findExtremumInIntervals(intervals, values, math.min);
}

// Функции для анализа последовательных одинаковых значений
/**
 * Находит максимальную длину последовательности элементов, равных targetValue.
 * @param {Array} interval - массив значений
 * @param {*} targetValue - искомое значение
 * @returns {number} максимальная длина последовательности
 */
function lengthOfValueInterval(interval, targetValue) {
	if (!interval.length)
		return 0;

	let maxCount = 0;
	let currentCount = 0;

	interval.forEach(val => {
		if (math.equal(val, targetValue)) {
			currentCount++;
			maxCount = Math.max(maxCount, currentCount);
		} else {
			currentCount = 0;
		}
	});

	return maxCount;
}

function lengthOfZeroInterval(interval) {
	return lengthOfValueInterval(interval, 0);
}

// Функции для проверки постоянства значений
function wasConst(interval) {
	if (interval.length < 2)
		return false;
	return interval.some((val, i) => i > 0 && math.equal(val, interval[i - 1]) && !math.equal(val, 0));
}

function lengthConst(interval) {
	if (interval.length < 2)
		return 0;

	let maxLength = 1;
	let currentLength = 1;

	for (let i = 1; i < interval.length; i++) {
		if (math.equal(interval[i], interval[i - 1]) && !math.equal(interval[i], 0)) {
			currentLength++;
			maxLength = Math.max(maxLength, currentLength);
		} else {
			currentLength = 1;
		}
	}

	return maxLength;
}

function constValueByFirst(interval) {
	if (interval.length < 2)
		return true;
	const first = interval[0];
	return interval.every(val => math.equal(val, first));
}

// Функции для проверки сложного поведения 
function isIncreasingAfterIsDecreasing(interval) {
	if (interval.length < 3)
		return false;

	let inflectionPoint = -1;

	// Находим точку перегиба (последний максимум перед убыванием)
	for (let i = 1; i < interval.length - 1; i++) {
		if (interval[i] > interval[i - 1] && interval[i] > interval[i + 1]) {
			inflectionPoint = i;
			break;
		}
	}

	if (inflectionPoint === -1)
		return false;

	// Проверяем возрастание до точки перегиба
	const increasingPart = interval.slice(0, inflectionPoint + 1);
	const isIncreasingValid = isIncreasing(increasingPart) || (inflectionPoint > 0 && isNonDecreasing(increasingPart));

	// Проверяем убывание после точки перегиба
	const decreasingPart = interval.slice(inflectionPoint);
	const isDecreasingValid = isDecreasing(decreasingPart) || isNonIncreasing(decreasingPart);

	return isIncreasingValid && isDecreasingValid;
}

function isDecreasingAfterIsIncreasing(interval) {
	if (interval.length < 3) return false;

	let inflectionPoint = -1;

	// Находим точку перегиба (последний минимум перед возрастанием)
	for (let i = 1; i < interval.length - 1; i++) {
		if (interval[i] < interval[i - 1] && interval[i] < interval[i + 1]) {
			inflectionPoint = i;
			break;
		}
	}

	if (inflectionPoint === -1) return false;

	// Проверяем убывание до точки перегиба
	const decreasingPart = interval.slice(0, inflectionPoint + 1);
	const isDecreasingValid = isDecreasing(decreasingPart) || (inflectionPoint > 0 && isNonIncreasing(decreasingPart));

	// Проверяем возрастание после точки перегиба
	const increasingPart = interval.slice(inflectionPoint);
	const isIncreasingValid = isIncreasing(increasingPart) || isNonDecreasing(increasingPart);

	return isDecreasingValid && isIncreasingValid;
}

// Специальная функция для анализа остановки после убывания
function isDecreasingAfterZero(interval) {
	if (interval.length < 2)
		return false;

	const minIndex = interval.indexOf(math.min(interval));
	const minValue = interval[minIndex];

	if (minIndex === 0 || !math.equal(minValue, 0)) {
		return false;
	}

	// Проверяем убывание до нуля
	const beforeZero = interval.slice(0, minIndex + 1);
	if (!isNonIncreasing(beforeZero))
		return false;

	// Проверяем, что после нуля все значения тоже нули
	const afterZero = interval.slice(minIndex);
	return afterZero.every(val => math.equal(val, 0));
}

// Вспомогательные функции для работы с уникальными значениями
function hasNoDuplicateValue(array, value) {
	const firstIndex = array.findIndex(item => math.equal(item, value));
	return firstIndex !== -1 && array.findLastIndex(item => math.equal(item, value)) === firstIndex;
}

function addUniqueAnsw(conditions, answ, text) {
	const trueIndices = conditions
		.map((cond, i) => cond ? i : -1)
		.filter(i => i !== -1);

	if (trueIndices.length === 1) {
		answ[trueIndices[0]].solution.push(text);
	}
}

// Функция для поиска индексов постоянных значений
function indexConst(interval) {
	const indices = new Set();

	for (let i = 1; i < interval.length; i++) {
		if (math.equal(interval[i], interval[i - 1])) {
			indices.add(i).add(i - 1);
		}
	}

	return Array.from(indices).sort((a, b) => a - b);
}

/**
 * Завершает подготовку задания на соответствие: выбирает по одной случайной
 * характеристике на интервал, проверяет, что у каждого интервала набор был
 * непуст и выбранные решения не повторяются. Повторяет boilerplate шаблонов
 * графиков (zdn/matege2024b/7/509639.js, 510147.js).
 * @param {Array} listOfIntervals - массив объектов {expr, solution: Array}
 * @returns {Array} выбранные решения, по одному на интервал, в порядке интервалов
 */
function pickIntervalSolutions(listOfIntervals) {
	listOfIntervals.forEach(item => item.solution = item.solution.iz());
	let solutions = listOfIntervals.map(item => item.solution);
	solutions.forEach(item => genAssertNonempty(item));
	genAssert(!solutions.hasDubl(), 'Дубликаты решений');
	return solutions;
}

try{
	global. isIncreasing = module.exports. isIncreasing = isIncreasing ;
	global. isDecreasing = module.exports. isDecreasing = isDecreasing ;
	global. isNonIncreasing = module.exports. isNonIncreasing = isNonIncreasing ;
	global. isNonDecreasing = module.exports. isNonDecreasing = isNonDecreasing ;
	global. isMore = module.exports. isMore = isMore ;
	global. isLess = module.exports. isLess = isLess ;
	global. isNotMore = module.exports. isNotMore = isNotMore ;
	global. isNotLess = module.exports. isNotLess = isNotLess ;
	global. findExtremumInIntervals = module.exports. findExtremumInIntervals = findExtremumInIntervals ;
	global. findMaxInIntervals = module.exports. findMaxInIntervals = findMaxInIntervals ;
	global. findMinInIntervals = module.exports. findMinInIntervals = findMinInIntervals ;
	global. lengthOfValueInterval = module.exports. lengthOfValueInterval = lengthOfValueInterval ;
	global. lengthOfZeroInterval = module.exports. lengthOfZeroInterval = lengthOfZeroInterval ;
	global. wasConst = module.exports. wasConst = wasConst ;
	global. lengthConst = module.exports. lengthConst = lengthConst ;
	global. constValueByFirst = module.exports. constValueByFirst = constValueByFirst ;
	global. isIncreasingAfterIsDecreasing = module.exports. isIncreasingAfterIsDecreasing = isIncreasingAfterIsDecreasing ;
	global. isDecreasingAfterIsIncreasing = module.exports. isDecreasingAfterIsIncreasing = isDecreasingAfterIsIncreasing ;
	global. isDecreasingAfterZero = module.exports. isDecreasingAfterZero = isDecreasingAfterZero ;
	global. hasNoDuplicateValue = module.exports. hasNoDuplicateValue = hasNoDuplicateValue ;
	global. addUniqueAnsw = module.exports. addUniqueAnsw = addUniqueAnsw ;
	global. indexConst = module.exports. indexConst = indexConst ;
	global. pickIntervalSolutions = module.exports. pickIntervalSolutions = pickIntervalSolutions ;
} catch (e) {
}
