'use strict';
// Тест: cherryPickHookScript (dev/silentpr.js) — при cherry-pick git не вызывает commit-msg,
// поэтому трейлер ставит prepare-commit-msg: Pull-Request-URL другого PR заменяется этим, первым.
// Хуки (оба, как в рабочей копии) запускаются на настоящих коммитах во временном репозитории.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { hookScript, cherryPickHookScript } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	QUnit.module('silentpr: cherryPickHookScript (dev/silentpr.js)', function (hooks) {
		const url = 'https://github.com/nickkolok/chas-ege/pull/1280';
		const other = 'https://github.com/nickkolok/chas-ege/pull/9';
		let dir;
		const git = (...args) => spawnSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args],
			{ cwd: dir, encoding: 'utf8' });
		const lastMessage = () => git('log', '-1', '--format=%B').stdout.trimEnd();
		// Коммит в ветке other (без хуков) — его потом переносят cherry-pick
		const commitOnOther = (file, content, message) => {
			git('checkout', '-q', 'other');
			fs.writeFileSync(path.join(dir, file), content);
			git('add', file);
			git('-c', 'core.hooksPath=/dev/null', 'commit', '-q', '-m', message);
			const sha = git('rev-parse', 'HEAD').stdout.trim();
			git('checkout', '-q', 'main');
			return sha;
		};

		hooks.before(function () {
			dir = fs.mkdtempSync(path.join(os.tmpdir(), 'silentpr-cherry-'));
			git('init', '-q', '-b', 'main');
			fs.writeFileSync(path.join(dir, 'f.txt'), 'x\n');
			git('add', 'f.txt');
			git('commit', '-q', '-m', 'голова PR');
			git('branch', 'other');
			const hooksDir = path.join(dir, '.git', 'test-hooks');
			fs.mkdirSync(hooksDir);
			fs.writeFileSync(path.join(hooksDir, 'commit-msg'), hookScript(1280), { mode: 0o755 });
			fs.writeFileSync(path.join(hooksDir, 'prepare-commit-msg'), cherryPickHookScript(1280), { mode: 0o755 });
			git('config', 'core.hooksPath', hooksDir);
		});
		hooks.after(function () {
			fs.rmSync(dir, { recursive: true, force: true });
		});

		QUnit.test('Коммит из другого silentpr — трейлер другого PR заменён этим, Co-Authored-By на месте', function (assert) {
			const sha = commitOnOther('a.txt', 'a\n', 'Общая правка\n\nPull-Request-URL: ' + other + '\nCo-Authored-By: X <x@example.com>');
			const r = git('cherry-pick', sha);
			assert.strictEqual(r.status, 0, r.stderr.trim());
			assert.strictEqual(lastMessage(), 'Общая правка\n\nPull-Request-URL: ' + url + '\nCo-Authored-By: X <x@example.com>');
			assert.ok(r.stderr.includes('заменён'), 'о замене сказано: ' + r.stderr.trim());
		});

		QUnit.test('Строка «Pull-Request-URL:» в теле сообщения остаётся, убираются только трейлеры', function (assert) {
			const body = 'Общая правка\n\nВ #9 трейлер был такой:\nPull-Request-URL: ' + other + '\nи его хук ставит сам.';
			const sha = commitOnOther('c.txt', 'c\n', body + '\n\nPull-Request-URL: ' + other + '\nCo-Authored-By: X <x@example.com>');
			const r = git('cherry-pick', sha);
			assert.strictEqual(r.status, 0, r.stderr.trim());
			assert.strictEqual(lastMessage(), body + '\n\nPull-Request-URL: ' + url + '\nCo-Authored-By: X <x@example.com>');
		});

		QUnit.test('Два трейлера Pull-Request-URL других PR — оба убраны, этого PR — один, первым', function (assert) {
			const third = 'https://github.com/nickkolok/chas-ege/pull/10';
			const sha = commitOnOther('d.txt', 'd\n', 'Правка двух PR\n\nPull-Request-URL: ' + other +
				'\nCo-Authored-By: X <x@example.com>\nPull-Request-URL: ' + third);
			assert.strictEqual(git('cherry-pick', sha).status, 0);
			assert.strictEqual(lastMessage(), 'Правка двух PR\n\nPull-Request-URL: ' + url + '\nCo-Authored-By: X <x@example.com>');
		});

		QUnit.test('Однострочное сообщение «Pull-Request-URL: …» — это заголовок, не трейлер: остаётся', function (assert) {
			const sha = commitOnOther('e.txt', 'e\n', 'Pull-Request-URL: ' + other);
			assert.strictEqual(git('cherry-pick', sha).status, 0);
			assert.strictEqual(lastMessage(), 'Pull-Request-URL: ' + other + '\n\nPull-Request-URL: ' + url);
		});

		QUnit.test('Коммит без трейлера — трейлер этого PR добавлен', function (assert) {
			const sha = commitOnOther('b.txt', 'b\n', 'Правка без трейлера');
			assert.strictEqual(git('cherry-pick', sha).status, 0);
			assert.strictEqual(lastMessage(), 'Правка без трейлера\n\nPull-Request-URL: ' + url);
		});

		QUnit.test('Cherry-pick с конфликтом, доведённый git commit, — тоже трейлер этого PR', function (assert) {
			fs.writeFileSync(path.join(dir, 'f.txt'), 'main\n');
			git('commit', '-q', '-am', 'своя правка f.txt');
			const sha = commitOnOther('f.txt', 'other\n', 'Правка f.txt\n\nPull-Request-URL: ' + other);
			assert.notStrictEqual(git('cherry-pick', sha).status, 0, 'конфликт');
			fs.writeFileSync(path.join(dir, 'f.txt'), 'resolved\n');
			git('add', 'f.txt');
			const r = git('commit', '--no-edit');
			assert.strictEqual(r.status, 0, r.stderr.trim());
			assert.strictEqual(git('log', '-1', '--format=%(trailers:key=Pull-Request-URL,valueonly)').stdout.trim(), url);
		});

		QUnit.test('Обычный коммит с трейлером другого PR по-прежнему отклоняет commit-msg', function (assert) {
			const before = git('rev-parse', 'HEAD').stdout;
			fs.appendFileSync(path.join(dir, 'f.txt'), 'y\n');
			git('add', 'f.txt');
			const r = git('commit', '-q', '-m', 'Заголовок\n\nPull-Request-URL: ' + other);
			assert.notStrictEqual(r.status, 0);
			assert.strictEqual(git('rev-parse', 'HEAD').stdout, before, 'коммита нет');
		});
	});
};
