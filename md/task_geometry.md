# Шаблоны по геометрии (планиметрии или стереометрии)

При написании шаблонов по геометрии следует,
наряду с общими рекомендациями 


## Буквы на чертеже

За случайную перестановку отвечает `NAtask.modifiers.variativeABC(letters);`
Его надлежит использовать, если не указано обратное.
`NAtask.modifiers.variativeABC(letters);` используется после `set*Task(...);`,
но перед `NAtask.modifiers.addCanvasIllustration(...);`, если таковой есть.

Благодаря тому, что массив `letters` передаётся по ссылке,
буквы на чертеже и в условии задачи соответствуют друг другу.
В случае, если чертежа нет, можно сокращать: `NAtask.modifiers.variativeABC();`

Подписи вершин фигуры рисует `ctx.signVertices(points, letters)` из `lib/canvas.js`:
буквы из `letters` ставятся у вершин `points` (например, после `autoScale()`)
шрифтом 20px liberation_sans: для первой половины вершин — под вершиной,
для второй — над вершиной. Вызывать после `ctx.drawFigure(...)` в контексте
с отражённой осью Y; метод сам временно переворачивает ось обратно,
чтобы буквы не были перевёрнуты, и восстанавливает контекст (`save`/`restore`).
Третий необязательный аргумент — настройки подписей:
`above` — номера вершин, которые подписываются над вершиной, если «верхние»
вершины не совпадают со второй половиной: `ctx.signVertices(points, letters, {above: [2, 3]})`
(вершины 2 и 3 сверху, остальные снизу); `font`, `textAlign`, `textBaseline`,
`fillStyle`, `offsetBelow` (по умолчанию 25) и `offsetAbove` (по умолчанию -5);
не заданные берутся из контекста или по умолчанию.
Метод ждёт отражённую ось Y, поэтому если шаблон затем сам подписывает другие точки
(например, центр $O$) после своего `ctx.scale(1, -1)`, то `signVertices` вызывают
до этого `scale`, а не вместо строки с `forEach`: иначе ось отразится дважды
и буквы окажутся перевёрнутыми.

```js
ctx.drawFigure(points, triangle.connectionMatrix);
ctx.signVertices(points, letters);
// или с явным списком вершин для подписи сверху:
ctx.signVertices(points, letters, {above: [2, 3]});
```

Если подписи нужны не по вертикальным отступам, а наружу от центра фигуры,
задайте `awayFrom` — точку, от которой подписи отодвигаются, и `distance`
(по умолчанию 20): положение считает `labelPositionAwayFrom()`, а `above`,
`offsetBelow` и `offsetAbove` не используются. Координаты `awayFrom` — те же,
что у `points` (до отражения оси Y); для фигуры, центрированной в начале
координат, это `{x: 0, y: 0}`. Расстояние отсчитывается от точки привязки текста,
поэтому при `awayFrom` буквы по умолчанию ставятся по центру (`textAlign: 'center'`,
`textBaseline: 'middle'`); явно заданные `textAlign` и `textBaseline` важнее.
Вершина, совпадающая с `awayFrom` (например, центр O среди подписываемых точек), — `RangeError`:
направление «наружу» для неё не определено, поэтому такую точку в `points` не включают
и подписывают отдельно.

```js
ctx.signVertices(points, letters, {awayFrom: {x: 0, y: 0}, distance: 18});
```


## Построение чертежа

Если образец задачи предполагает чертёж,
то его нужно сделать с помощью `NAtask.modifiers.addCanvasIllustration(...);`

Следует использовать `autoScale()`, если это возможно.
Если фигура может оказаться больше поля, передайте `{shrink: true}`:
тогда она не отбраковывается, а сначала уменьшается в 10, 100, … раз.
Чтобы фигура оказалась посередине поля, передайте `{center: true}`:
середина её габаритов переносится в середину поля
(без этой опции на месте остаётся начало координат).

