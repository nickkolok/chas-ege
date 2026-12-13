'use strict';

// lib/canvas.js, как и lib/figure.js, не отдаёт свои функции в global,
// поэтому загружаем его в отдельный контекст.
// Контекст один на все тесты, которые подключают этот модуль.

const vm = require('vm');
const fs = require('fs');
const path = require('path');

const context = vm.createContext({
    Math: Math,
    CanvasRenderingContext2D: { prototype: {} },
    om: { primaryBrandColors: ['#000000'] },
});
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'canvas.js'), 'utf8'), context);

module.exports = context;
