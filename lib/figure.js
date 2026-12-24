function findTriangleAngles(sideA, sideB, sideC) {
    if (!isValidTriangle(sideA, sideB, sideC)) {
        throw new Error("Three sides do not form a triangle");
    }

    const angleA = Math.acos((sideB * sideB + sideC * sideC - sideA * sideA) / (2 * sideB * sideC));
    const angleB = Math.acos((sideA * sideA + sideC * sideC - sideB * sideB) / (2 * sideA * sideC));
    const angleC = Math.acos((sideA * sideA + sideB * sideB - sideC * sideC) / (2 * sideA * sideB));
    return { angleA, angleB, angleC };
}

function findTriangleVertices(sideA, sideB, sideC, applicata) {
    if (!isValidTriangle(sideA, sideB, sideC)) {
        throw new Error("Invalid input: three sides do not form a triangle");
    }
    let verticesA = { x: 0, y: 0, z: applicata };
    let verticesB = { x: sideA, y: 0, z: applicata };
    let angleA = Math.acos((sideA * sideA + sideB * sideB - sideC * sideC) / (2 * sideA * sideB));
    let verticesC = {
        x: sideB * Math.cos(angleA),
        y: sideB * Math.sin(angleA),
        z: applicata,
    };

    let circumcenter = findCircumcenter3D(verticesA, verticesB, verticesC)
    // Центрировать треугольник нужно только в его плоскости (по x и y): сдвиг ещё и по z
    // обнулял аппликату, поскольку у центра описанной окружности треугольника, лежащего
    // в плоскости z = applicata, эта же координата равна applicata. В результате основание
    // приезжало в z = 0 вместо z = applicata, и высота фигуры оказывалась вдвое меньше
    // заданной, хотя volume и baseArea считались от полной высоты (issue #3472).
    let coordinate = [verticesA, verticesB, verticesC].map((elem) => ({
        x: elem.x - circumcenter.x,
        y: elem.y - circumcenter.y,
        z: elem.z,
    }))

    return coordinate;
}

function shiftCoordinate3D(point, {	x, y, z	}) {
    x = x || 0;
    y = y || 0;
    z = z || 0;
    return {
        x: point.x - x || 0,
        y: point.y - y || 0,
        z: point.z - z || 0
    };
}

function coordinatesMiddleOfSegment3D(point1, point2) {
    return {
        x: 0.5 * (point1.x + point2.x),
        y: 0.5 * (point1.y + point2.y),
        z: 0.5 * (point1.z + point2.z),
    }
}


function lengthInSpace(point1, point2) {
    return Math.sqrt(Math.pow(point2.x - point1.x, 2) + Math.pow(point2.y - point1.y, 2) + Math.pow(point2.z - point1.z, 2));
}

/**
 * Расстояние между двумя точками плоскости.
 * Точки — объекты с полями x и y (например, вершины после autoScale());
 * координата z не используется, в отличие от lengthInSpace().
 * @param {{x: number, y: number}} point1
 * @param {{x: number, y: number}} point2
 * @returns {number}
 * @example
 * lengthInPlane({x: 0, y: 0}, {x: 3, y: 4}); // 5
 */
function lengthInPlane(point1, point2) {
    return Math.hypot(point2.x - point1.x, point2.y - point1.y);
}

/**
 * Вычисляет векторное произведение двух векторов в 3D-пространстве.
 * @param {{x: number, y: number, z: number}} v1
 * @param {{x: number, y: number, z: number}} v2
 * @returns {{x: number, y: number, z: number}} Вектор, перпендикулярный v1 и v2
 */
function crossProduct3D(v1, v2) {
    return {
        x: v1.y * v2.z - v1.z * v2.y,
        y: v1.z * v2.x - v1.x * v2.z,
        z: v1.x * v2.y - v1.y * v2.x
    };
}