Чтобы перенести начало координат в центр холста, используйте `ctx.translateToCenter()`:
размеры берутся из самого холста, поэтому дублировать `width`/`height`
из `addCanvasIllustration` в `paint` не нужно.
Ломаную через последовательные точки `(xs[i], ys[i])` рисует `ctx.drawPolyline(xs, ys)`
(например, график по массивам времён и значений); стиль линий — текущие `strokeStyle`/`lineWidth`,
третий аргумент `dotRadius` добавляет закрашенные точки в вершинах.
Угол на чертеже отмечает `ctx.arcBetweenSegments(points)` (`lib/canvas.js`):
три точки `[previous, vertex, next]` задают угол при вершине `vertex`,
четыре — угол между двумя отрезками при их пересечении. Для прямого угла
рисуется значок прямого угла, иначе — дуга. Точки передаются как есть
(например, `points` после `autoScale()`); разворачивать их вручную
в плоский массив `[points[0].x, points[0].y, …]` не нужно, хотя прежняя
запись координатами тоже поддерживается. Второй аргумент — радиус дуги
(по умолчанию 20), третий — `true`, если значок прямого угла нужен
независимо от величины угла. Несколько дуг подряд рисует
`ctx.arcBetweenSegmentsCount(points, radius, number, step)`.
Весь массив `points` передают, только если в нём ровно три точки:
у треугольника с добавленной вершиной (например, основанием высоты)
их четыре, и это уже угол между отрезками, а не при вершине;
в таком случае нужные точки перечисляют явно.

```js
ctx.arcBetweenSegments(points);//угол при вершине points[1], если в points три точки
ctx.arcBetweenSegments([points[0], points[1], points[2]]);//то же, когда точек у фигуры больше
ctx.arcBetweenSegments([points[2], points[0], points[3]], 15, true);//значок прямого угла при points[0]
```

Следует использовать классы `Triangle` и т.д., если это требуется в задаче.
Чертёж должен соответствовать условию задачи
(т.е. его элементы должны быть пропорциональны тем, что описаны в условии);
соответственно, имеет смысл избегать исходных данных,
по которым трудно построить хорошо читаемый чертёж
(например, угла в 1 градус в треугольнике).


## Вписанные многоугольники

Вершины многоугольника, вписанного в окружность, удобно строить по дугам между
соседними вершинами: `circle.inscribedPolygonByArcs(arcs, startAngle, {angleInDegrees: true})`
(`lib/circle.js`). Дуги откладываются от стартового угла последовательно, сумма дуг —
полный оборот; нижнюю границу дуги (чтобы вершины на чертеже не сливались) задаёт шаблон.
Тип фигуры задаётся дугами: для вписанного четырёхугольника равенство дуг боковых сторон
(arcAB = arcCD) равносильно BC ∥ AD — равнобедренной трапеции. Дуги `[AB, BC, CD, DA]`.

```js
let points = circle.inscribedPolygonByArcs([arcAB, arcBC, arcCD, arcDA], phiA, {angleInDegrees: true});
```

## Подписи точек на чертеже

Подписи не должны наезжать на линии чертежа; готовые помощники лежат в `lib/func.js`:

* `labelPositionAwayFrom(point, from, distance)` — подпись точки `point`
  на расстоянии `distance` в направлении от `from`
  (например, вершина фигуры — наружу от её центра);
* `labelPositionOutsideSegment(point, segmentStart, segmentEnd, from, distance)` —
  подпись точки на отрезке, по нормали со стороны без `from`;
* `labelPositionAwayFromSegments(point, segments, distance, directions)` —
  подпись точки в стороне от набора отрезков: из `directions` (по умолчанию 12)
  равномерных направлений на расстоянии `distance` выбирается то,
  где расстояние до ближайшего отрезка максимально; при равенстве — первое
  (вдоль оси X). Расстояния сравниваются с допуском `1e-9`, поэтому направления,
  равные геометрически (например, симметричные), остаются равными и после
  округления. Расстояние отсчитывается от точки привязки текста, поэтому подпись
  рисуют с `ctx.textAlign = 'center'` и `ctx.textBaseline = 'middle'`;
* `segmentsFromConnectionMatrix(points, connectionMatrix)` — отрезки фигуры
  по матрице смежности в формате `ctx.drawFigure()`:
  истинный `connectionMatrix[i][j]` даёт отрезок `points[i+1]`—`points[j]`.
  Рёбра уже заданы матрицей — не перечисляйте их вручную второй раз.

