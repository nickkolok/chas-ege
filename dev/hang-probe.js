#!/usr/bin/env node
'use strict';

/**
 * Где зависает шаблон: запускает раннер шаблона и, если тот не закончил за --timeout секунд,
 * останавливает его и печатает, где он стоит, — стек вызовов и значения локальных
 * переменных верхних кадров (например, genWrongWordForMask с rmask = "***??*").
 *
 * Как пользоваться (из корня репозитория, сборка — в build/, как у run-node-template.js):
 *   node dev/hang-probe.js --timeout 20 -- --filepath zdn/inf/A4/1.js --iterations 100 --seed 1 --json --quiet
 *   node dev/hang-probe.js --runner ../wt-3825/build/dev/run-node-template.js -- --filepath zdn/inf/A4/1.js …
 * Всё после «--» уходит раннеру как есть; его stdout и stderr идут как обычно.
 *
 * Код возврата: как у раннера, если он уложился в --timeout; 3 — завис (отчёт о месте — в stderr);
 * 2 — ошибка самого hang-probe.
 *
 * Как устроено: раннер запускается с --inspect=127.0.0.1:0 (порт выбирает система, адрес
 * раннер печатает в stderr). По истечении --timeout hang-probe подключается к нему
 * по WebSocket (встроен в Node 22) и шлёт Debugger.pause: внешний инспектор прерывает
 * и бесконечный цикл, как кнопка паузы в DevTools. Затем читает кадры стека и переменные
 * (Runtime.getProperties) и завершает раннер. Внешних пакетов не нужно.
 * (Сессия inspector из worker того же процесса не годится: её сообщения главный поток
 * обрабатывает только в цикле событий, а зависший цикл его не отпускает.)
 *
 * Ключи:
 *   --timeout S     через сколько секунд считать, что завис (по умолчанию 30)
 *   --frames N      сколько кадров стека печатать (по умолчанию 15)
 *   --locals N      у скольких верхних кадров печатать локальные переменные (по умолчанию 3)
 *   --runner FILE   раннер (по умолчанию build/dev/run-node-template.js)
 */

const path = require('path');
const { spawn } = require('child_process');

const USAGE = 'Использование: node dev/hang-probe.js [--timeout S] [--frames N] [--locals N] [--runner FILE] -- <ключи run-node-template.js>';

function parseArgs(argv) {
	const dash = argv.indexOf('--');
	const own = dash < 0 ? argv : argv.slice(0, dash);
	const o = { timeout: 30, frames: 15, locals: 3, runner: 'build/dev/run-node-template.js', pass: dash < 0 ? [] : argv.slice(dash + 1) };
	for (let i = 0; i < own.length; i++) {
		const k = own[i];
		const val = () => {
			if (i + 1 >= own.length) throw new Error('Нет значения у ' + k);
			return own[++i];
		};
		if (k === '--timeout') o.timeout = Number(val());
		else if (k === '--frames') o.frames = Number(val());
		else if (k === '--locals') o.locals = Number(val());
		else if (k === '--runner') o.runner = val();
		else throw new Error('Неизвестный ключ ' + k + '. Ключи раннера — после «--».\n' + USAGE);
	}
	if (!(o.timeout > 0)) throw new Error('--timeout — положительное число секунд');
	if (!o.pass.length) throw new Error(USAGE);
	return o;
}

/** Значение переменной — коротко: строка в кавычках, число, тип объекта */
function show(v) {
	if (!v) return '?';
	if (v.type === 'string') return JSON.stringify(v.value.length > 80 ? v.value.slice(0, 80) + '…' : v.value);
	if (v.type === 'undefined') return 'undefined';
	if ('value' in v) return String(v.value);
	if (v.type === 'function') return 'function';
	return v.description ? v.description.split('\n')[0].slice(0, 80) : v.type;
}