/**
 * Определяет, какие грани выпуклого многогранника видны на чертеже.
 *
 * Грань видна, если её внешняя нормаль смотрит на наблюдателя. Проверяется это
 * по проекции: у project3DTo2D оси чертежа x, y и направление на наблюдателя
 * образуют правую тройку, поэтому для обхода грани, согласованного с внешней
 * нормалью, ориентированная площадь проекции видимой грани положительна.
 * Внешнюю нормаль отличаем от внутренней по центру тяжести вершин.
 * Камера и масштаб не важны: подойдут проекции, сдвинутые и растянутые
 * (например, после autoScale()), но не отражённые - отражение меняет
 * видимость на обратную.
 *
 * @param {{x: number, y: number, z: number}[]} vertices Вершины многогранника в пространстве
 * @param {{x: number, y: number}[]} points2D Их проекции на чертёж, в том же порядке
 * @param {number[][]} faces Грани: номера вершин по порядку обхода (в любую сторону)
 * @returns {boolean[]} Для каждой грани - видна ли она
 * @example
 * let faces = [[0, 1, 2], [0, 1, 3], [1, 2, 3], [2, 0, 3]]; // тетраэдр
 * let visibility = facesVisibility(vertices, points2D, faces);
 */
function facesVisibility(vertices, points2D, faces) {
    let centroid = { x: 0, y: 0, z: 0 };
    vertices.forEach(function (vertex) {
        centroid.x += vertex.x / vertices.length;
        centroid.y += vertex.y / vertices.length;
        centroid.z += vertex.z / vertices.length;
    });
    return faces.map(function (face) {
        let p0 = vertices[face[0]], p1 = vertices[face[1]], p2 = vertices[face[2]];
        let normal = crossProduct3D(
            { x: p1.x - p0.x, y: p1.y - p0.y, z: p1.z - p0.z },
            { x: p2.x - p0.x, y: p2.y - p0.y, z: p2.z - p0.z }
        );
        // Если обход грани даёт нормаль внутрь, площадь берём с минусом
        let outward = normal.x * (p0.x - centroid.x) + normal.y * (p0.y - centroid.y) +
            normal.z * (p0.z - centroid.z) < 0 ? -1 : 1;
        let q0 = points2D[face[0]], q1 = points2D[face[1]], q2 = points2D[face[2]];
        let area = (q1.x - q0.x) * (q2.y - q0.y) - (q2.x - q0.x) * (q1.y - q0.y);
        return outward * area > 0;
    });
}

/**
 * Лежит ли отрезок (ребро, отрезок сечения) в видимой грани: все указанные
 * вершины принадлежат одной грани, и эта грань видна. Ребро невидимо (рисуется
 * пунктиром), когда невидимы обе смежные с ним грани.
 *
 * @param {number[][]} faces Грани, как для facesVisibility()
 * @param {boolean[]} visibility Результат facesVisibility()
 * @param {number[]} vertexIndices Номера вершин: концы ребра или, для отрезка
 *     между точками на рёбрах, концы обоих рёбер
 * @returns {boolean}
 */
function isOnVisibleFace(faces, visibility, vertexIndices) {
    return faces.some(function (face, k) {
        return visibility[k] && vertexIndices.every(function (index) {
            return face.includes(index);
        });
    });
}

/**
 * Копия матрицы смежности для drawFigure(), в которой невидимые рёбра
 * (не лежащие ни в одной видимой грани) заменены пунктиром.
 *
 * @param {Array[]} connectionMatrix Матрица смежности: matrix[i][j] - ребро между вершинами i + 1 и j
 * @param {number[][]} faces Грани, как для facesVisibility()
 * @param {boolean[]} visibility Результат facesVisibility()
 * @param {number[]} [dash=[7, 5]] Штрихи пунктира, как для setLineDash()
 * @returns {Array[]} Новая матрица; исходная не меняется
 */
function dashHiddenEdges(connectionMatrix, faces, visibility, dash) {
    dash = dash || [7, 5];
    return connectionMatrix.map(function (row, i) {
        return row.map(function (connected, j) {
            return connected && !isOnVisibleFace(faces, visibility, [i + 1, j]) ? dash : connected;
        });
    });
}

/**
 * Находит центр описанной окружности треугольника в 3D-пространстве.
 * @param {{x: number, y: number, z: number}} A
 * @param {{x: number, y: number, z: number}} B
 * @param {{x: number, y: number, z: number}} C
 * @returns {{x: number, y: number, z: number}} Координаты центра
 */