Подпись у середины ребра (например, вероятность на ветви дерева) рисует
`ctx.signSegmentInMiddle(x1, y1, x2, y2, letter, length, maxLength)` из `lib/canvas.js`;
сторона отрезка выбирается случайно. Если сторона важна, используйте
`ctx.signSegmentOnSide(x1, y1, x2, y2, letter, length, maxLength, side)`:
`side = 1` — по нормали, повёрнутой на +90° от направления отрезка
(в координатах холста, где ось y направлена вниз, — по часовой стрелке:
у отрезка слева направо подпись снизу), `side = -1` — по противоположной.
Нормаль считается через `atan2`, поэтому при перестановке концов отрезка
сторона меняется на противоположную.
`side` умножает расстояние `length`, поэтому передают ровно `1` или `-1`:
`2` молча поставит подпись вдвое дальше, а `0` (как и пропущенный `side`) считается `1`.
Расстояние отсчитывается от точки привязки текста: чтобы подпись стояла
на нормали симметрично, рисуйте с `ctx.textAlign = 'center'` и `ctx.textBaseline = 'middle'`.

Если сторону удобнее задать не направлением отрезка, а точкой
(«снаружи фигуры» — со стороны, где нет её центра), та же подпись у середины
ребра получается из `labelPositionOutsideSegment()` (см. выше):

```js
let [mx, my] = coordinatesMiddleOfSegment(x1, y1, x2, y2);
let label = labelPositionOutsideSegment({x: mx, y: my}, {x: x1, y: y1}, {x: x2, y: y2}, center, 18);
ctx.fillText(letter, label.x, label.y);
```

Расстояние от точки до отрезка: `distanceFromPointToSegment(point, segmentStart, segmentEnd)`.
Расстояние между двумя точками плоскости (например, вершинами после `autoScale()`)
считает `lengthInPlane(p1, p2)` из `lib/figure.js`; `lengthInSpace()` — для точек с координатой `z`.

## Пифагоровы тройки

Случайную пифагорову тройку `[меньший катет, больший катет, гипотенуза]`
с гипотенузой не больше `maxSide` даёт `genPifag(maxSide)` из `lib/func.js`
(по умолчанию `maxSide = 125`). Выбор идёт среди всех троек, и примитивных, и кратных,
поэтому подбирать тройку вручную по формуле Евклида или перебором с отбраковкой
в `retryWhileError` не нужно:

```js
let [leg1, leg2, hypotenuse] = genPifag(65);
```

Тройки лежат в кэше `genPifag.cache` и достраиваются, если запрошена гипотенуза больше.
Список `om.pifagtr` (3-4-5, 5-12-13, 8-15-17, 7-24-25) — это «узнаваемые» тройки
для методических целей, он не меняется.

## Клетчатая бумага и кольцо

Для задач на квадратной решётке («план местности», фигуры на клетчатой бумаге)
не нужно повторять в `paint` подготовку холста: белый фон, серая сетка,
перенос начала координат в центр и масштабирование в единицы клетки делает
`ctx.gridPaper(cell, cells)` (`lib/canvas.js`). После него координаты фигур
задаются в клетках, а толщина линий фигуры — как `lineWidth / cell`:

```js
ctx.gridPaper(30, 6);
ctx.strokeStyle = om.secondaryBrandColors[0];
ctx.lineWidth = 4 / 30;
ctx.drawFigure(figure.vertices, figure.connectionMatrix);
```

Закрасить кольцо между двумя концентрическими окружностями (например,
заштрихованную фигуру между внутренним и внешним кругом) можно одним вызовом
`ctx.fillRing(x, y, outerRadius, innerRadius)` (`lib/canvas.js`); цвет берётся
из текущего `fillStyle`, внутренний круг остаётся пустым. Обводку окружностей
делайте отдельно — `ctx.drawCircle(...)` или `circle.drawOnto(ctx)`.

## Внешние углы

Внешний угол при вершине — продление стороны за вершину и дуга между
продлением и второй стороной — рисует `ctx.drawExternalAngle(previous, vertex, next, options)`
(`lib/canvas.js`). Точки берутся из фигуры после `autoScale`: `previous` и `next` —
точки на двух сторонах угла, `vertex` — сама вершина. Продление рисуется текущим
`strokeStyle`, дуга — цветом `options.arcStrokeStyle`, если он задан;
`options.radius` (по умолчанию 20) — радиус дуги, `options.rayLength`
(по умолчанию 40) — длина продления. Возвращается конец продления.

```js
ctx.drawExternalAngle(points[0], points[1], points[2], {
	radius: 15,
	rayLength: 40,
	arcStrokeStyle: om.primaryBrandColors.iz(),
});
```

Подбирать координату конца продления под размер холста и записывать её
дважды — в отрезке и в дуге — не нужно.

## Невидимые рёбра многогранника

Невидимые рёбра рисуются пунктиром (или не рисуются, если так в образце).
Какие из них невидимы, считать вручную для каждого ракурса не нужно:
в `lib/figure.js` есть

