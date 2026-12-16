(function () {
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        let key = '356448';
        let preference = ['angleB', 'angleC']; // какой угол требуется найти
        let rand = getSelectedPreferenceFromList(key, preference);

        let letters = om.latbukv.slice(0, 4);

        let circle = new Circle(new Point(0, 0), 170);

        // Равнобедренная трапеция строится по дугам (в градусах):
        // боковые стороны AB и CD стягивают равные дуги arcLeg, основание BC — дугу arcBC,
        // тогда AD || BC, а вписанный угол A равен половине дуги BCD = arcBC + arcLeg.
        // Каждая дуга не меньше minArc, чтобы вершины не сливались;
        // угол A не берётся из окрестности 90°, где трапеция вырождается в прямоугольник
        // (при 90° ровно, т. е. arcBCD = 180°, основания равны).
        let minArc = 25;
        let angleA = slKrome((x) => (x - 90).abs() < 5, 30, 150);
        let arcBCD = 2 * angleA;
        let arcLeg = sl(minArc, Math.min(arcBCD - minArc, 360 - arcBCD - minArc));
        let arcBC = arcBCD - arcLeg;
        let arcDA = 360 - arcBCD - arcLeg;

        let points = circle.inscribedPolygonByArcs(
            [arcLeg, arcBC, arcLeg, arcDA],
            sl(0, 359),
            {angleInDegrees: true}
        );

        let connectionMatrix = [
            [1],
            [0, 1],
            [1, 0, 1],
        ];

        let paint = function (ctx) {

            ctx.translateToCenter();

            ctx.scale(1, -1);
            ctx.strokeStyle = om.secondaryBrandColors.iz();

            ctx.lineWidth = 2;
            ctx.drawFigure(points, connectionMatrix);
            circle.drawOnto(ctx);

            ctx.scale(1, -1);
            ctx.font = "20px liberation_sans";
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            // Подпись — снаружи окружности, на продолжении радиуса
            const labelDistance = 25;
            points.forEach((elem, i) => {
                const labelPos = labelPositionAwayFrom(elem, circle.pc, labelDistance);
                ctx.fillText(letters[i], labelPos.x, -labelPos.y);
            });
        };

        NAtask.setTask({
            text: `Угол $A$ трапеции $ABCD$ с основаниями $AD$ и $BC$, вписанной в окружность, равен $${angleA}^\\circ$. Найдите угол $${['B', 'C'][rand]}$ этой трапеции. Ответ дайте в градусах.`,
            answers: 180 - angleA,
            authors: ['Александра Суматохина'],
            preference: [preference],
        });
        NAtask.modifiers.variativeABC(letters);
        NAtask.modifiers.allDecimalsToStandard(true);
        NAtask.modifiers.addCanvasIllustration({
            width: 400,
            height: 400,
            paint,
        });
    }, 1000);

})();
// https://math-oge.sdamgia.ru/problem?id=356448
// ФИПИ D5834D 54330A 3CB110 89A311 9CDD2B 953423 BA0CAE 5F0DA8 0C87C3 0B2EF1 34CB26 ED02DC C2A29C 5435EA 0AEB63 C0C769 6E696F A54182 443158 5D89E6