function findCircumcenter3D(A, B, C) {
    // Векторы из вершины C к вершинам A и B
    const v1 = { x: A.x - C.x, y: A.y - C.y, z: A.z - C.z };
    const v2 = { x: B.x - C.x, y: B.y - C.y, z: B.z - C.z };

    // Квадраты длин векторов и их скалярное произведение
    const a2 = v1.x * v1.x + v1.y * v1.y + v1.z * v1.z;
    const b2 = v2.x * v2.x + v2.y * v2.y + v2.z * v2.z;
    const ab = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;

    // Векторное произведение (нормаль к плоскости треугольника)
    const cross = crossProduct3D(v1, v2);
    const c2 = cross.x * cross.x + cross.y * cross.y + cross.z * cross.z; // Квадрат длины нормали

    if (c2 === 0) {
        throw new Error("Точки коллинеарны, треугольник вырожденный");
    }

    // Коэффициенты для линейной комбинации векторов v1 и v2
    const coefA = b2 * (a2 - ab);
    const coefB = a2 * (b2 - ab);

    // Итоговая точка P = C + (coefA * v1 + coefB * v2) / (2 * |v1 x v2|^2)
    return {
        x: C.x + (coefA * v1.x + coefB * v2.x) / (2 * c2),
        y: C.y + (coefA * v1.y + coefB * v2.y) / (2 * c2),
        z: C.z + (coefA * v1.z + coefB * v2.z) / (2 * c2)
    };
}

function findRectangleVertices(width, depth, applicata) {
    valuesAreSmallerOrEqualToZero({ width, depth })
    return [
        { x: -0.5 * width, y:  0.5 * depth, z: applicata },
        { x:  0.5 * width, y:  0.5 * depth, z: applicata },
        { x:  0.5 * width, y: -0.5 * depth, z: applicata },
        { x: -0.5 * width, y: -0.5 * depth, z: applicata },
    ];
}

function findVerticesOfRegularPolygon(radiusOfCircumscribedCircle, numSides, applicata) {

    valuesAreSmallerOrEqualToZero({ radiusOfCircumscribedCircle });

    if (numSides < 3) {
        throw new Error("Invalid input: the figure should have at least 3 sides");
    }

    const vertices = [];
    const centralAngle = (2 * Math.PI) / numSides;

    for (let i = 0; i < numSides; i++) {
        const x = radiusOfCircumscribedCircle * Math.cos(centralAngle * i);
        const y = radiusOfCircumscribedCircle * Math.sin(centralAngle * i);
        vertices.push({ x, y, z: applicata });
    }

    return vertices;
}

function calculateTriangleArea(sideA, sideB, sideC) {
    const halfPerimeter = (sideA + sideB + sideC) / 2;
    return Math.sqrt(halfPerimeter * (halfPerimeter - sideA) * (halfPerimeter - sideB) * (halfPerimeter - sideC));
}

function valuesAreSmallerOrEqualToZero(values) {
    for (let key in values) {
        if (values[key] <= 0)
            throw new Error("Invalid input: the " + key + " is smaller or equal to zero");
    }
}

class Prism {
    constructor({ baseArea, height }) {
        valuesAreSmallerOrEqualToZero({ baseArea, height });

        this._height = height;
        this._baseArea = baseArea;
        this._vertices = [];
        this._connectionMatrix = [];
    }

    get height() {
        return this._height;
    }

    get baseArea() {
        return this._baseArea;
    }

    get volume() {
        return this._baseArea * this._height;
    }

}

class IrregularTriangularPrism extends Prism {
    constructor({ height, sideA, sideB, sideC }) {
        valuesAreSmallerOrEqualToZero({ height, sideA, sideB, sideC });

        if (!isValidTriangle(sideA, sideB, sideC)) {
            throw new Error("Three sides do not form a triangle");
        }

        super({ height, baseArea: calculateTriangleArea(sideA, sideB, sideC) });
        this._sideA = sideA;
        this._sideB = sideB;
        this._sideC = sideC;

    }