* `facesVisibility(vertices, points2D, faces)` - видна ли каждая грань
  выпуклого многогранника; `vertices` - вершины в пространстве,
  `points2D` - их проекции (`project3DTo2D()`, можно после `autoScale()`
  и сдвига), `faces` - номера вершин каждой грани;
* `isOnVisibleFace(faces, visibility, vertexIndices)` - лежит ли ребро
  (или отрезок сечения с концами на рёбрах) в видимой грани;
* `dashHiddenEdges(connectionMatrix, faces, visibility, dash)` - копия матрицы
  смежности для `drawFigure()` с пунктиром на невидимых рёбрах.

```js
let faces = [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]];
let visibility = facesVisibility(vertices, points2D, faces);
ct.drawFigure(points2D, dashHiddenEdges(prism.connectionMatrix, faces, visibility, [7, 5]));
```

У параллелепипеда (`Parallelepiped`) и куба (`Cube`) грани тоже есть — `par.faces` (нижнее основание, верхнее, затем четыре боковые; порядок вершин см. `verticesOfFigure` — верхнее основание начинается с вершины над `D`), перечислять их вручную не нужно.

Примеры: `zdn/matege2024b/13/510140.js`, `514225.js`, `526994.js`.

## Деталь с прямыми двугранными углами

Многогранник, составленный из прямоугольных параллелепипедов («деталь имеет форму
изображённого на рисунке многогранника, все двугранные углы прямые»), — это
`RectilinearSolid` из `lib/rectilinearSolid.js`. Параллелепипеды задаются массивами
`[x1, y1, z1, x2, y2, z2]`: ось x — вправо, y — вглубь рисунка, z — вверх.
Они могут касаться и перекрываться, многогранник — их объединение.

* `volume()` и `surfaceArea()` — объём и площадь поверхности; общие грани
  параллелепипедов в поверхность не входят, складывать и вычитать вручную не нужно;
* `ct.drawRectilinearSolid(solid, {labels})` рисует деталь в кабинетной проекции,
  вписанной в холст: невидимые рёбра — штрихом, подписи `labels` — у середины
  ребра `from`–`to`, снаружи от рисунка или в сторону `direction` (в координатах холста).
* `rectilinearSolidProjection(o)` — проекция `drawRectilinearSolid()`:
  `{depthScale, depthAngle, kx, kz, project, toViewer}`, где
  `kx = depthScale·cos(depthAngle)`, `kz = depthScale·sin(depthAngle)` — сдвиг
  заднего ребра относительно переднего. Нужна, чтобы проверить положение подписей
  (`genAssert`), не переписывая формулу проекции в шаблоне; тот же `o` передаётся
  в `drawRectilinearSolid()`. Ср. `parallelepipedVertices()`/`parallelepipedSize()`.
* `rectilinearSolidLayout(solid, o)` — раскладка `drawRectilinearSolid()`:
  `{projection, scale, center, toCanvas, toCanvas2D, labelPosition}`. `center` — центр
  рисунка в координатах холста, `toCanvas([x, y, z])` — точка холста `{x, y}`,
  `labelPosition({from, to, direction, distance})` — где встанет подпись (`distance`
  по умолчанию 14). Нужна, чтобы проверить положение подписей в пикселях (`genAssert`),
  не переписывая масштаб и центрирование в шаблоне; те же `width`/`height`/`padding`/
  `maxScale`, что в `drawRectilinearSolid()`.

```js
// Ступенька: нижний параллелепипед a × d × c, сзади на нём верхний a × (d − s) × (h − c)
let detail = new RectilinearSolid([[0, 0, 0, a, d, c], [0, s, c, a, d, h]]);
let answer = detail.volume(); // или detail.surfaceArea()
let paint = function (ct) {
	ct.drawRectilinearSolid(detail, {
		labels: [
			{from: [0, 0, 0], to: [a, 0, 0], text: a},
			{from: [a, d, 0], to: [a, d, h], text: h, direction: [1, 0]},
		],
	});
};
```

## Векторы на координатной плоскости

Векторы в шаблонах задаются массивами координат `[x, y]` (или `[x, y, z]`),
а вектор-отрезок — плоским массивом концов `[x1, y1, x2, y2]`.
Готовые операции — методы массивов в `lib/array.js`:

