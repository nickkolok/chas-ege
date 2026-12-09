(function () {
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        let height = sl(5, 20);
        let lengthAB = sl(5, 20);

        let trp = new Trapezoid({
            lengths: {
                lengthAB: lengthAB,
                lengthCD: slKrome(lengthAB, 5, 20),
            },
            height: height,
            angles: {
                angle: {
                    angleA: Math.PI / 2,
                },
            },
        });

        // Данный угол — как у ФИПИ (37–82° и 98–143°): не почти прямой (85–95° — на рисунке
        // трапеция как прямоугольник) и не слишком острый или тупой
        let givenAngle = trp.angleCInDegrees.round();
        genAssert(!givenAngle.mzhd(85, 95, true), 'Угол почти прямой');
        genAssert(givenAngle.mzhd(30, 150, true), 'Угол слишком острый или тупой');
        // Углы при боковой стороне в сумме 180°. Ответ — из округлённого данного, а не отдельно
        // округлённый angleB: иначе при дробной части 0,5 у обоих сумма была бы 181°
        let answer = 180 - givenAngle;

        // Вершина A — в начале координат, трапеция — в первой четверти: без center она вписывалась
        // только в четверть поля и выходила вдвое меньше, в углу холста
        let points = autoScale(trp.vertices, undefined, [], {center: true});

        let paint1 = function (ctx) {
            ctx.translateToCenter();

            ctx.scale(1, -1);
            ctx.strokeStyle = om.secondaryBrandColors.iz();

            ctx.lineWidth = 2;
            ctx.drawFigure(points, trp.connectionMatrix);
            // Значок прямого угла при вершине A, как на рисунках ФИПИ
            ctx.arcBetweenSegments([points[1], points[0], points[3]], 15, true);
        };

        NAtask.setTask({
            text: `Один из углов прямоугольной трапеции равен $${givenAngle}^\\circ$. Найдите ${[`больший`, `меньший`][Number(answer < givenAngle)]} угол этой трапеции. Ответ дайте в градусах.`,
            answers: answer,
            authors: ['Александра Суматохина'],
        });

        NAtask.modifiers.allDecimalsToStandard(true);
        NAtask.modifiers.addCanvasIllustration({
            width: 400,
            height: 400,
            paint: paint1,
        });
    }, 2000);
})();
// https://oge.sdamgia.ru/problem?id=356873
// ФИПИ 4F5745 C0017A B68C17 109DA1 0B6487 F22DB9 4C0223 2D6020 7E48AD 6F62C1
