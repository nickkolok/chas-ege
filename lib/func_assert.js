'use strict';

/**
 * Режим печати «преимущественно натуральные» (sluchch.forceIntegers) заменяет дробный шаг sl на 1.
 * Шаблону, которому по смыслу нужны дробные данные (дробные баллы, точка не в целой точке),
 * целые не подходят: попытки кончаются ошибкой или undefined, и без этого он зависал или падал.
 * Поэтому после retryForceIntegersAttempts неудачных попыток (но не больше половины всех)
 * режим выключается до конца этого retryWhile…, а затем возвращается: следующее задание снова
 * сначала пробует целые. В обычном режиме ничего не делает.
 * Порог — половина лимита, если лимит меньше 2000: у шаблона с retryWhileError(…, 20)
 * режим выключается уже после 10 неудач, и целые данные у такого шаблона выпадают реже,
 * чем у шаблона с лимитом по умолчанию (1024 * 1024 попыток, порог 1000).
 */
var retryForceIntegersAttempts = 1000;

function forceIntegersFallback(maxIterations) {
	var active = typeof sluchch !== 'undefined' && !!sluchch.forceIntegers;
	var limit = Math.min(retryForceIntegersAttempts, Math.floor(maxIterations / 2));
	return {
		attempt: function (i) {
			if (active && i === limit) {
				sluchch.forceIntegers = false;
			}
		},
		restore: function () {
			if (active) {
				sluchch.forceIntegers = true;
			}
		},
	};
}

function retryWhileUndefined(theFunction, maxIterations) {
	maxIterations || (maxIterations = 1024 * 1024);
	var fallback = forceIntegersFallback(maxIterations);
	try {
		for (var i = 0; i < maxIterations; i++) {
			fallback.attempt(i);
			var result;
			if ( (result = theFunction(i)) !== undefined) {
				return result;
			}
		}
	} finally {
		fallback.restore();
	}
	throw new Error('Could get nothing but undefined (iterations: ' + maxIterations + ')');
}

function retryWhileError(theFunction, maxIterations, maxCollectedErrors) {
	maxIterations || (maxIterations = 1024 * 1024);
	maxCollectedErrors || (maxCollectedErrors = 16);

	var collectedErrors = [];
	var collectedErrorsDict = {};

	var fallback = forceIntegersFallback(maxIterations);
	try {
		for (var i = 0; i < maxIterations; i++) {
			fallback.attempt(i);
			try {
				return theFunction(i);
			}catch(e){
				collectedErrors.pushIf(e, collectedErrors.length < maxCollectedErrors);
				safeinc(collectedErrorsDict, e.message);
			}
		}
	} finally {
		fallback.restore();
	}
	collectedErrors.map((e) => console.error(e));
	if(maxIterations > maxCollectedErrors){
		console.log('... and ' + (maxIterations - maxCollectedErrors) + ' more error(s)');
	}
	console.log('Detailed stats:');
	console.log(collectedErrorsDict);

	var detailedStats = '\n\nDetailed stats:\n\n';
	for (var er in collectedErrorsDict) {
		detailedStats += er + ' : ' + collectedErrorsDict[er] + '\n';
	}


	throw new Error(
		'Could get nothing but errors (iterations: ' + maxIterations + '),' +
		'\n' + 'see console output for detailed stats.' +
		'\n' + 'First ' + [maxCollectedErrors, maxIterations].minE() + ' error(s) are:' + '\n' +
		'\n' + collectedErrors.join('\n') +
		detailedStats
	);
}

function genAssert(condition, message){
	if(!condition){
		throw new Error(message || '');
	}
}

function genAssertNonempty(array, message){
	genAssert(array.length, message || 'Массив должен быть непуст');
}

function genAssertDecimalPlaces(number, places, message){
/**Число должно иметь не более places знаков после запятой.
Точность та же, что у isAlmostInteger: "ложная точность" вычислений за знаки не считается.
places = 0 - число должно быть целым (см. genAssertAlmostInteger).*/
	genAssert((number * Math.pow(10, places)).isAlmostInteger(),
		message || ('Число должно иметь не более ' + places + ' знаков после запятой'));
}

function genAssertZ1000(number, message){
	genAssertDecimalPlaces(number, 3, message || 'Число должно иметь не более 3 знаков после запятой');
}

function genAssertAlmostInteger(number, message){
	genAssert((number).isAlmostInteger(), message || 'Число не должно иметь знаков после запятой');
}

function genAssertIrreducible(numerator, denominator, message){
	genAssert(numerator.nod(denominator) === 1, message || 'Дробь должна быть несократима');
}

function genAssertSaneDecomposition(number, maxFactor, message) {
	let factors = primeFactors(number);
	if (factors.maxE() > maxFactor) {
		factors.splice(factors.max(), 1);
		genAssert(
			factors.maxE() < maxFactor,
			message || ('Число должно раскладываться на простые множители, не более одного из которых превосходит ' + maxFactor)
		);
	}
}
function genAssertGraphIntersectsPointWithNeighborhood(f, x, y, epsilon, message) {
	genAssert(graphNoIntersectionWithSquare(f, x, y, epsilon, 10), 
	'Функция пересекает точку (' + x + ', ' + y + ') с окрестностью ' + epsilon || message);
}

function IncompatiblePreferencesError(message) {
	this.name = 'IncompatiblePreferencesError';
	this.message = message || 'Несовместимые предпочтения';
	this.stack = (new Error()).stack;
}
IncompatiblePreferencesError.prototype = Object.create(Error.prototype);
IncompatiblePreferencesError.prototype.constructor = IncompatiblePreferencesError;

function genAssertIncompatiblePreferences(condition, message) {
	if (!condition) {
		throw new IncompatiblePreferencesError(
			message || 'Несовместимые предпочтения'
		);
	}
}

try{
	global. retryWhileUndefined = module.exports. retryWhileUndefined = retryWhileUndefined ;
	global. retryWhileError = module.exports. retryWhileError = retryWhileError ;
	global. genAssert = module.exports. genAssert = genAssert ;
	global. genAssertNonempty = module.exports. genAssertNonempty = genAssertNonempty ;
	global. genAssertDecimalPlaces = module.exports. genAssertDecimalPlaces = genAssertDecimalPlaces ;
	global. genAssertZ1000 = module.exports. genAssertZ1000 = genAssertZ1000 ;
	global. genAssertAlmostInteger = module.exports. genAssertAlmostInteger = genAssertAlmostInteger ;
	global. genAssertIrreducible = module.exports. genAssertIrreducible = genAssertIrreducible ;
	global. genAssertSaneDecomposition = module.exports. genAssertSaneDecomposition = genAssertSaneDecomposition ;
	global. genAssertGraphIntersectsPointWithNeighborhood = module.exports. genAssertGraphIntersectsPointWithNeighborhood = genAssertGraphIntersectsPointWithNeighborhood ;
	global. IncompatiblePreferencesError = module.exports. IncompatiblePreferencesError = IncompatiblePreferencesError ;
	global. genAssertIncompatiblePreferences = module.exports. genAssertIncompatiblePreferences = genAssertIncompatiblePreferences ;
} catch (e) {
}