* `[x1, y1, x2, y2].coordVect()` — координаты вектора по концам (в пространстве — `[x1, y1, z1, x2, y2, z2]`);
* `a.scalprod(b)` — скалярное произведение;
* `a.veclength()` и `a.veclengthSquared()` — длина вектора и её квадрат;
* `a.veccos(b)` — косинус угла между ненулевыми векторами (без потери точности для целых координат);
* `a.vecangleInDegrees(b)` — угол между ненулевыми векторами в градусах.

Пересекаются ли два вектора-отрезка, проверяет `segmentIntersectionCount` (`lib/func.js`):

```js
let coordA = vectorA.coordVect();
genAssert(!segmentIntersectionCount(...vectorA, ...vectorB), 'Векторы A и B пересекаются');
let cos = coordA.veccos(vectorB.coordVect());
```

Эти формулы не нужно переписывать в шаблоне или копировать из соседнего шаблона.

## Параллелепипед: проекция и габариты

`ctx.drawParallelepiped(o, dottedLine, diagonal, setLineDash)` рисует коробку
с вершиной 5 в начале координат: передняя грань - прямоугольник `width` × `height`,
задняя сдвинута на `depth * cos(angle)` по горизонтали и `depth / 2` по вертикали.
Угол - в радианах и нормализуется (`parallelepipedAngle(angle)`): больше π -
уменьшается на π, π/2 и отсутствующий - π/6. Поэтому `angle: 40` - это
40 − 12π ≈ 2,30 (около 132°): косинус отрицательный, и глубина уходит **влево**.

В шаблонах встречаются два ракурса:

* ось Y вниз (`ct.scale(20, 20)`), `angle: 40` (реже `30`): глубина уходит влево,
  невидимы рёбра 0, 3, 4 - так в большинстве шаблонов, например
  `zdn/matege2024p/3/24.js`, `zdn/matege2024b/11/509658.js`;
* ось Y вверх (`ct.scale(1, -1)`), угол от 0 до π/2: глубина уходит вправо-вверх,
  невидимы рёбра 6, 8, 10 - `zdn/matege2024b/11/506456.js`, `512461.js`.

Номера рёбер - индексы в `dottedLine`. Переписывать формулу проекции в шаблоне
не нужно - в `lib/canvas.js` есть

* `parallelepipedVertices(o)` - восемь вершин проекции `[x, y]`: 1, 2, 5, 6 -
  передняя грань (5 - начало координат), 0, 3, 4, 7 - сдвинутая на глубину;
  0-3 лежат на высоте `height`, 4-7 - на нулевой;
* `parallelepipedSize(o)` - габарит проекции `{minX, minY, width, height}`:
  по нему чертёж вписывается в холст, а тот же `o` передаётся в `drawParallelepiped()`.
  Если глубина уходит влево, `minX` < 0: коробка начинается левее начала координат,
  и сдвигать чертёж нужно на `-minX`.

Обе функции объект `o` не меняют; `drawParallelepiped()`, как и раньше,
записывает в `o.angle` нормализованный угол.

```js
let box = {width: a, height: h, depth: a / 2, angle: 40};
let size = parallelepipedSize(box);
let m = 10; // поля в пикселях, чтобы крайние рёбра не обрезались
let s = Math.min((ct.canvas.width - 2 * m) / size.width, (ct.canvas.height - 2 * m) / size.height);
ct.translate(m, m);
ct.scale(s, s);
ct.translate(-size.minX, -size.minY); // ось Y вниз: габарит - от левого верхнего угла поля
ct.lineWidth = 2 / s; // толщина и штрих - в пикселях, а не в единицах чертежа
ct.drawParallelepiped(box, [0, 3, 4], false, [6 / s, 4 / s]);
```

## Примеры

### Планиметрия

[`zdn/matege2023p/1`](https://github.com/nickkolok/chas-ege/tree/devel/zdn/matege2023p/1)
[`zdn/matege2024b/12`](https://github.com/nickkolok/chas-ege/tree/devel/zdn/matege2024b/12)
[`zdn/matoge2024/15`](https://github.com/nickkolok/chas-ege/tree/devel/zdn/matoge2024/15)
[`zdn/matoge2024/16`](https://github.com/nickkolok/chas-ege/tree/devel/zdn/matoge2024/16)
[`zdn/matoge2024/17`](https://github.com/nickkolok/chas-ege/tree/devel/zdn/matoge2024/17)

### Стереометрия

[`zdn/matege2023p/2`](https://github.com/nickkolok/chas-ege/tree/devel/zdn/matege2023p/2)