/** Подключиться к инспектору, поставить на паузу, вернуть строки отчёта */
function probe(url, o) {
	return new Promise((resolve, reject) => {
		const ws = new WebSocket(url);
		let id = 0;
		const waiting = new Map();
		// Адрес скрипта — из Debugger.scriptParsed (у кадра стека его может не быть)
		const scripts = new Map();
		const send = (method, params) => new Promise((ok, fail) => {
			const n = ++id;
			waiting.set(n, { ok, fail });
			ws.send(JSON.stringify({ id: n, method, params: params || {} }));
		});
		const timer = setTimeout(() => reject(new Error('инспектор не ответил за 30 с')), 30000);
		ws.onerror = (e) => reject(new Error('WebSocket: ' + (e.message || e.type)));
		ws.onmessage = async (ev) => {
			const m = JSON.parse(ev.data);
			if (m.id && waiting.has(m.id)) {
				const w = waiting.get(m.id);
				waiting.delete(m.id);
				if (m.error) w.fail(new Error(m.error.message));
				else w.ok(m.result);
				return;
			}
			if (m.method === 'Debugger.scriptParsed') {
				scripts.set(m.params.scriptId, m.params.url);
				return;
			}
			if (m.method !== 'Debugger.paused') return;
			const frames = m.params.callFrames;
			const out = ['', '⏱  hang-probe: раннер не закончил за ' + o.timeout + ' с — где он стоит (сверху — самый глубокий вызов):'];
			for (let i = 0; i < Math.min(frames.length, o.frames); i++) {
				const f = frames[i];
				const url = f.url || scripts.get(f.location.scriptId) || '';
				const file = url ? (url.startsWith('node:') ? url : path.relative(process.cwd(), url.replace(/^file:\/\//, ''))) : '(eval)';
				out.push('  #' + i + ' ' + (f.functionName || '(анонимная)') + '  ' + file + ':' +
					(f.location.lineNumber + 1) + ':' + (f.location.columnNumber + 1));
				if (i >= o.locals) continue;
				const scope = f.scopeChain.find((s) => s.type === 'local');
				if (!scope) continue;
				try {
					const r = await send('Runtime.getProperties', { objectId: scope.object.objectId, ownProperties: true });
					const vars = r.result.filter((p) => p.value).map((p) => p.name + ' = ' + show(p.value));
					if (vars.length) out.push('      ' + vars.join(', '));
				} catch (e) { /* переменные недоступны — только место */ }
			}
			if (frames.length > o.frames) out.push('  … и ещё ' + (frames.length - o.frames) + ' кадров (--frames)');
			clearTimeout(timer);
			ws.close();
			resolve(out);
		};
		ws.onopen = () => send('Debugger.enable').then(() => send('Debugger.pause')).catch(reject);
	});
}

function main() {
	const o = parseArgs(process.argv.slice(2));
	const child = spawn(process.execPath, ['--inspect=127.0.0.1:0', o.runner].concat(o.pass), { stdio: ['inherit', 'inherit', 'pipe'] });
	let url = null;
	let buf = '';
	let hung = false;
	// stderr раннера — дальше как есть, кроме строк самого инспектора
	child.stderr.on('data', (chunk) => {
		buf += chunk.toString();
		let nl;
		while ((nl = buf.indexOf('\n')) >= 0) {
			const line = buf.slice(0, nl + 1);
			buf = buf.slice(nl + 1);
			const m = /^Debugger listening on (ws:\/\/\S+)/.exec(line);
			if (m) url = m[1];
			else if (!/^For help, see: https:\/\/nodejs\.org\//.test(line) && !/^Debugger (attached|ending)\b|^Waiting for the debugger to disconnect/.test(line)) {
				process.stderr.write(line);
			}
		}
	});
	const timer = setTimeout(async () => {
		hung = true;
		try {
			if (!url) throw new Error('раннер не напечатал адрес инспектора');
			const out = await probe(url, o);
			process.stderr.write(out.join('\n') + '\n');
		} catch (e) {
			process.stderr.write('\nhang-probe: раннер не закончил за ' + o.timeout + ' с, но остановить его для отчёта не удалось: ' + e.message + '\n');
		}
		child.kill('SIGKILL');
	}, o.timeout * 1000);
	child.on('exit', (code, signal) => {
		clearTimeout(timer);
		if (buf) process.stderr.write(buf);
		process.exitCode = hung ? 3 : (code === null ? 3 : code);
	});
}

try {
	main();
} catch (e) {
	console.error(e.message);
	process.exitCode = 2;
}
