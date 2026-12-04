// Проверка реализуемости набора степеней графом (теорема Гавела - Хакими).
// Вынесено из шаблона zdn/matege2024b/21/226107.js (PR #3923):
// доменная функция, не привязанная к конкретной задаче.

/**
 * Проверяет, существует ли простой неориентированный граф с заданным набором
 * степеней вершин (теорема Гавела - Хакими).
 *
 * @param {number[]} degrees - массив целых неотрицательных степеней вершин.
 * @returns {boolean} true, если набор степеней реализуем простым графом.
 */
function isGraphicalSequence(degrees) {
    let sequence = degrees.slice().sort((x, y) => y - x);
    while (sequence.length && sequence[0] > 0) {
        let degree = sequence.shift();
        if (degree > sequence.length) {
            return false;
        }
        for (let i = 0; i < degree; i++) {
            sequence[i]--;
            if (sequence[i] < 0) {
                return false;
            }
        }
        sequence.sort((x, y) => y - x);
    }
    return true;
}

try {
    global.isGraphicalSequence = module.exports.isGraphicalSequence = isGraphicalSequence;
} catch (e) {
}
