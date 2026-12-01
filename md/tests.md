# 🧪 Тесты: как устроены и как добавлять

> Node-тесты гоняются `npm test` (QUnit + jsdom); старые браузерные QUnit-тесты лежат
> в `test/old/` и собираются grunt'ом. Покадровый механизм введён в
> [#3848](https://github.com/nickkolok/chas-ege/pull/3848) — описание соответствует
> состоянию репозитория после его мержа в `devel`. Легаси-файлы `node-unit-tests*.js`
> разложены по файлам `test/<Модуль>/<метод>.js` в
> [#3910](https://github.com/nickkolok/chas-ege/pull/3910): больших общих файлов тестов больше нет.

---

## Раскладка `test/`

```
test/
├── run-node-tests.js      ← раннер node-тестов (npm test): jsdom + build/lib/chas-lib.js
├── load-tests.js          ← покадровый лоадер: сканирует test/ и подключает все файлы тестов
├── Circle/
│   └── drawOnto.js        ← пример: test/<Модуль>/<метод>.js
├── Number/, Array/, func/, math_functions/, task/, …   ← остальные тесты, см. «Папки»
├── helpers/               ← вспомогательные модули тестов; лоадер сюда не заходит
└── old/                   ← старые браузерные QUnit-тесты (grunt → build/test/old/)
```

---

## Как добавить тест на функцию

**Один метод — один файл** `test/<Модуль>/<метод>.js`.
Свой тест не дописывают в чужой файл: тогда параллельные пуллреквесты не конфликтуют.
Если файл метода уже есть (`test/Number/nod.js`), новые проверки этого метода — в него.

Файл экспортирует функцию регистрации:

```js
'use strict';
module.exports = function (QUnit) {
    QUnit.module('MyModule: myMethod (lib/my_module.js)');
    QUnit.test('myMethod делает то, что должен', function (assert) {
        assert.strictEqual(2 + 2, 4, 'арифметика на месте');
    });
};
```

Лоадер сам найдёт файл и подключит его до старта QUnit — **править раннер не надо**.

### Имя файла и модуля

- `<Модуль>` — класс или модуль-источник: `Circle`, `Canvas`, `NumberMath`, …
  (ориентир — `lib/<module>.js` или имя класса).
- `<метод>` — имя тестируемой функции/метода: `drawOnto`, `drawGridWithArrows`, …
- Один файл — один метод: несколько проверок одного метода — в одном файле,
  разные методы — по разным файлам.
- Из `test/<Модуль>/` корень репозитория — `../..`.

### Формат

- `.js`, CommonJS (`module.exports`): в `package.json` нет `"type"`, раннер и бандл
  живут на `require`/`vm` — `.mjs` форсировал бы ESM и смешение модульных систем.
- Внутри — `QUnit.module(...)` + `QUnit.test(...)`, как в существующих тестах.
- Исходник через `vm` грузят только то, что бандл не отдаёт в global: так `test/helpers/figureGeometry.js`
  загружает `lib/figure.js` и `lib/project3DTo2D.js` (тесты `test/figure/`), `test/helpers/canvasLib.js` —
  `lib/canvas.js` (`parallelepipedVertices` и др.), а `test/helpers/mathFunctions.js` берёт
  `lib/math_functions.js` через `new Function` (тесты `test/math_functions/`).
  Если функция или класс в бандле глобальные, тест вызывает их напрямую: так он проверяет
  и то, что файл попал в бандл.
- **Глобальна в тестах только функция, которую файл сам выставил в `global`.** Раннер подключает
  бандл через `require()`, и объявленное в нём `function f()` остаётся внутри модуля: в браузере
  `f` видна, а в `npm test` — нет. Наружу выходит только то, что перечислено в блоке
  `try{ global. f = module.exports. f = f ; }` в конце файла `lib/` (так в `lib/func.js`, `lib/sklon.js`).
  Тест на функцию, которой там нет, падает: `Died on test #1: declensionOfAdjectives is not defined`
  (#3883), `lx_declareClarifiedPhrase is not defined` (#3885). Поэтому функцию, на которую
  пишут тест, дописывают строкой в этот блок того же файла, в том же PR. Есть ли она там:

  ```bash
  git grep -n -E 'global\. *declensionOfAdjectives\b' -- lib   # пусто — тест её не увидит
  ```

  Словари (`lxkratk`, `lxglagol`) тоже не глобальны: тест проверяет их через функцию,
  которая их читает, а не обращением к самому словарю.
- Если код опирается на всю сборку (`build/lib/chas-lib.js`), окружение уже поднято
  раннером к моменту подключения тестов: jsdom-`window`/`document`, классы
  `Triangle`, `Circle`, `Point` и др. доступны глобально, как и методы бандла вроде
  `Number.prototype.pow`. Образец — `test/Triangle/constructor.js` и `test/Number/pow.js`.
  А `test/task/setCorrespondenceTask.js` (и `test/task/setTaskWithGraphOfFunctionDerivative.js`,
  `test/Bundle/seedrandom.js`) окружением раннера не пользуется: он поднимает свой
  `new JSDOM(...)` со своим `window.chas` (общий вариант — `test/helpers/bundleWindow.js`).
  Так делают, только когда тесту нужно окружение, отличное от раннера.

---

## Пример: `test/Circle/drawOnto.js`

Реальный покадровый тест на `Circle.prototype.drawOnto` из `lib/circle.js`, перенесённый
из раздела `QUnit.module('Circle')` бывшего `node-unit-tests.js`. Метод навешивается на `Circle`
из flatten-shape-geometry (поля `pc` и `r`), а этот класс раннер уже сделал глобальным вместе
с `Point`, и бандл уже повесил на него `drawOnto`. Поэтому тест создаёт настоящий `Circle`
и упадёт, если `lib/circle.js` выпадет из бандла или у `Circle` сменятся поля.
Содержимое файла целиком:

```js
'use strict';
// Тест: Circle.prototype.drawOnto из lib/circle.js.
// Раннер уже загрузил бандл (build/lib/chas-lib.js), Circle и Point — глобальные,
// поэтому проверяется настоящий класс: и то, что lib/circle.js попал в бандл,
// и то, что у Circle из flatten-shape-geometry по-прежнему поля pc и r.

module.exports = function registerCircleDrawOntoTests(QUnit) {
    QUnit.module('Circle: drawOnto (lib/circle.js)');

    function drawCalls(circle) {
        const calls = [];
        const ctx = { drawCircle: function() { calls.push(Array.prototype.slice.call(arguments)); } };
        const ret = circle.drawOnto(ctx);
        return { calls: calls, ret: ret };
    }

    QUnit.test('drawOnto определён на прототипе Circle', function(assert) {
        assert.strictEqual(typeof Circle.prototype.drawOnto, 'function', 'метод на прототипе');
    });

    QUnit.test('drawOnto вызывает ctx.drawCircle(pc.x, pc.y, r)', function(assert) {
        assert.deepEqual(drawCalls(new Circle(new Point(3, -4), 5)).calls, [[3, -4, 5]],
            'drawCircle вызван один раз с центром и радиусом');
    });

    QUnit.test('drawOnto: дробный центр и нулевой радиус передаются как есть', function(assert) {
        assert.deepEqual(drawCalls(new Circle(new Point(0.5, 1.25), 0)).calls, [[0.5, 1.25, 0]],
            'без округлений и проверок');
    });

    QUnit.test('drawOnto ничего не возвращает', function(assert) {
        assert.strictEqual(drawCalls(new Circle(new Point(0, 0), 1)).ret, undefined,
            'рисует, но не возвращает значение');
    });
};
```

---

## Что делает лоадер (`test/load-tests.js`)

1. Рекурсивно обходит `test/` и собирает все `*.js` (сортировка по пути).
2. Пропускает:
   - в корне `test/`: каталог `old/` — браузерные тесты, их собирает grunt,
     и каталог `helpers/` — вспомогательные модули (см. ниже). В `test/<Модуль>/`
     каталоги с такими именами — обычные, тесты из них подключаются;
   - в корне `test/`: `run-node-tests.js` и `load-tests.js` — служебные файлы.
     Любой другой файл в корне лоадер подключает сам. В подкаталогах файлы с такими
     именами — обычные тесты;
   - в корне `test/`: файлы, которые раннер уже подключил явным `require()` (они есть
     в `require.cache`): второй раз их тесты не регистрируются. Сейчас раннер файлов тестов
     явно не подключает (с #3910), так что правило срабатывает, только если такой `require()`
     в раннер дописать. В подкаталогах кеш
     не проверяется: файл, который через `require()` подключил другой тест, лоадер
     всё равно подключает как тест.
3. Для каждого файла: `require()` → проверяет, что экспортируется функция
   регистрации → вызывает её с `QUnit`.
4. Пишет в лог `↳ тест подключён: Circle/drawOnto.js` и итоговое количество
   подключённых файлов.

Рекомендуемая раскладка — `test/<Модуль>/<метод>.js`, но технически лоадер подхватит
любой `*.js` в `test/` и подпапках, кроме перечисленных исключений.

### Вспомогательные модули: `test/helpers/`

Общие заглушки, фабрики объектов и прочее, что не регистрирует тестов, кладут
в `test/helpers/` (каталог держится пустым файлом `.gitkeep`), а тесты подключают
их сами: `require('../helpers/имя.js')`. Вне `test/helpers/` (в том числе в `test/<Модуль>/helpers/`) такой файл роняет прогон,
даже если его уже подключил другой тест (`require('./fakeCtx.js')` рядом с тестом):
лоадер требует от каждого `.js` функцию регистрации (см. «Fail-fast»).

### Что молча не попадёт в прогон

Лоадер об этих файлах ничего не пишет, `npm test` проходит без них:

- всё, что не `.js`: `.cjs`, `.mjs`, `.json` и т. п.;
- символьные ссылки — и на файлы, и на каталоги (лоадер берёт только обычные файлы и каталоги).

Новый файл в корне `test/` лоадер подключает сам, как любой другой `.js`.
Дописывать его в `run-node-tests.js` явным `require()` не нужно; если дописали, лоадер
второй раз его не подключает, и строки `↳ тест подключён` для него не будет. Новые тесты
всё равно кладут в `test/<Модуль>/<метод>.js`, а не в корень.

Проверить, что файл подключён, — по строке `↳ тест подключён: <путь>` в выводе `npm test`.

---

## Fail-fast: битый тест роняет прогон

Любая ошибка загрузки или регистрации теста **фатальна** (`process.exit(1)`),
а не «⚠️ не удалось загрузить…» в логе:

- синтаксическая ошибка в файле тестов;
- файл не экспортирует функцию регистрации;
- исключение при регистрации тестов.

Дополнительно раннер падает, если QUnit не выполнил ни одного теста.

---

## Папки: куда класть тест

| Папка | Что в ней | Пример модуля QUnit |
|---|---|---|
| `Number/`, `Array/`, `String/` | методы прототипов (`lib/number.js`, `lib/number_math.js`, `lib/array.js`, `lib/array_general.js`, `src/chaslib/*.js`) | `Number: pow (lib/number_math.js)` |
| `Canvas/` | методы контекста и функции из `lib/canvas.js` | `Canvas: drawPolyline (lib/canvas.js)` |
| `Circle/`, `Triangle/`, `RectilinearSolid/`, `Complex/`, `ArithmeticProgression/`, `GeometricProgression/` | классы — папка по имени класса | `RectilinearSolid: volume (lib/rectilinearSolid.js)` |
| `func/`, `func_assert/`, `figure/`, `math_functions/`, `osnmas/` | глобальные функции — папка по имени файла `lib/` | `func: genPifag (lib/func.js)` |
| `lx/`, `lxchisl/`, `lxsoch/` | словари — файл на слово или словосочетание | `lx: кукла (lib/lx.js)` |
| `task/` | методы `NAtask` из `src/chas2/task.js` | `Task: setCorrespondenceTask` |
| `Bundle/`, `lib/` | свойства бандла и всех `lib/*.js` разом | `Bundle: use strict (Gruntfile.js, concat)` |

Модуль называют `Модуль: метод (файл-источник)`. Где один тест проверяет сразу семейство
функций (`sin / cos`, промежутки монотонности), файл один на семейство: `test/Number/sin.js`.

### Имена модулей и тестов бывают данными

Тесты `test/math_functions/` подменяют `Math.random` генератором с зерном
`<модуль> / <тест>` (`seedRandomPerTest` в `test/helpers/mathFunctions.js`), и только для
модулей, чьё имя начинается с `Math Functions`. Переименовать такой модуль или тест —
значит сменить случайные данные теста (зелёный тест может начать проверять другое
или падать), а убрать префикс `Math Functions` — значит отключить зерно совсем.
Поэтому при переносе этих тестов имена не меняют.

### Перенос тестов без потерь

Тесты переносят, не перепечатывая тела, и сверяют список тестов до и после:
имя, число проверок, сколько упало. Порядок не важен — лоадер подключает файлы по алфавиту.
Скрипт пишет строку на каждый тест:

```js
// record.js: node -r ./record.js test/run-node-tests.js
const fs = require('fs');
const QUnit = require(process.cwd() + '/node_modules/qunit');
fs.writeFileSync(process.env.RECORD_OUT, '');
QUnit.testDone(d => fs.appendFileSync(process.env.RECORD_OUT, [d.module, d.name, d.total, d.failed].join('\t') + '\n'));
```

```bash
RECORD_OUT=/tmp/before.tsv node -r ./record.js test/run-node-tests.js   # на devel
RECORD_OUT=/tmp/after.tsv node -r ./record.js test/run-node-tests.js    # после переноса
diff <(cut -f2- /tmp/before.tsv | sort) <(cut -f2- /tmp/after.tsv | sort) && echo совпадают
```

`cut -f2-` отбрасывает модуль: при переносе он обычно переименовывается (кроме
`Math Functions`, см. выше). Одинаковые имена тестов в разных файлах (`Формы слова`
в `lx/`) — норма, сверка по отсортированному списку их учитывает. Сборка для «до» и «после»
должна быть одна и та же: `lib/` в `devel` меняется, и число проверок может уйти вместе с ней.

## Как запускать

```bash
npm install
npm install --no-save grunt-cli canvas   # одной командой, см. how_to_review_PR.md, «Подводные камни»
./node_modules/.bin/grunt                 # сборка — нужна для build/lib/chas-lib.js
npm test                                  # node-тесты (QUnit + jsdom); Node 22.12.0, как в CI
```

Голого `grunt` в `PATH` обычно нет: его даёт `grunt-cli` из `node_modules`.

Старые браузерные тесты из `test/old/` (собираются в `build/test/old/`) запускаются
`./node_modules/.bin/grunt qunit`, но сейчас эта команда не работает, ни на `devel`,
ни после переноса в `old/`: страница падает с `QUnit.on is not a function`
(мост `grunt-contrib-qunit` 6 рассчитан на QUnit 2, а `templ-test.html` подключает
`qunitjs` 1.23) и `math is not defined`, и Chrome выходит по тайм-ауту.

CI (`.github/workflows/ci.yml`) гоняет `grunt` + `node test/run-node-tests.js`
на Node 22.12.0; браузерный `grunt qunit` в CI не запускается.

---

## См. также

- [Файловая структура репозитория](repo_structure.md)
- [#3848](https://github.com/nickkolok/chas-ege/pull/3848) — перенос тестов в `test/`,
  покадровый лоадер, fail-fast.