    get sideA() {
        return this._sideA;
    }
    
    get sideB() {
        return this._sideB;
    }

    get sideC() {
        return this._sideC;
    }

    get surfaceArea() {
        return 2 * this._baseArea + this.sideSurfaceArea;
    }

    get sideSurfaceArea() {
        return (this._sideA + this._sideB + this._sideC) * this._height;
    }

    get diagonals() {
        return {
            diagonalA: Math.sqrt(this._height ** 2 + this._sideA ** 2),
            diagonalB: Math.sqrt(this._height ** 2 + this._sideB ** 2),
            diagonalC: Math.sqrt(this._height ** 2 + this._sideC ** 2),
        }
    }

    get connectionMatrix() {
        return [
            [1],
            [1, 1],
            [1],
            [0, 1, 0, 1],
            [0, 0, 1, 1, 1]
        ];
    }

    set connectionMatrix(connectionMatrix) {
        this._connectionMatrix = connectionMatrix;
    }

    get verticesOfFigure() {
        if (this._vertices.length === 0) {
        this._vertices = findTriangleVertices(this._sideA, this._sideB, this._sideC, -0.5 * this._height);
        for (let i = 0; i < 3; i++)
            this._vertices.push({ x: this._vertices[i].x, y: this._vertices[i].y, z: 0.5 * this._height })}

        return this._vertices;
    }

    set verticesOfFigure(points) {
        this._vertices = points;
    }
}

class RectangularPrismWithRightAngledTriangleAtBase extends IrregularTriangularPrism {
    constructor({ height, sideA, sideB}) {
        super({ height: height, sideA:sideA, sideB:sideB, sideC: Math.sqrt(Math.pow(sideA,2)+Math.pow(sideB,2))});
    }
}

class RegularPrism extends Prism {
    constructor({ height, baseSide, numberSide }) {
        valuesAreSmallerOrEqualToZero({ height, baseSide, numberSide });

        if (numberSide < 3) {
            throw new Error("Invalid input: numberSide is less than three");
        }

        super({ height, baseArea: (numberSide * baseSide ** 2) / (4 * Math.tan(Math.PI / numberSide)) });
        this._baseSide = baseSide;
        this._numberSide = numberSide;

    }

    get baseSide() {
        return this._baseSide;
    }

    get numberSide() {
        return this._numberSide;
    }

    get radiusOfInscribedCircle() {
        return 0.5 * this._baseSide / Math.tan(Math.PI / this._numberSide);
    }

    get radiusOfCircumscribedCircle() {
        return 0.5 * this._baseSide / Math.sin(Math.PI / this._numberSide);
    }

    get surfaceArea() {
        return 2 * this._baseArea + this.sideSurfaceArea;
    }

    get sideSurfaceArea() {
        return this._baseSide * this._numberSide * this._height;
    }

    get diagonalOfSideFace() {
        return Math.sqrt(this._baseSide ** 2 + this._height ** 2)
    }

    get connectionMatrix() {
        // Ненулевой элемент matrix[i][j] (j <= i) означает ребро между вершинами (i + 1) и j -
        // именно так матрицу читает ctx.drawFigure(). Нумерация вершин (см. verticesOfFigure):
        // 0..n-1 - нижнее основание, n..2n-1 - верхнее, вершина (k + n) стоит точно над вершиной k.
        // Рёбра: диагональ matrix[i][i] - это ребро (i + 1, i), соседние вершины обоих оснований,
        // кроме элемента i = n - 1: пара (n, n - 1) - диагональ боковой грани, а не ребро;
        // боковое ребро (k + n, k) попадает в строку i = k + n - 1, т.е. i === j + n - 1;
        // замыкающие рёбра оснований (n - 1, 0) и (2n - 1, n) доставляются отдельно.
        let connectionMatrix = [];
        for (let i = 0; i < 2 * this._numberSide - 1; i++) {
            connectionMatrix[i] = [];
            for (let j = 0; j <= i; j++) {
                connectionMatrix[i][j] = ((i === j && i !== this._numberSide - 1) || i === j + this._numberSide - 1) ? 1 : 0;
            }
        }

        connectionMatrix[connectionMatrix.length - 1][this._numberSide] = 1;
        connectionMatrix[this._numberSide - 2][0] = 1;

        return connectionMatrix;
    }

