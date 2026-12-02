(function () {
    retryWhileError(function () {
        NAinfo.requireApiVersion(0, 2);

        let key = '348415';
        let variant = getSelectedPreferenceFromList(key, ['hypotenuse', 'area', 'leg']);

        let triangle = new Triangle({
            lengths: {
                lengthBC: sl(3, 20),
                lengthCA: sl(3, 20),
            },
            angles: {
                angle: Math.PI / 2,
            },
        });

        genAssert(!triangle.isIsosceles(), 'Все стороны треугольника должны быть разными');
        genAssertZ1000(triangle.lengthAB, 'Гипотенуза не целая');

        let dano = [
            ['катеты', [triangle.lengthCA, triangle.lengthBC]],
            ['катет и гипотенуза', [triangle.lengthCA, triangle.lengthAB]]
        ][variant < 2 ? 0 : 1];

        let points = autoScale(triangle.vertices);

        let paint1 = function (ctx) {
            ctx.translateToCenter();

            ctx.scale(1, -1);
            ctx.strokeStyle = om.secondaryBrandColors.iz();

            ctx.lineWidth = 2;
            ctx.drawFigure(points, triangle.connectionMatrix);

            ctx.strokeStyle = om.primaryBrandColors.iz();
            ctx.arcBetweenSegments([points[0], points[2], points[1]]);
        };

        NAtask.setTask({
            text: `В прямоугольном треугольнике ${dano[0]} равны $${dano[1].join('$ и $')}$${' соответственно'.esli(variant === 2)}. Найдите `,
            questions: [
                [{
                    text: `гипотенузу`,
                    answer: triangle.lengthAB,
                }, {
                    text: `площадь`,
                    answer: triangle.area(),
                }, {
                    text: `другой катет`,
                    answer: triangle.lengthBC,
                },][variant]
            ],
            postquestion: ` этого треугольника.`,
            authors: ['Александра Суматохина'],
        });

        NAtask.modifiers.allDecimalsToStandard(true);
        NAtask.modifiers.addCanvasIllustration({
            width: 400,
            height: 400,
            paint: paint1,
        });
    }, 1000);

})();
// 348415 349868 350165 350527 350678 351084 351845 352089 352318 352995 353488 401243 401998 402213 402476 402578 402846 403273 403438 403575 403981 404272
// 348419 348430 348873 349799 350228 350389 350544 350592 351612 351985 352943 353168 400974 401313 401941 402256 402381 402493 402522 403157 403359 403949 404093
// ФИПИ 760E4B 5256FC 1DFD1B 7BFD23 D4ECD4 36ECD2 0E7DA8 7BF396 33759E A0EBE9 265E3E 9B2289 916443 F6B402 5E7907 5F6CB3 0DA313 1E12D2 F594AC 1276A8 160CE6 9C5CE2 201E89 C10B89 760845 BB7A45 6AB9FA F35611 26C62D 38EF21 D544D6 CC5DD4 C3EEC0 A74393 B1D433 328539
