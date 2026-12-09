'use strict';
// Тест: resolveCommit (dev/review-lib.js) — коммит по имени из репозитория, а если его там нет —
// из другого клона (--fetch-from в dev/consumers-diff.js), например рабочей копии ../sp-N
// от dev/silentpr.js: коммиты, сделанные в ней, основной репозиторий не видит.
// Настоящие репозитории во временном каталоге; бандл не нужен.

const fs = require('fs');
const os = require('os');
const path = require('path');
const L = require('../../dev/review-lib.js');

module.exports = function (QUnit) {
	let dir;
	const g = (args, cwd) => L.git(['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false'].concat(args), cwd);

	QUnit.module('review-lib: resolveCommit (dev/review-lib.js)', {
		before() {
			dir = fs.mkdtempSync(path.join(os.tmpdir(), 'resolve-commit-'));
			const root = path.join(dir, 'root');
			fs.mkdirSync(root);
			g(['init', '-q', '-b', 'devel'], root);
			fs.writeFileSync(path.join(root, 'a.txt'), 'a\n');
			g(['add', 'a.txt'], root);
			g(['commit', '-q', '-m', 'a'], root);
			g(['clone', '-q', root, path.join(dir, 'sp-1')], dir);
			const sp = path.join(dir, 'sp-1');
			g(['checkout', '-q', '-b', 'sp-1'], sp);
			fs.writeFileSync(path.join(sp, 'a.txt'), 'b\n');
			g(['commit', '-q', '-am', 'b'], sp);
		},
		after() {
			fs.rmSync(dir, { recursive: true, force: true });
		},
	});

	const root = () => path.join(dir, 'root');
	const sp = () => path.join(dir, 'sp-1');
	const refs = (cwd) => L.git(['for-each-ref', '--format=%(refname)'], cwd);

	QUnit.test('есть в репозитории — полный хеш, клон не нужен', function (assert) {
		const head = L.git(['rev-parse', 'HEAD'], root());
		assert.equal(L.resolveCommit(root(), 'devel'), head, 'ветка');
		assert.equal(L.resolveCommit(root(), head.slice(0, 9)), head, 'короткий хеш');
		assert.equal(L.resolveCommit(root(), 'devel', '/нет/такого/каталога'), head, 'fetchFrom не трогается');
	});

	QUnit.test('только в клоне: без fetchFrom — null, с ним — забран в репозиторий', function (assert) {
		const b = L.git(['rev-parse', 'HEAD'], sp());
		assert.strictEqual(L.resolveCommit(root(), b), null, 'без fetchFrom коммита нет');
		const before = refs(root());
		assert.equal(L.resolveCommit(root(), b.slice(0, 9), sp()), b, 'короткий хеш из клона');
		assert.ok(L.gitOk(['cat-file', '-e', b + '^{commit}'], root()), 'объект теперь в репозитории');
		assert.equal(refs(root()), before, 'новых веток и тегов нет');
		assert.equal(L.git(['show', b + ':a.txt'], root()), 'b', 'дерево коммита читается');
	});

	QUnit.test('ветка клона по имени и выражение вроде sp-1~1', function (assert) {
		assert.equal(L.resolveCommit(root(), 'sp-1', sp()), L.git(['rev-parse', 'sp-1'], sp()), 'ветка есть только в клоне');
		assert.equal(L.resolveCommit(root(), 'sp-1~1', sp()), L.git(['rev-parse', 'devel'], root()), 'родитель — общий коммит');
	});

	QUnit.test('HEAD и HEAD~1 с fetchFrom — рабочей копии, а не репозитория', function (assert) {
		const b = L.git(['rev-parse', 'HEAD'], sp());
		assert.notEqual(L.git(['rev-parse', 'HEAD'], root()), b, 'HEAD в репозитории — другой коммит');
		assert.equal(L.resolveCommit(root(), 'HEAD', sp()), b, 'HEAD');
		assert.equal(L.resolveCommit(root(), '@', sp()), b, '@');
		assert.equal(L.resolveCommit(root(), 'HEAD~1', sp()), L.git(['rev-parse', 'HEAD~1'], sp()), 'HEAD~1');
		assert.equal(L.resolveCommit(root(), 'HEAD'), L.git(['rev-parse', 'HEAD'], root()), 'без fetchFrom — HEAD репозитория');
	});

	QUnit.test('ветка слежения с разными коммитами — из репозитория: туда её скачивают из сети', function (assert) {
		const a = L.git(['rev-parse', 'devel'], root());
		const b = L.git(['rev-parse', 'HEAD'], sp());
		L.git(['update-ref', 'refs/remotes/upstream/pr/1', a], root());
		L.git(['update-ref', 'refs/remotes/upstream/pr/1', b], sp());
		assert.equal(L.resolveCommit(root(), 'upstream/pr/1', sp()), a, 'upstream/pr/1');
		assert.equal(L.resolveCommit(root(), 'upstream/pr/1~0', sp()), a, 'и выражение от неё');
	});

	QUnit.test('своя ветка — здесь и в клоне разные коммиты: ошибка с обоими хешами, а не молчаливый выбор', function (assert) {
		const a = L.git(['rev-parse', 'devel'], root());
		const b = L.git(['rev-parse', 'HEAD'], sp());
		L.git(['branch', 'both', a], root());
		L.git(['branch', 'both', b], sp());
		assert.throws(() => L.resolveCommit(root(), 'both', sp()),
			(e) => e.message.includes(a.slice(0, 9)) && e.message.includes(b.slice(0, 9)), 'в сообщении оба хеша');
		assert.equal(L.resolveCommit(root(), 'both'), a, 'без fetchFrom — как раньше, из репозитория');
		L.git(['branch', '-f', 'both', b], root());
		assert.equal(L.resolveCommit(root(), 'both', sp()), b, 'один и тот же коммит — не ошибка');
	});

	QUnit.test('нет ни там, ни там — null', function (assert) {
		assert.strictEqual(L.resolveCommit(root(), 'нет-такой-ветки', sp()), null);
		assert.strictEqual(L.resolveCommit(root(), 'deadbeef', sp()), null);
	});
};