    set connectionMatrix(connectionMatrix) {
        this._connectionMatrix = connectionMatrix;
    }

    /**
     * Грани призмы для facesVisibility(): номера вершин по порядку обхода
     * (в любую сторону). Нумерация вершин - см. verticesOfFigure:
     * 0..n-1 - нижнее основание, n..2n-1 - верхнее, вершина (n + i) стоит над i.
     * Порядок граней: нижнее основание, верхнее, затем боковые
     * [i, i + 1, n + i + 1, n + i] (индексы по модулю n).
     * @returns {number[][]}
     * @example
     * let visibility = facesVisibility(prism.verticesOfFigure, points2D, prism.faces);
     * ctx.drawFigure(points2D, dashHiddenEdges(prism.connectionMatrix, prism.faces, visibility));
     */
    get faces() {
        const n = this._numberSide;
        const bottom = [];
        const top = [];
        for (let i = 0; i < n; i++) {
            bottom.push(i);
            top.push(n + i);
        }
        const faces = [bottom, top];
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            faces.push([i, j, n + j, n + i]);
        }
        return faces;
    }

    get verticesOfFigure() {
        if (this._vertices.length === 0) {
            const vertices = findVerticesOfRegularPolygon(
                this.radiusOfCircumscribedCircle,
                this._numberSide,
                -0.5 * this._height
            );

            for (let i = 0; i < this._numberSide; i++) {
                vertices.push({
                    x: vertices[i].x,
                    y: vertices[i].y,
                    z: 0.5 * this._height
                });
            }

            this._vertices = vertices;
        }

        return this._vertices;
    }

    set verticesOfFigure({ baseSide, height }) {
        this._baseSide = baseSide;
        this._height = height;
        this._vertices = findVerticesOfRegularPolygon(this.radiusOfCircumscribedCircle, this._numberSide, -0.5 * height);

        // Порядок вершин должен совпадать с геттером: верхняя вершина (n + i) стоит точно
        // над нижней i. Раньше верхнее основание начиналось с вершины над (n - 1), т.е. было
        // повёрнуто относительно нижнего, и connectionMatrix не согласовывалась с verticesOfFigure.
        for (let i = 0; i < this._numberSide; i++) {
            this._vertices.push({ x: this._vertices[i].x, y: this._vertices[i].y, z: 0.5 * height });
        }
    }
}

class Parallelepiped extends Prism {
    constructor({ depth, height, width }) {
        valuesAreSmallerOrEqualToZero({ depth, height, width });
        super({ height: height, baseArea: depth * width });
        this._depth = depth;
        this._width = width;
        this._vertices = [];
        this._connectionMatrix = [];
    }

    get verticesOfFigure() {
        if (this._vertices.length === 0) {
        this._vertices = findRectangleVertices(this._width, this._depth, -0.5 * this._height)

        this._vertices.push({ x: this._vertices[4 - 1].x, y: this._vertices[4 - 1].y, z: 0.5 * this._height })
        for (let i = 0; i < 4 - 1; i++)
            this._vertices.push({ x: this._vertices[i].x, y: this._vertices[i].y, z: 0.5 * this._height })
        }

        return this._vertices;
    }

    set verticesOfFigure(point) {
        this._vertices.push(point);
    }

    get depth() {
        return this._depth;
    }

    get width() {
        return this._width;
    }

    get surfaceArea() {
        return 2 * (this._depth * this._width + this._width * this._height + this._height * this._depth);
    }

    get mainDiagonal() {
        return Math.sqrt(this._depth ** 2 + this._width ** 2 + this._height ** 2);
    }

    get DWDiagonal() {
        return Math.sqrt(this._depth ** 2 + this._width ** 2);
    }

    get DHDiagonal() {
        return Math.sqrt(this._depth ** 2 + this._height ** 2);
    }

    get HWDiagonal() {
        return Math.sqrt(this._height ** 2 + this._width ** 2);
    }

