'use strict';

const fs = require('fs');
const vm = require('vm');

module.exports = function(QUnit) {
	QUnit.module('B10 № 320194');

	QUnit.test('24 человека по 6 человек за рейс', function(assert) {
		const source = fs.readFileSync(require.resolve('../../zdn/mat2014/B6/320194.js'), 'utf8');
		const values = [6, 4];
		let task;
		const context = vm.createContext({
			NAinfo: {requireApiVersion() {}},
			NAtask: {setTask(value) { task = value; }},
			chislitlx,
			sluchch: () => values.shift(),
		});
		vm.runInContext(`
			Array.prototype.iz = function() { return this[0]; };
			var om = {rusbukv: ['П'], porchisl: Array(5).fill({t: ['первым']})};
		`, context);
		vm.runInContext(source, context);
		assert.ok(task.text.includes('В группе туристов 24 человека.'));
		assert.ok(task.text.includes('по 6 человек за рейс'));
		assert.equal(task.answers, 0.25);
	});
};
