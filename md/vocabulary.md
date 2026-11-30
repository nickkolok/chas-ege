# Склонение слов и числительных

В этом справочнике описаны функции для работы с русским языком: склонение существительных, согласование числительных с существительными и прилагательными. Это нужно, чтобы условия задач звучали грамотно (например, «5 дней», «23 метра», «102 конференции»).


## `sklonlxkand()` — склонение существительных

Преобразует строку-существительное (или массив таких строк) в объект Word, содержащий все формы слова в 12 падежах.
- **Единственное число:** `ie` (именительный), `re` (родительный), `de` (дательный), `ve` (винительный), `te` (творительный), `pe` (предложный).
- **Множественное число:** `im` (именительный), `rm` (родительный), `dm` (дательный), `vm` (винительный), `tm` (творительный), `pm` (предложный).
Если слово уже есть в словаре (lx), возвращает готовый Word, если нет, то пытается определить основу по суффиксу и клонирует шаблон склонения. Поддерживает рекурсивную обработку массивов.
**Пример использования:**

```javascript
// Простое склонение
let konf = sklonlxkand('конференция');
text += 'на ' + konf.pe; //"на конференции"
// Случайный выбор из списка
let event = sklonlxkand(['фестиваль', 'слёт', 'мероприятие'].iz());
text += 'во время ' + event.re; //"во время фестиваля"
// Массив сразу
let items = sklonlxkand(['ручка', 'тетрадь', 'линейка']);
text += 'купил ' + items[0].ve + ', ' + items[1].ve + ' и ' + items[2].ve;
// "купил ручку, тетрадь и линейку"
```





## `chislitlx(число, существительное[, падеж])` — числительное + существительное

Возвращает корректно согласованную фразу вида «5 дней», «23 метра», «102 конференции».
Автоматически выбирает нужную форму существительного в зависимости от числа. Используется в большинстве случаев, когда нужно вывести число с подписью.
**Аргументы:**
- `number` — число (целое или дробное, в том числе отрицательное: форма слова выбирается по модулю, «-4 градуса», «-21 градус»),
- `noun` — слово (строка или результат `sklonlxkand`),
- `case` — желаемый падеж (по умолчанию `'i'` — именительный):
  - `'i'` — именительный
  - `'r'` — родительный
  - `'d'` — дательный
  - `'v'` — винительный
  - `'t'` — творительный
  - `'p'` — предложный
- `separator` — строка между числом и словом (по умолчанию пробел). Это четвёртый аргумент,
  и это не прилагательное: `chislitlx(5, 'кукла', '$', '~')` → `$ 5 $~кукол`.
  Прилагательное с числительным согласуется отдельно — см. `declensionOfAdjectives()` ниже.

Можно добавить `$` в `case`, чтобы число отображалось в LaTeX: `chislitlx(5, 'день', '$i')` → `$ 5 $ дней`.
Можно добавить `.` в `case`, чтобы число не приводилось к «стандарту» (осталось с точкой, а не с запятой).

**Пример использования:**

```javascript
let days = sl(2, 10);
text += 'длится ' + chislitlx(days, 'день') + '.'; 
// "длится 7 дней."


let books = 21;
text += 'купил ' + chislitlx(books, 'книга', 'v') + '.';
// "купил 21 книгу."


let points = 100;
text += 'за ' + chislitlx(points, 'балл', '$r') + '.';
// "за $ 100 $ баллов."




## `chislitM(число, s1, s2, s5)` — выбор формы слова по правилу

Вспомогательная функция для `chislitlx`, редко используется напрямую. Выбирает форму слова по правилу:
- если число оканчивается на 1 (но не 11) → `s1` («1 день»),
- если на 2–4 (но не 12–14) → `s2` («2 дня»),
- иначе → `s5` («5 дней»).
**Пример использования:**

```javascript
// Ручное согласование
let dist = 1500;
text += 'проехал ' + chislitM(dist, 'метр', 'метра', 'метров');
// "проехал 1500 метров"

