'use strict';
// Тест: createCopy и isCopyOf (dev/silentpr.js) — рабочая копия silentpr — отдельный клон:
// ветка от головы PR, remote своего форка, хук commit-msg только в клоне;
// .git/config и .git/hooks исходного репозитория не меняются.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { createCopy, isCopyOf } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	QUnit.module('silentpr: createCopy (dev/silentpr.js)', function (hooks) {
		const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'silentpr-copy-'));
		const root = path.join(tmp, 'repo');
		const dir = path.join(tmp, 'sp-7');
		const git = (cwd, ...args) => spawnSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args],
			{ cwd, encoding: 'utf8' });
		let head, configBefore, hooksBefore, hooksDir;

		hooks.before(function () {
			fs.mkdirSync(root);
			git(root, 'init', '-q');
			git(root, 'config', 'user.email', 'local@example.com');
			fs.writeFileSync(path.join(root, 'f.txt'), 'x\n');
			git(root, 'add', 'f.txt');
			git(root, 'commit', '-q', '-m', 'голова PR');
			git(root, 'update-ref', 'refs/remotes/upstream/pr/7', 'HEAD');
			head = git(root, 'rev-parse', 'HEAD').stdout.trim();
			configBefore = fs.readFileSync(path.join(root, '.git', 'config'), 'utf8');
			hooksBefore = fs.readdirSync(path.join(root, '.git', 'hooks')).sort();
			hooksDir = createCopy(root, dir, {
				local: 'sp-7', n: 7, start: 'refs/remotes/upstream/pr/7', refs: ['refs/remotes/upstream/pr/7'],
				remotes: [{ name: 'me', url: 'https://github.com/someone/chas-ege' }],
			});
		});
		hooks.after(function () {
			fs.rmSync(tmp, { recursive: true, force: true });
		});

		QUnit.test('Исходный репозиторий не тронут: .git/config и .git/hooks прежние', function (assert) {
			assert.strictEqual(fs.readFileSync(path.join(root, '.git', 'config'), 'utf8'), configBefore);
			assert.deepEqual(fs.readdirSync(path.join(root, '.git', 'hooks')).sort(), hooksBefore);
			assert.strictEqual(git(root, 'rev-parse', '--verify', '--quiet', 'sp-7').status, 1, 'ветки sp-7 в исходном нет');
		});

		QUnit.test('Копия: ветка sp-7 с головы PR, без отслеживания; remote me вместо origin; хук в её .git/hooks', function (assert) {
			assert.strictEqual(git(dir, 'rev-parse', 'sp-7').stdout.trim(), head);
			assert.strictEqual(git(dir, 'symbolic-ref', '--short', 'HEAD').stdout.trim(), 'sp-7');
			assert.strictEqual(git(dir, 'config', '--get', 'branch.sp-7.remote').status, 1, 'ветка не отслеживает upstream/pr/7');
			assert.strictEqual(git(dir, 'remote').stdout.trim(), 'me');
			assert.strictEqual(hooksDir, path.join(dir, '.git', 'hooks'));
			assert.ok(fs.existsSync(path.join(hooksDir, 'commit-msg')));
			assert.strictEqual(git(dir, 'config', '--local', '--get', 'user.email').stdout.trim(), 'local@example.com', 'user.email исходного перенесён');
		});

		QUnit.test('Коммит в копии получает трейлер этого PR', function (assert) {
			fs.appendFileSync(path.join(dir, 'f.txt'), 'y\n');
			git(dir, 'add', 'f.txt');
			assert.strictEqual(git(dir, 'commit', '-q', '-m', 'правка').status, 0);
			assert.strictEqual(git(dir, 'log', '-1', '--format=%(trailers:key=Pull-Request-URL,valueonly)').stdout.trim(),
				'https://github.com/nickkolok/chas-ege/pull/7');
		});

		QUnit.test('Свой форк — remote origin, копия начинается со своего silentpr под refs/remotes/origin/', function (assert) {
			const ref = 'refs/remotes/origin/silentpr/someone/feature';
			git(root, 'update-ref', ref, head);
			const dirOrigin = path.join(tmp, 'sp-7-origin');
			createCopy(root, dirOrigin, {
				local: 'sp-7', n: 7, start: ref, refs: ['refs/remotes/upstream/pr/7', ref],
				remotes: [{ name: 'origin', url: 'https://github.com/someone/chas-ege' }],
			});
			assert.strictEqual(git(dirOrigin, 'rev-parse', 'sp-7').stdout.trim(), head, 'ветка — со своего silentpr');
			assert.strictEqual(git(dirOrigin, 'rev-parse', ref).stdout.trim(), head, 'ссылка silentpr в копии осталась');
			assert.strictEqual(git(dirOrigin, 'remote').stdout.trim(), 'origin');
			git(root, 'update-ref', '-d', ref);
		});

		QUnit.test('isCopyOf: копия этого PR — да; другого PR, исходный репозиторий, нет каталога — нет', function (assert) {
			assert.strictEqual(isCopyOf(dir, 7), true);
			assert.strictEqual(isCopyOf(dir, 8), false);
			assert.strictEqual(isCopyOf(root, 7), false);
			assert.strictEqual(isCopyOf(path.join(tmp, 'нет'), 7), false);
		});
	});
};
