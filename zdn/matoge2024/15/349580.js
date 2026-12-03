(function () {
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        let key = "349580";
        let variant = getSelectedPreferenceFromList(key, ['AB', 'BC', 'CA']);

        let triangle = new Triangle({
            lengths: {
                lengthAB: sl(5, 10),
                lengthBC: sl(5, 10),
                lengthCA: sl(5, 10),
            },
            supplementary: {
                calculateMidlines: true,
            }
        });
        genAssert(!triangle.isIsosceles(), 'Все стороны треугольника должны быть разными');
        genAssert(triangle.maxAngleInDegrees() < 80, 'Треугольник недостаточно остроугольный');

        let midlinePoints = [triangle.midlinePointsAB, triangle.midlinePointsBC, triangle.midlinePointsCA][variant];
        midlinePoints.forEach(point => triangle.addVertexToConnectionMatrix(point, 'E'));
        triangle.connectVerticesInConnectionMatrix([3, 4]);

        let letters = om.latbukv.slice(0, 5);
        let sidesMiddle = letters.slice(0, 3);
        sidesMiddle = sidesMiddle.generatePairs();
        sidesMiddle = sidesMiddle.map(side => side.shuffleJoin());
        [sidesMiddle[1], sidesMiddle[2]] = [sidesMiddle[2], sidesMiddle[1]];
        sidesMiddle.splice(variant, 1);

        if (variant == 1) {
            sidesMiddle = sidesMiddle.reverse();
        }

        let points = autoScale(triangle.vertices);

        const nextIndex = (variant + 1) % 3;
        const lastIndex = (variant + 2) % 3;

        let paint1 = function (ctx) {
            ctx.translateToCenter();

            ctx.scale(1, -1);
            ctx.strokeStyle = om.secondaryBrandColors.iz();

            ctx.lineWidth = 2;
            ctx.drawFigure(points, triangle.connectionMatrix);

            ctx.strokeStyle = om.primaryBrandColors.iz();

            ctx.strokeInMiddleOfSegment(points[nextIndex].x, points[nextIndex].y, points[3].x, points[3].y, 7);
            ctx.strokeInMiddleOfSegment(points[lastIndex].x, points[lastIndex].y, points[3].x, points[3].y, 7);

            ctx.strokeInMiddleOfSegment(points[variant].x, points[variant].y, points[4].x, points[4].y, 7, 2);
            ctx.strokeInMiddleOfSegment(points[lastIndex].x, points[lastIndex].y, points[4].x, points[4].y, 7, 2);


            ctx.scale(1, -1);
            ctx.font = '20px liberation_sans';
            points.forEach((elem, i) => ctx.fillText(letters[i], elem.x, -elem.y + ((i > 2) ? 25 : -5)));
        };

        NAtask.setTask({
            text: `Точки $D$ и $E$ являются серединами сторон $${sidesMiddle.join('$ и $')}$ треугольника $ABC$, ${[
                    `сторона $AB$ равна $${triangle.lengthAB}$`,
                    `сторона $BC$ равна $${triangle.lengthBC}$`,
                    `сторона $AC$ равна $${triangle.lengthCA}$`
                ].shuffleJoin(', ')}. Найдите $DE$.`,
            answers: Object.values(triangle.midlineLengths)[variant],
            authors: ['Александра Суматохина'],
        });
        NAtask.modifiers.variativeABC(letters);

        NAtask.modifiers.allDecimalsToStandard(true);
        NAtask.modifiers.addCanvasIllustration({
            width: 400,
            height: 400,
            paint: paint1,
        });
    }, 1000);

})();
// 349580 349690 350207 350232 350374 350403 350470 350987 351290 352432 353388 353449 401800 401877 402245 402259 402370 402392 402435 402964 403641 404216 404250
// ФИПИ 116AB8 97C0BA 6B712D BD7DDF 8B61EB D24F86 1D9426 20402C 87FC25 E29AAA C4C88B 354F50
