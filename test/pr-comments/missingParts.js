'use strict';
// Тест: missingParts (dev/pr-comments.js) — какие разделы файла зеркала не скачались
// (incomplete: true, раздел — null; так было с fullJSON/3823.json 07.12.2026: "reviews": null).

const { missingParts } = require('../../dev/pr-comments.js');

module.exports = function (QUnit) {
	QUnit.module('pr-comments: missingParts (dev/pr-comments.js)');

	QUnit.test('incomplete: true — разделы с null', function (assert) {
		assert.deepEqual(missingParts({ comments: [], reviews: null, cross_references: [], incomplete: true }), ['reviews']);
		assert.deepEqual(missingParts({ comments: null, reviews: null, cross_references: null, incomplete: true }),
			['comments', 'reviews', 'cross_references']);
	});

	QUnit.test('incomplete: true, а null нет — всё равно неполный', function (assert) {
		assert.deepEqual(missingParts({ comments: [], reviews: [], incomplete: true }), ['что именно — не отмечено']);
	});

	QUnit.test('полный файл и старый без reviews и incomplete — пусто', function (assert) {
		assert.deepEqual(missingParts({ comments: [], reviews: [], cross_references: [], incomplete: false }), []);
		assert.deepEqual(missingParts({ comments: [] }), []);
	});
};
