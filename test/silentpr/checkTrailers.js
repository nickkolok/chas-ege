'use strict';
// Тест: checkTrailers (dev/silentpr.js) — замечания к коммитам silentpr: нет Pull-Request-URL,
// он другого PR или не первый трейлер. Коммиты — во временном репозитории.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { checkTrailers } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	// Временный репозиторий удаляется после последнего теста модуля
	QUnit.module('silentpr: checkTrailers (dev/silentpr.js)', {
		after() {
			fs.rmSync(dir, { recursive: true, force: true });
		},
	});

	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'silentpr-check-'));
	const git = (...args) => spawnSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args],
		{ cwd: dir, encoding: 'utf8' }).stdout.trim();
	git('init', '-q');
	const commit = (message) => {
		fs.appendFileSync(path.join(dir, 'f.txt'), 'x\n');
		git('add', 'f.txt');
		git('commit', '-q', '-m', message);
	};
	commit('голова PR');
	const head = git('rev-parse', 'HEAD');
	const url = 'https://github.com/nickkolok/chas-ege/pull/1280';
	commit('хороший\n\nPull-Request-URL: ' + url + '\nCo-Authored-By: X <x@example.com>');
	commit('без трейлера');
	commit('другой PR\n\nPull-Request-URL: https://github.com/nickkolok/chas-ege/pull/9');
	commit('не первый\n\nCo-Authored-By: X <x@example.com>\nPull-Request-URL: ' + url);

	QUnit.test('Замечания — только к плохим коммитам, по порядку', function (assert) {
		const problems = checkTrailers(dir, head + '..HEAD', 1280).map((p) => p.replace(/^[0-9a-f]+ /, ''));
		assert.deepEqual(problems, [
			'без трейлера: нет Pull-Request-URL',
			'другой PR: Pull-Request-URL другого PR — https://github.com/nickkolok/chas-ege/pull/9',
			'не первый: Pull-Request-URL — не первый трейлер',
		]);
	});

	QUnit.test('Голова PR не проверяется', function (assert) {
		assert.deepEqual(checkTrailers(dir, head + '..' + head, 1280), [], 'пустой диапазон — пустой список');
	});
};