// С LaTeX
text += 'на расстоянии ' + chislitM(3, 'километр', 'километра', 'километров', true, false);
// "на расстоянии $3$ километра"
```




## `chislit(n, f1, f2, f5)` — только выбор формы слова

Только выбирает форму слова, без форматирования числа. Используется, когда нужно согласовать глагол или другую часть речи.
**Пример использования:**

```javascript
let n = 3;
text += chislit(n, 'имеет', 'имеют', 'имеют'); 
// "имеют"

let k = 1;
text += 'это значит, что ' + k + ' ' + chislit(k, 'участник пришёл', 'участника пришли', 'участников пришли');
// "это значит, что 1 участник пришёл"
```




## `declensionOfAdjectives(число, прилагательное)` — склонение прилагательных с числительными

Согласует прилагательное с числительным: «1 красный», «3 зелёных», «7 красных».

**Возвращает число вместе с прилагательным** (внутри — `chislitM`), поэтому число не нужно
добавлять повторно: ни литералом, ни ещё одним `chislitlx`. Форму существительного дописывают отдельно.

**Пример использования:**

```javascript
let color = 'красный';
let count = 7;
text += declensionOfAdjectives(count, color) + ' ' + chislit(count, 'шарик', 'шарика', 'шариков');
// "7 красных шариков"

let adj = declensionOfAdjectives(3, 'зелёный');
text += adj + ' яблока';
// "3 зелёных яблока"
```

Так нельзя — число выведется дважды:

```javascript
chislitlx(count, declensionOfAdjectives(count, color) + ' шарик');
// "7 7 красных шариков"
```

Живой пример — `zdn/matege2023p/4/621772.js`.





## `selectVerbGender(глагол, существительноеИлиРод)` — глагол прошедшего времени по роду

Ставит глагол прошедшего времени (он передаётся в мужском роде) в род и число существительного:
«катер **отправился**», «лодка **отправилась**», «судно **отправилось**».

Второй аргумент — одно из трёх:
- существительное в именительном падеже (строка): род берётся из `sklonlxkand(…).rod`;
- объект с полем `rod` — например, результат `sklonlxkand()`;
- род числом: `0` — мужской, `1` — женский, `2` — средний, `3` — множественное число.

Окончание подбирается само: глаголы на `-л` получают `-а/-о/-и` (купил → купила),
остальные — `-ла/-ло/-ли` (мог → могла), возвратные `-ся` → `-сь` (отправился → отправилась).
Неправильные формы — нёс → несла, шёл → шла, жёг → жгла, сжёг → сожгла и т. п. — берутся
из словаря `lib/lxglagol.js` по самому длинному подходящему окончанию, поэтому приставочные
глаголы (принёс, пришёл, приобрёл) склеивать вручную не нужно.
Если какой-то глагол получился неверно, его записывают в `lib/lxglagol.js`, а не обходят в шаблоне.

**Пример использования:**

```javascript
let vehicle = sklonlxkand(['катер', 'лодка', 'судно'].iz());
text += vehicle.ie.toZagl() + ' ' + selectVerbGender('отправился', vehicle) + ' в путь.';
// "Лодка отправилась в путь."

text += 'Машина ' + selectVerbGender('приобрёл', 'машина') + ' скорость';
// "Машина приобрела скорость"

