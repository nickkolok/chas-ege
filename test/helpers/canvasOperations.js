'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const source=fs.readFileSync(path.join(__dirname,'..','..','lib','canvas.js'),'utf8');
function fixture() {
	class Canvas {
		constructor() {this.transform = [20, -20]; this.fillStyle = 'original'; this.lineWidth = 0.04; this.stack = []; this.events = [];}
		save() {this.stack.push({transform: this.transform.slice(), fillStyle: this.fillStyle, lineWidth: this.lineWidth});}
		restore() {Object.assign(this, this.stack.pop());}
		scale(x, y) {this.transform[0] *= x; this.transform[1] *= y;}
		beginPath() {this.events.push(['begin']);}
		moveTo(x, y) {this.events.push(['move', x, y]);}
		lineTo(x, y) {this.events.push(['line', x, y]);}
		closePath() {this.events.push(['close']);}
		stroke() {this.lastStrokeWidth = this.lineWidth; this.events.push(['stroke']);}
		fill() {this.events.push(['fill', this.fillStyle]);}
		fillText(text, x, y) {
			if (this.throwText) throw new Error('font failed');
			this.events.push(['text', text, x * this.transform[0], y * this.transform[1]]);
		}
	}
	const context = vm.createContext({CanvasRenderingContext2D: Canvas, om: {transparentBrandColors: {iz: () => 'default-color'}}});
	vm.runInContext(source, context);
	const canvas = new Canvas();
	context.testCanvas = canvas;
	return {canvas, invoke(method, options) {
		context.testOptions = options;
		return vm.runInContext('testCanvas.' + method + '(testOptions)', context, {timeout: 200});
	}};
}

module.exports=fixture;
