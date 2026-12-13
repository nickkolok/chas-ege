'use strict';
// Тест: staleBase (dev/silentpr.js) — построен ли silentpr на нынешней голове PR; если нет —
// сколько коммитов головы в нём нет и сливается ли он с ней.
// Настоящие коммиты во временном репозитории.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { staleBase } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	QUnit.module('silentpr: staleBase (dev/silentpr.js)', function (hooks) {
		let dir;
		const git = (...args) => spawnSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args],
			{ cwd: dir, encoding: 'utf8' }).stdout.trim();
		const commit = (file, content, message) => {
			fs.writeFileSync(path.join(dir, file), content);
			git('add', file);
			git('commit', '-q', '-m', message);
		};

		hooks.before(function () {
			dir = fs.mkdtempSync(path.join(os.tmpdir(), 'silentpr-stale-'));
			git('init', '-q', '-b', 'pr');
			commit('f.txt', 'один\nдва\n', 'голова PR');
			git('checkout', '-q', '-b', 'sp');
			commit('f.txt', 'один\nДВА\n', 'silentpr: вторая строка');
			git('checkout', '-q', 'pr');
			git('branch', 'pr-old');
			// PR ушёл вперёд: другой файл — слияние чистое; та же строка — конфликт
			git('checkout', '-q', '-b', 'pr-clean');
			commit('g.txt', 'g\n', 'PR: новый файл');
			commit('h.txt', 'h\n', 'PR: ещё файл');
			git('checkout', '-q', 'pr');
			commit('f.txt', 'один\nдва (автор)\n', 'PR: та же строка');
		});
		hooks.after(function () {
			fs.rmSync(dir, { recursive: true, force: true });
		});

		QUnit.test('Голова PR в silentpr есть — null', function (assert) {
			assert.strictEqual(staleBase(dir, 'pr-old', 'sp'), null);
		});

		QUnit.test('PR ушёл вперёд на 2 коммита, слияние чистое', function (assert) {
			assert.deepEqual(staleBase(dir, 'pr-clean', 'sp'), { behind: 2, conflict: [] });
		});

		QUnit.test('PR ушёл вперёд и правит ту же строку — конфликт в f.txt', function (assert) {
			assert.deepEqual(staleBase(dir, 'pr', 'sp'), { behind: 1, conflict: ['f.txt'] });
		});
	});
};
