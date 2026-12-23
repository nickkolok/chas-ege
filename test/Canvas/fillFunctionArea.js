'use strict';
const fixture=require('../helpers/canvasOperations');
module.exports=function(QUnit){
QUnit.module('Canvas: fillFunctionArea');
QUnit.test('area reaches the exact right endpoint and closes against a nonzero baseline', function(assert) {
	const {canvas, invoke} = fixture();
	invoke('fillFunctionArea', {func: x => x * x, leftEnd: 0, rightEnd: 1, step: 0.6, bottomBound: 2, fillColor: 'blue'});
	assert.deepEqual(canvas.events, [['begin'], ['move', 0, 2], ['line', 0, 0], ['line', 0.6, 0.36], ['line', 1, 1], ['line', 1, 2], ['close'], ['fill', 'blue']]);
	assert.equal(canvas.fillStyle, 'original');
});


QUnit.test('area rejects zero, negative and nonfinite steps before drawing', function(assert) {
	for (const step of [0, -0.5, Infinity, NaN]) {
		const {canvas, invoke} = fixture();
		assert.throws(() => invoke('fillFunctionArea', {func: x => x, leftEnd: 0, rightEnd: 1, step}), error => error.name === 'RangeError');
		assert.deepEqual(canvas.events, []);
	}
});


QUnit.test('area rejects nonfinite or reversed bounds before drawing', function(assert) {
	for (const bounds of [{leftEnd: NaN, rightEnd: 1}, {leftEnd: 0, rightEnd: Infinity}, {leftEnd: 2, rightEnd: 1}, {leftEnd: 0, rightEnd: 1, bottomBound: Infinity}]) {
		const {canvas, invoke} = fixture();
		assert.throws(() => invoke('fillFunctionArea', {func: x => x, ...bounds}), error => error.name === 'RangeError');
		assert.deepEqual(canvas.events, []);
	}
});


QUnit.test('area refuses nonfinite curve coordinates and restores drawing state', function(assert) {
	const {canvas, invoke} = fixture();
	assert.throws(() => invoke('fillFunctionArea', {func: () => Infinity, leftEnd: 0, rightEnd: 1, fillColor: 'blue'}), error => error.name === 'RangeError');
	assert.equal(canvas.events.some(event => event[0] === 'fill'), false);
	assert.equal(canvas.fillStyle, 'original');
	assert.equal(canvas.stack.length, 0);
});


QUnit.test('area rejects a step too small to advance the left endpoint', function(assert) {
	const {invoke} = fixture();
	assert.throws(() => invoke('fillFunctionArea', {func: x => x, leftEnd: 1e20, rightEnd: 1e20 + 1e5, step: 1}), error => error.name === 'RangeError');
});


};
