'use strict';

// lib/figure.js и lib/project3DTo2D.js в chas-lib.js не отдают свои
// функции и классы в global, поэтому загружаем их в отдельный контекст.
// Контекст один на все тесты, которые подключают этот модуль.

const vm = require('vm');
const fs = require('fs');
const path = require('path');

const context = vm.createContext({ Math: Math });
['figure.js', 'project3DTo2D.js'].forEach(function (file) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'lib', file), 'utf8'), context);
});
vm.runInContext('this.Cube = Cube; this.Parallelepiped = Parallelepiped; this.RegularPyramid = RegularPyramid; this.RegularPrism = RegularPrism;', context);

module.exports = context;
