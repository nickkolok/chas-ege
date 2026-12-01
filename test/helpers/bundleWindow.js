'use strict';

/**
 * Отдельное окно jsdom со склеенным бандлом build/lib/chas-uijs.js —
 * для тестов, которым нужен сам бандл, а не окружение раннера
 * (например, строгость склеенного файла).
 *
 * createWindowWithBundle(extraCode): extraCode дописывается в тот же скрипт,
 * что и бандл, и наследует его строгость.
 *
 * Заглушки — как в test/node-unit-tests-seedrandom.js.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { JSDOM, VirtualConsole } = require('jsdom');

const projectRoot = path.join(__dirname, '..', '..');

function createWindowWithBundle(extraCode) {
    const dom = new JSDOM('<!DOCTYPE html><html><body>' +
        '<div id="document-write"></div><div id="legacyMenuKeeper"></div><div id="legacySliderKeeper"></div>' +
        '<div id="readiness-message"></div><div id="typesettable-wrap"><div id="question" class="question"></div>' +
        '<div id="resh" class="question"></div><div id="answer"></div><div id="wrongAnswer"></div></div>' +
        '<div id="wrap"><div id="panel"><input id="answer-input"></div></div><div id="scripts"></div></body></html>', {
        url: 'http://localhost/dist/sh/otladka.html',
        runScripts: 'dangerously',
        pretendToBeVisual: true,
        virtualConsole: new VirtualConsole(),
    });
    const window = dom.window;
    const context = dom.getInternalVMContext();
    const run = (code, filename) => vm.runInContext(code, context, { filename: filename });

    run(`
        window.chas = {
            maintainer: 'node-tests',
            mode: { svinta: true, root: '../', extPath: '../ext/', forceminjs: false },
            design: { menuKeeperId: 'legacyMenuKeeper', sliderKeeperId: 'legacySliderKeeper' },
            version: '0',
        };
        window.MathJax = {
            isReady: true,
            Hub: { Typeset() {}, Queue() {}, Config() {}, Register: { StartupHook() {}, MessageHook() {} } },
            Ajax: { loadComplete() {}, Require() {} },
        };
        window.alert = function () {};
        window.CanvasRenderingContext2D = function () {};
        window.CanvasRenderingContext2D.prototype = {};
        if (!window.ImageData) { window.ImageData = function () {}; }
    `, '<stubs>');

    run(fs.readFileSync(path.join(projectRoot, 'build', 'lib', 'chas-uijs.js'), 'utf8') + (extraCode || ''), 'chas-uijs.js');
    return window;
}

module.exports = { createWindowWithBundle };