let rod = sl(0, 2);
text += 'Из пункта $A$ ' + selectVerbGender('выехал', rod) + ' перв' + ['ый', 'ая', 'ое'][rod] + ' …';
// "Из пункта $A$ выехала первая …"
```

Глагол не нужно выбирать через `['выехал', 'выехала', 'выехало'][rod]`: это и есть то,
что делает `selectVerbGender`. Живые примеры — `zdn/matege2024p/10/99602.js`, `99591.js`.


## Кто читает словари: потребители правки `lx.js`, `lxskl.js`, `lxglagol.js`, `osnmas.js`, `decorations.js`

Словарь — не функция: при его правке «прогнать потребителей» значит найти шаблоны,
до которых изменённые слова доходят через функции `lib/` или напрямую
(как прогонять — [ревью PR](how_to_review_PR.md), «Прогнать потребителей»).

| Словарь | Кто его читает в `lib/`, `src/` | Что искать в шаблонах |
|---|---|---|
| `lx` — один объект из `lib/lx.js`, `lxnar.js`, `lxsoch.js`, `lxchisl.js` (ключи не повторяются) | `sklonlxkand` (`lib/sklon.js`), а через неё: `new Word('строка')`, `chislitlx` и `Number.prototype.chislitlx`, `.toChMin`, `.randToChMin`, `.rub`, `multiplierPhrase`, `declensionOfAdjectives`, `selectVerbGender` и `selectParticipleGender` (род — `sklonlxkand(…).rod`), `lx_declareClarifiedPhrase`; напрямую `lx[…]` — `mt_imen4ug` (`array_mt.js`), `fn_na`, `fn_formul` (`dvig_fn.js`), `voprVel` (`dvig_rz.js`), `perevodVelichin` (`func.js`); в `src/chas2/task.js` — `sklonlxkand`, `chislitlx` | изменённое слово в кавычках; массивы `om.*`, где оно есть (ниже) |
| `lxskl` — окончания (`lib/lxskl.js`) | `sklonlxkand` и `autosklon` — для слов, которых нет в `lx` | правка окончания меняет **все** несловарные слова с ним: все вызовы функций из строки выше |
| `lxglagol` — глаголы (`lib/lxglagol.js`) | `selectVerbGender` | `selectVerbGender\(` |
| `om.*` (`lib/osnmas.js`) | `ordinalNumber` ← `om.porchisl`, `multiplierPhrase` ← `om.multiplierWords`, `getAdequateVehicles` ← `om.adequateSpeed`, `genPifag` ← `om.pifagtr`, `dvig_fn.js` и `dvig_rz.js` ← `om.otvnaydite`, `om.utochn`, `om.utochn2`; `nazvVel` и `voprVel` (`dvig_rz.js`) ← `om.ravno`, `om.sostavl` (по роду) | `om\.<массив>\b` и вызовы этих функций |
| `decor.*` (`lib/decorations.js`) | никто: слова из них шаблоны склоняют сами (`sklonlxkand(decor.pedestrianOnRoad.iz())`) | `decor\.<массив>\b` |

Список в таблице — на ноябрь 2026; заново он собирается так:

```bash
git grep -n -E 'sklonlxkand\(|lx\[' -- lib src ':!lib/lx*.js'     # кто читает lx
git grep -n -E 'om\.porchisl\b' -- lib src ':!lib/osnmas.js'      # кто читает массив om
```

Поля слова шаблоны читают и сами: не только падежи (`.ve`, `.rm`), но и `.rod`, `.odu`, `.sbs`.
Например, `zdn/matege2024b/15/12696305.js` пишет `'заказал' + ['', 'а'][name.rod]`, и когда
у «Никиты» появилась словарная статья с мужским родом (#3845), «Никита заказала» стало «заказал».

**Шаблоны с изменёнными словами `lx`.** Изменённые ключи — сравнением словаря до и после,
шаблоны — по слову в кавычках (`'Иван'`, а не «Иванов» и не автор «Суматохина Александра»)
и по массивам `om.*` и `decor.*`, где оно есть (`lib/osnmas.js` и `lib/decorations.js` загружаются
в изолированный контекст, как в `test/osnmas/porchisl.js`):

```bash
N=3847; NEW=upstream/pr/$N; OLD=$(git merge-base upstream/devel $NEW)   # у смёрженного PR: OLD=<мерж>^1, NEW=<мерж>
TPL=upstream/devel   # где искать шаблоны и массивы om.*, decor.*: нынешний devel, а не база PR
git show $OLD:lib/lx.js > /tmp/lx-old.js; git show $NEW:lib/lx.js > /tmp/lx-new.js
node -e '
const vm = require("vm"), fs = require("fs");
const load = (f) => { const c = {}; vm.runInNewContext(fs.readFileSync(f, "utf8") + ";this.lx = lx;", c); return c.lx; };
const a = load(process.argv[1]), b = load(process.argv[2]);
for (const k of new Set([...Object.keys(a), ...Object.keys(b)]))
	if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) console.log(k);