    get connectionMatrix() {
        return [
            [1],
            [0, 1],
            [1, 0, 1],
            [0, 0, 0, 1],
            [1, 0, 0, 0, 1],
            [0, 1, 0, 0, 0, 1],
            [0, 0, 1, 0, 1, 0, 1],
        ];
    }

    set connectionMatrix(connectionMatrix) {
        this._connectionMatrix = connectionMatrix;
    }

    /**
     * Грани параллелепипеда для facesVisibility(): номера вершин по порядку
     * обхода (в любую сторону). Нумерация вершин - см. verticesOfFigure:
     * 0..3 - нижнее основание A, B, C, D; 4..7 - верхнее, причём вершина 4 (D1)
     * стоит над D (3), а вершина (i + 5) стоит над нижней i (A1 над A и т.д.).
     * Порядок граней: нижнее основание, верхнее, затем четыре боковые.
     * Каждое ребро из connectionMatrix входит ровно в две грани.
     * @returns {number[][]}
     * @example
     * let visibility = facesVisibility(par.verticesOfFigure, points2D, par.faces);
     * ctx.drawFigure(points2D, dashHiddenEdges(par.connectionMatrix, par.faces, visibility, dash));
     */
    get faces() {
        return [
            [0, 1, 2, 3],
            [5, 6, 7, 4],
            [0, 1, 6, 5],
            [1, 2, 7, 6],
            [2, 3, 4, 7],
            [3, 0, 5, 4],
        ];
    }

}

class Cube extends Parallelepiped {
    constructor(baseSide) {
        valuesAreSmallerOrEqualToZero({ baseSide });
        super({ depth: baseSide, width: baseSide, height: baseSide });
        this._baseSide = baseSide;
    }

    get baseSide() {
        return this._baseSide;
    }
}

class Pyramid {
    constructor({ height, baseArea }) {
        valuesAreSmallerOrEqualToZero({ height, baseArea });
        this._height = height;
        this._baseArea = baseArea;
        this._vertices = [];
        this._connectionMatrix = [];
    }

    get height() {
        return this._height;
    }

    get baseArea() {
        return this._baseArea;
    }

    get volume() {
        return (1 / 3) * this._baseArea * this._height;
    }

}

class RegularPyramid extends Pyramid {
    constructor({ height, baseSide, numberSide }) {
        valuesAreSmallerOrEqualToZero({ height, baseSide });

        if (numberSide < 3) {
            throw new Error("Invalid input: numberSide is less than three");
        }

        super({ height, baseArea: (numberSide * baseSide ** 2) / (4 * Math.tan(Math.PI / numberSide)) });
        this._baseSide = baseSide;
        this._numberSide = numberSide;
    }

    get baseSide() {
        return this._baseSide;
    }

    get numberSide() {
        return this._numberSide;
    }

    get verticesOfFigure() {
        if (this._vertices.length === 0) {
            this._vertices = findVerticesOfRegularPolygon(this.radiusOfCircumscribedCircle, this._numberSide, -0.5 * this._height);
            this._vertices.push({ x: 0, y: 0, z: 0.5 * this._height })
        }

        return this._vertices;
    }

    set verticesOfFigure(point) {
        this._vertices.push(point);
    }

    get radiusOfInscribedCircle() {
        return 0.5 * this._baseSide / Math.tan(Math.PI / this._numberSide);
    }

    get radiusOfCircumscribedCircle() {
        return 0.5 * this._baseSide / Math.sin(Math.PI / this._numberSide);
    }

    get surfaceArea() {
        return this._baseArea + this.sideSurfaceArea;
    }

    get sideSurfaceArea() {
        return 0.5 * this._baseSide * this._numberSide * this.apothem;
    }

    get sideEdge() {
        return Math.sqrt(this.radiusOfCircumscribedCircle ** 2 + this._height ** 2)
    }

    get apothem() {
        return Math.sqrt(this.sideEdge ** 2 - (0.5 * this._baseSide) ** 2)
    }

