'use strict';
// Тест: hookScript (dev/silentpr.js) — хук commit-msg ставит Pull-Request-URL первым трейлером
// и отклоняет трейлер другого PR. Хук запускается на настоящих коммитах во временном репозитории.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { hookScript } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	// Временный репозиторий удаляется после последнего теста модуля
	QUnit.module('silentpr: hookScript (dev/silentpr.js)', {
		after() {
			fs.rmSync(dir, { recursive: true, force: true });
		},
	});

	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'silentpr-hook-'));
	const git = (...args) => spawnSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args],
		{ cwd: dir, encoding: 'utf8' });
	git('init', '-q');
	const hooks = path.join(dir, '.git', 'test-hooks');
	fs.mkdirSync(hooks);
	fs.writeFileSync(path.join(hooks, 'commit-msg'), hookScript(1280), { mode: 0o755 });
	git('config', 'core.hooksPath', hooks);
	const commit = (message) => {
		fs.appendFileSync(path.join(dir, 'f.txt'), 'x\n');
		git('add', 'f.txt');
		return git('commit', '-q', '-m', message);
	};
	const lastMessage = () => git('log', '-1', '--format=%B').stdout.trimEnd();

	QUnit.test('Трейлера нет — хук ставит его первым, перед Co-Authored-By', function (assert) {
		const r = commit('Заголовок\n\nТекст.\n\nCo-Authored-By: X <x@example.com>');
		assert.strictEqual(r.status, 0, r.stderr);
		assert.strictEqual(lastMessage(), 'Заголовок\n\nТекст.\n\n' +
			'Pull-Request-URL: https://github.com/nickkolok/chas-ege/pull/1280\nCo-Authored-By: X <x@example.com>');
	});

	QUnit.test('Без трейлеров вовсе — блок трейлеров из одной строки', function (assert) {
		assert.strictEqual(commit('Только заголовок').status, 0);
		assert.strictEqual(lastMessage(), 'Только заголовок\n\nPull-Request-URL: https://github.com/nickkolok/chas-ege/pull/1280');
	});

	QUnit.test('Трейлер этого PR уже есть — сообщение не меняется', function (assert) {
		const message = 'Заголовок\n\nPull-Request-URL: https://github.com/nickkolok/chas-ege/pull/1280';
		assert.strictEqual(commit(message).status, 0);
		assert.strictEqual(lastMessage(), message);
	});

	QUnit.test('Трейлер другого PR — коммит отклонён', function (assert) {
		const before = git('rev-parse', 'HEAD').stdout;
		const r = commit('Заголовок\n\nPull-Request-URL: https://github.com/nickkolok/chas-ege/pull/9999');
		assert.notStrictEqual(r.status, 0, 'код не 0');
		assert.ok(/другого PR/.test(r.stderr), r.stderr.trim());
		assert.strictEqual(git('rev-parse', 'HEAD').stdout, before, 'коммита нет');
	});
};