' /tmp/lx-old.js /tmp/lx-new.js > /tmp/lx-keys.txt
sed "s/.*/'&'/" /tmp/lx-keys.txt > /tmp/lx-quoted.txt
# массивы om.* и decor.* с этими словами — по значениям, а не по тексту: так находятся и геттеры,
# и массивы в несколько строк; геттер выбирает вариант имени при обращении, поэтому — 50 обращений
git show $TPL:lib/osnmas.js > /tmp/osnmas.js; git show $TPL:lib/decorations.js > /tmp/decorations.js
node -e '
const vm = require("vm"), fs = require("fs");
const words = fs.readFileSync("/tmp/lx-keys.txt", "utf8").split("\n").filter(Boolean).map((w) => JSON.stringify(w));
const c = { window: {} }; vm.createContext(c);
vm.runInContext("Array.prototype.iz = function () { return this[Math.floor(Math.random() * this.length)]; };", c);
vm.runInContext(fs.readFileSync("/tmp/osnmas.js", "utf8"), c);
vm.runInContext(fs.readFileSync("/tmp/decorations.js", "utf8") + ";this.decor = decor;", c);
for (const [name, obj] of [["om", c.om], ["decor", c.decor]]) for (const k of Object.keys(obj)) {
	let text = "";
	for (let i = 0; i < 50; i++) text += JSON.stringify(obj[k]);
	if (words.some((w) => text.includes(w))) console.log(name + "." + k);
}' > /tmp/lx-om.txt
{
	git grep -l -F -f /tmp/lx-quoted.txt $TPL -- zdn
	sed "s/'/\"/g" /tmp/lx-quoted.txt | git grep -l -F -f - $TPL -- zdn
	sed 's/\./\\./; s/$/\\b/' /tmp/lx-om.txt | git grep -l -E -f - $TPL -- zdn
} | sed "s|^$TPL:||" | grep '\.js$' | grep -v -e '/main\.js$' -e '/fipi\.js$' | sort -u > /tmp/lx-templates.txt
wc -l /tmp/lx-keys.txt /tmp/lx-templates.txt; cat /tmp/lx-om.txt
# у #3847: 1 ключ, 20 шаблонов, массивы om.adequateSpeed и decor.pedestrianOnRoad
# у #3845 (смёржен, OLD=e83569ae0^1 NEW=e83569ae0): 45 ключей, 29 шаблонов, om.maleNames и om.childMaleNames
```

- `OLD` — база PR (`git merge-base`), а не `upstream/devel`: у PR со старой базой иначе «изменёнными»
  окажутся и слова, которые `devel` получил позже. У #3847 (база до мержа #3845) с `OLD=upstream/devel`
  выходило 46 ключей и 47 шаблонов — 45 мужских имён из #3845 — вместо 1 ключа и 20 шаблонов.
- Шаблоны и массивы `om.*`, `decor.*` — из `TPL`, нынешнего `devel`: в базе PR со старой базой нет шаблонов,
  появившихся в `devel` позже, а прогоняют потребителей на `devel` (`dev/consumers-diff.js --before devel`).
  Ключи же сравниваются от `OLD` (пункт выше).
- Сравнивается только `lib/lx.js`. Если PR правит `lxnar.js`, `lxsoch.js` или `lxchisl.js`,
  те же две команды повторяют для этого файла (имя файла — вместо `lib/lx.js`).

- Шаблоны открытых PR сюда не попадают: их ищут тем же `git grep` по головам PR
  (`dev/consumers-diff.js --from-prs` делает это сам, если задать `--grep`).
- Правка `lxskl.js` (окончания) — не по словам: потребители все, кто склоняет несловарные слова.