    get connectionMatrix() {
        if (this._connectionMatrix.length === 0) {
        for (let i = 0; i < this._numberSide - 1; i++) {
            this._connectionMatrix.push(new Array(i).fill(0).concat(1));
        }
        this._connectionMatrix[this._numberSide - 2][0] = 1;
        this._connectionMatrix.push(new Array(this._numberSide).fill(1));}

        return this._connectionMatrix;
    }

    set connectionMatrix(connectionMatrix) {
        this._connectionMatrix = connectionMatrix;
    }

}

class RectangularPyramidWithRightAngledTriangleAtBase extends Pyramid {
    constructor({ height, sideA, sideB }) {
        valuesAreSmallerOrEqualToZero({ height, sideA, sideB });
        super({ height, baseArea: 0.5 * sideA * sideB });
        this._sideA = sideA;
        this._sideB = sideB;
        this._sideC = Math.sqrt(sideA ** 2 + sideB ** 2);
        this._sideEdgeA = Math.sqrt(sideA ** 2 + height ** 2);
        this._sideEdgeB = Math.sqrt(sideB ** 2 + height ** 2);
    }

    get sideA() {
        return this._sideA;
    }

    get sideB() {
        return this._sideB;
    }

    get sideC() {
        return this._sideC;
    }

    get sideEdgeA() {
        return this._sideEdgeA;
    }

    get sideEdgeB() {
        return this._sideEdgeB;
    }

    get sideSurfaceArea() {
        return (
            calculateTriangleArea(this._sideA, this._sideEdgeA, this._height) +
            calculateTriangleArea(this._sideB, this._sideEdgeB, this._height) +
            calculateTriangleArea(this._sideC, this._sideEdgeA, this._sideEdgeB)
        );
    }

    get surfaceArea() {
        return this._baseArea + this.sideSurfaceArea;
    }

    get connectionMatrix() {
        return [
            [1],
            [1, 1],
            [1, 1, 1],
        ];
    }

    set connectionMatrix(connectionMatrix) {
        this._connectionMatrix = connectionMatrix;
    }

    get verticesOfFigure() {
        let vertices = findTriangleVertices(this._sideA, this._sideB, this._sideC, -0.5 * this._height);
        vertices.push({ x: vertices[0].x, y: vertices[0].y, z: 0.5 * this._height });

        return vertices;
    }

    set verticesOfFigure({ sideA, sideB, sideC, height }) {
        let vertices = findTriangleVertices(sideA, sideB, sideC, -0.5 * height);
        vertices.push({ x: vertices[0].x, y: vertices[0].y, z: 0.5 * height });

        this._vertices = vertices;
    }

}

class RectangularPyramidWithEquilateralTriangleAtBase extends Pyramid {
    constructor({ height, side }) {
        valuesAreSmallerOrEqualToZero({ height, side });
        super({ height, baseArea: Math.sqrt(3) * side ** 2 / 4 });
        this._side = side;
        this._sideEdge = Math.sqrt(side ** 2 + height ** 2);
    }

    get side() {
        return this._side;
    }

    get sideEdge() {
        return this._sideEdge;
    }

    get sideSurfaceArea() {
        return (
            2 * calculateTriangleArea(this._side, this._sideEdge, this._height) +
            calculateTriangleArea(this._side, this._sideEdge, this._sideEdge)
        );
    }

    get surfaceArea() {
        return this._baseArea + this.sideSurfaceArea;
    }

    set connectionMatrix(connectionMatrix) {
        this._connectionMatrix = connectionMatrix;
    }

    get connectionMatrix() {
        return [
            [1],
            [1, 1],
            [1, 1, 1],
        ];
    }

    get verticesOfFigure() {
        let vertices = findTriangleVertices(this._side, this._side, this._side, -0.5 * this._height);
        vertices.push({ x: vertices[0].x, y: vertices[0].y, z: 0.5 * this._height });

        return vertices;
    }
    
    set verticesOfFigure({ side, height }) {
        let vertices = findTriangleVertices(side, side, side, -0.5 * height);
        vertices.push({ x: vertices[0].x, y: vertices[0].y, z: 0.5 * height });

        this._vertices = vertices;
    }
}

