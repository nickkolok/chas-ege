'use strict';
// Загрузка lib/diagram.js для тестов test/Diagram/.
// Бандл chas-lib.js не отдаёт функции diagram.js в global, а math.* в них берётся
// из mathjs, который грузится после chas-lib.js, поэтому исходник грузится
// в отдельный vm-контекст. require кэширует модуль — контекст один на все тесты.
const vm = require('vm');
const fs = require('fs');
const path = require('path');

const context = vm.createContext({ Math: Math, math: require('mathjs') });
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'lib', 'diagram.js'), 'utf8'), context);

module.exports = context;
