'use strict';
// Тест: родственники и учащиеся в словаре lx (lib/lx.js).
// Слова добавлены для шаблонов про семью (zdn/matege2024p/10/99568.js, PR #1304):
// до этого sklonlxkand клонировал суффиксный шаблон и давал «отеца», «дочи» и неверную одушевлённость.
// Раннер уже загрузил бандл (build/lib/chas-lib.js): sklonlxkand, chislitlx — глобальные.

module.exports = function registerLxRodnyaTests(QUnit) {
    QUnit.module('lx: родственники и учащиеся (lib/lx.js)');

    QUnit.test('родительный единственного — как в шаблоне про семью', function (assert) {
        assert.equal(sklonlxkand('отец').re, 'отца', 'отец → отца (беглая гласная, не «отеца»)');
        assert.equal(sklonlxkand('дедушка').re, 'дедушки', 'дедушка → дедушки');
        assert.equal(sklonlxkand('мать').re, 'матери', 'мать → матери');
        assert.equal(sklonlxkand('бабушка').re, 'бабушки', 'бабушка → бабушки');
        assert.equal(sklonlxkand('внук').re, 'внука', 'внук → внука');
        assert.equal(sklonlxkand('внучка').re, 'внучки', 'внучка → внучки');
        assert.equal(sklonlxkand('дочь').re, 'дочери', 'дочь → дочери (не «дочи»)');
        assert.equal(sklonlxkand('племянница').re, 'племянницы', 'племянница → племянницы');
        assert.equal(sklonlxkand('сын').re, 'сына', 'сын → сына');
        assert.equal(sklonlxkand('племянник').re, 'племянника', 'племянник → племянника');
        assert.equal(sklonlxkand('студент').re, 'студента', 'студент → студента');
        assert.equal(sklonlxkand('студентка').re, 'студентки', 'студентка → студентки');
        assert.equal(sklonlxkand('аспирант').re, 'аспиранта', 'аспирант → аспиранта');
        assert.equal(sklonlxkand('аспирантка').re, 'аспирантки', 'аспирантка → аспирантки');
    });

    QUnit.test('одушевлённость и род', function (assert) {
        const words = ['отец','дедушка','бабушка','внук','внучка','дочь','племянница','племянник','сын','аспирант'];
        words.forEach(function (w) {
            assert.equal(sklonlxkand(w).odu, 1, w + ': одушевлённое');
        });
        assert.equal(sklonlxkand('отец').rod, 0, 'отец: мужской');
        assert.equal(sklonlxkand('дедушка').rod, 0, 'дедушка: мужской');
        assert.equal(sklonlxkand('бабушка').rod, 1, 'бабушка: женский');
        assert.equal(sklonlxkand('дочь').rod, 1, 'дочь: женский');
        assert.equal(sklonlxkand('внучка').rod, 1, 'внучка: женский');
    });

    QUnit.test('особые формы множественного числа', function (assert) {
        assert.equal(sklonlxkand('сын').im, 'сыновья', 'сын → сыновья');
        assert.equal(sklonlxkand('сын').rm, 'сыновей', 'сын → сыновей');
        assert.equal(sklonlxkand('дочь').im, 'дочери', 'дочь → дочери');
        assert.equal(sklonlxkand('дочь').rm, 'дочерей', 'дочь → дочерей');
        assert.equal(sklonlxkand('отец').rm, 'отцов', 'отец → отцов');
        assert.equal(sklonlxkand('дедушка').rm, 'дедушек', 'дедушка → дедушек');
        assert.equal(sklonlxkand('внучка').rm, 'внучек', 'внучка → внучек');
    });

    QUnit.test('винительный единственного одушевлённых = родительный', function (assert) {
        assert.equal(sklonlxkand('отец').ve, 'отца', 'вижу отца');
        assert.equal(sklonlxkand('внук').ve, 'внука', 'вижу внука');
        assert.equal(sklonlxkand('сын').ve, 'сына', 'вижу сына');
        assert.equal(sklonlxkand('аспирант').ve, 'аспиранта', 'вижу аспиранта');
        assert.equal(sklonlxkand('дочь').ve, 'дочь', 'вижу дочь (неодуш. форма не применяется)');
    });
};