class RectangularPyramidWithRectangleAtBase extends Pyramid {
    constructor({ height, sideA, sideB }) {
        valuesAreSmallerOrEqualToZero({ height, sideA, sideB });
        super({ height, baseArea: sideA * sideB });
        this._sideA = sideA;
        this._sideB = sideB;
        this._sideEdgeA = Math.sqrt(sideA ** 2 + height ** 2);
        this._sideEdgeB = Math.sqrt(sideB ** 2 + height ** 2);
        this._sideEdgeC = Math.sqrt(sideB ** 2 + sideA ** 2 + height ** 2);
    }

    get sideA() {
        return this._sideA;
    }

    get sideB() {
        return this._sideB;
    }

    get sideEdgeA() {
        return this._sideEdgeA;
    }

    get sideEdgeB() {
        return this._sideEdgeB;
    }

    get sideEdgeC() {
        return this._sideEdgeC;
    }

    get sideSurfaceArea() {
        return (
            calculateTriangleArea(this._sideA, this._sideEdgeA, this._height) +
            calculateTriangleArea(this._sideB, this._sideEdgeB, this._height) +
            calculateTriangleArea(this._sideB, this._sideEdgeA, this._sideEdgeC) +
            calculateTriangleArea(this._sideA, this._sideEdgeB, this._sideEdgeC)
        );
    }

    get surfaceArea() {
        return this._baseArea + this.sideSurfaceArea;
    }

    get connectionMatrix() {
        return [
            [1],
            [0, 1],
            [1, 0, 1],
            [1, 1, 1, 1],
        ];
    }

    set connectionMatrix(connectionMatrix) {
        this._connectionMatrix = connectionMatrix;
    }

    get verticesOfFigure() {
        let vertices = findRectangleVertices(this._sideA, this._sideB, -0.5 * this._height);
        vertices.push({ x: vertices[0].x, y: vertices[0].y, z: 0.5 * this._height });
        return vertices;
    }

    set verticesOfFigure({ sideA, sideB, height }) {
        let vertices = findRectangleVertices(sideA, sideB, -0.5 * height);
        vertices.push({ x: vertices[0].x, y: vertices[0].y, z: 0.5 * height });

        this._vertices = vertices;
    }

}

class Sphere {
    constructor(radius) {
        valuesAreSmallerOrEqualToZero({ radius });
        this._radius = radius;
    }

    get radius() {
        return this._radius;
    }

    get diameter() {
        return 2 * this._radius;
    }

    get volume() {
        return (4 / 3) * Math.PI * this._radius ** 3;
    }

    get surfaceArea() {
        return 4 * Math.PI * this._radius ** 2;
    }

    get areaGreatCircle() {
        return Math.PI * this._radius ** 2;
    }
}

class Cone {
    constructor({ radius, height }) {
        valuesAreSmallerOrEqualToZero({ radius, height });
        this._radius = radius;
        this._height = height;

    }

    get radius() {
        return this._radius;
    }

    get height() {
        return this._height;
    }

    get diameter() {
        return 2 * this._radius;
    }

    get volume() {
        return (1 / 3) * Math.PI * this._radius ** 2 * this._height;
    }

    get surfaceArea() {
        return Math.PI * this._radius * (this._radius + this.generatrix);
    }

    get baseArea() {
        return Math.PI * this._radius ** 2;
    }

    get sideSurfaceArea() {
        return Math.PI * this._radius * this.generatrix;
    }

    get generatrix() {
        return Math.sqrt(this._radius ** 2 + this._height ** 2);
    }

}

class Cylinder {
    constructor({ radius, height }) {
        valuesAreSmallerOrEqualToZero({ radius, height });
        this._radius = radius;
        this._height = height;

    }

    get radius() {
        return this._radius;
    }

    get height() {
        return this._height;
    }

    get diameter() {
        return 2 * this._radius;
    }

    get volume() {
        return Math.PI * Math.pow(this._radius, 2) * this._height;
    }

    get baseArea() {
        return Math.PI * this._radius * this._radius
    }

    get surfaceArea() {
        return 2 * this.baseArea + this.sideSurfaceArea;
    }

    get sideSurfaceArea() {
        return 2 * Math.PI * this._radius * this._height;
    }
}
