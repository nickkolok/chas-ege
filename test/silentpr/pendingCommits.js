'use strict';
// Тест: pendingCommits (dev/silentpr.js) — непринятые коммиты silentpr: перенесённый в PR через
// cherry-pick (другой хеш, тот же патч) — принят; коммиты базы и слияние с ней — не в счёт.
// Настоящие коммиты во временном репозитории.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { pendingCommits } = require('../../dev/silentpr.js');

module.exports = function (QUnit) {
	QUnit.module('silentpr: pendingCommits (dev/silentpr.js)', function (hooks) {
		let dir;
		const git = (...args) => spawnSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args],
			{ cwd: dir, encoding: 'utf8' }).stdout.trim();
		const commit = (file, content, message) => {
			fs.writeFileSync(path.join(dir, file), content);
			git('add', file);
			git('commit', '-q', '-m', message);
			return git('rev-parse', '--short', 'HEAD');
		};

		hooks.before(function () {
			dir = fs.mkdtempSync(path.join(os.tmpdir(), 'silentpr-pending-'));
			git('init', '-q', '-b', 'devel');
			commit('base.txt', 'base\n', 'база');
			git('checkout', '-q', '-b', 'pr');
			commit('pr.txt', 'pr\n', 'голова PR');
			git('checkout', '-q', '-b', 'sp');
			commit('a.txt', 'a\n', 'правка A');
			commit('b.txt', 'b\n', 'правка B');
			// devel ушёл вперёд и слит в silentpr: ни его коммит, ни слияние — не правки silentpr
			git('checkout', '-q', 'devel');
			commit('devel.txt', 'd\n', 'новое в devel');
			git('checkout', '-q', 'sp');
			git('merge', '-q', '--no-edit', 'devel');
			// Автор перенёс правку A к себе через cherry-pick: хеш другой, патч тот же
			git('checkout', '-q', 'pr');
			git('cherry-pick', 'sp~1^1');
		});
		hooks.after(function () {
			fs.rmSync(dir, { recursive: true, force: true });
		});

		QUnit.test('Не принята только правка B', function (assert) {
			const pending = pendingCommits(dir, 'pr', 'sp', ['devel']);
			assert.deepEqual(pending.map((l) => l.replace(/^\S+ /, '')), ['правка B']);
			assert.ok(/^[0-9a-f]{7,} правка B$/.test(pending[0]), 'строка — «хеш заголовок»: ' + pending[0]);
		});

		QUnit.test('Без базы в --not коммит devel считается непринятым — поэтому базы передаются', function (assert) {
			// Порядок не проверяется: коммиты сделаны в одну секунду, а они в разных ветках
			assert.deepEqual(pendingCommits(dir, 'pr', 'sp', []).map((l) => l.replace(/^\S+ /, '')).sort(), ['новое в devel', 'правка B']);
		});

		QUnit.test('silentpr принят целиком — пусто', function (assert) {
			assert.deepEqual(pendingCommits(dir, 'sp', 'sp', ['devel']), []);
		});
	});
};
