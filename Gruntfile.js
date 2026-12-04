'use strict';

var fs = require('fs');
var ls = require('ls');
var regexp = require('node-regexp');
var mkdirp = require('mkdirp');

var exec = require('child_process').exec;

var libListChasUijs = require('./lib/load.js');
var libListChasLib  = require('./lib/load-chas-lib.js');
var pak             = require('./src/util/pak.js');


module.exports = function(grunt) {
	var cwd = process.cwd();

	var packCppTasks = function(targetDir) {
		var tasks = ls('zdn/*/*/*.cpp');
		for (var i = 0; i < tasks.length; i++) {
			//Используем синхронное чтение/запись. Ибо вдруг дескрипторов не хватит?
			mkdirp.sync(targetDir + tasks[i].path);
			fs.writeFileSync(targetDir + tasks[i].path + '/' + tasks[i].name + '.js',
				'"use strict";\n(function(){chas2.task.setJscppTask(\'' +
				fs.readFileSync(tasks[i].full, 'utf8')
					.replace(/\\/g, '\\\\')
					.replace(/\'/g, '\\\'')
					.replace(/[\n\r]+/g, '\\n') +
				'\');})();\n'
			);
		}
	};

	grunt.initConfig({
		pkg: grunt.file.readJSON('package.json'),
		swigtemplates: {
			options: {
				defaultContext: {
					'version': '<%= pkg.version %>',
					'version_cache': new Date().getTime(),
				},
				templatesDir: 'sh/',
			},
			sh: {
				dest: 'build/sh/',
				src: ['sh/*.html'],
			},
			doc: {
				dest: 'build/doc/',
				src: ['doc/*.html'],
			},
			html: {
				dest: 'build/c2/',
				src: ['c2/*.html', '!c2/templ-*.html'],
			},
			unitTest: {
				dest: 'build/test/',
				src: ['test/old/*.html', '!test/old/templ-*.html'],
			}
		},
		copy: {
			nodeRunner: {
				// Раннер копируется в build/, чтобы сборку с одной ветки можно
				// было использовать для прогона шаблонов с другой ветки:
				//   node build/dev/run-node-template.js --filepath zdn/…
				// (бандл берётся рядом: build/lib/, node_modules — уровнем выше;
				// пути шаблонов считаются от CWD, т.е. от «другой» ветки).
				files: [
					{ src: 'dev/run-node-template.js', dest: 'build/dev/run-node-template.js' },
				],
			},
			pagesJs: {
				files: [
					{ expand: true, src: ['sh/*.js', 'c2/*.js'], dest: 'dist/' },
				]
			},
			taskSets: {
				files: [
					{ expand: true, src: ['zdn/*/*.js', 'zdn/*/*/*.js'], dest: 'dist/' },
				]
			},
			css: {
				files: [
					{ expand: true, src: ['css/**.css'], dest: 'dist/' },
				]
			},
			lib: {
				files: [
					{ expand: true, src: ['lib/**', 'src/**'], dest: 'dist/' },
				]
			},
			externals: {
				files: [
					{ expand: true, src: ['ext/**'], dest: 'dist/' },
					{ expand: true, cwd: 'node_modules/ace-builds/src-min/', src: '**/*.js', dest: 'dist/ext/ace/' },
					// ext/math.js и ext/nerdamer.js — для страниц из корня репозитория (lib/load.js);
					// в dist/ext — отдельно: ext/** выше копируется в dist раньше, и при первой
					// сборке в свежей копии их там не было (math is not defined в dist/sh/otladka.html)
					{ src: 'node_modules/mathjs/lib/browser/math.js', dest: 'ext/math.js' },
					{ src: 'node_modules/nerdamer/all.min.js', dest: 'ext/nerdamer.js' },
					{ src: 'node_modules/mathjs/lib/browser/math.js', dest: 'dist/ext/math.js' },
					{ src: 'node_modules/nerdamer/all.min.js', dest: 'dist/ext/nerdamer.js' },
					{ src: 'node_modules/chas-storage/chasStorage.js', dest: 'dist/ext/chasStorage.js' },
					{ src: 'node_modules/cubic-spline-browserified/cubic-spline-for-browser.js', dest: 'dist/ext/cubic-spline-for-browser.js' },
					{ src: 'node_modules/flatten-shape-geometry/dist/bundle.js', dest: 'dist/ext/flatten-shape-geometry.js' },
					{ src: 'node_modules/html2canvas/dist/html2canvas.min.js', dest: 'dist/ext/html2canvas.js' },
					{ src: 'node_modules/jszip/dist/jszip.min.js', dest: 'dist/ext/jszip.min.js' },
					{ src: 'node_modules/seedrandom/seedrandom.min.js', dest: 'dist/ext/seedrandom.min.js' },
				]
			},
			otherHtml: {
				files: [
					{ expand: true, src: ['index.html'], dest: 'dist/' },
				]
			},
			unitTest: {
				files: [
					{ expand: true, cwd: 'test/old/', src: ['*.js'], dest: 'build/test/old/' },
				]
			},
		},
		concat: {
			options: {
				reload: true,
				separator: '\n;;;\n',
				// 'use strict' действует только в начале скрипта: директивы из
				// середины склеенного бандла не работают. Первым в chas-lib.js
				// идёт seedrandom без 'use strict', поэтому ставим директиву
				// баннером перед всеми файлами бандла.
				banner: "'use strict';\n"
			},
			chasLib: {
				src: libListChasLib.libList,
				dest: 'build/lib/chas-lib.js'
			},
			chasUijs: {
				src: libListChasUijs.libList,
				dest: 'build/lib/chas-uijs.js'
			},
			init: {
				src: ['lib/init.js', 'build/lib/chas-uijs.js'],
				dest: 'build/lib/init.cat.js'
			},
		},
		uglify: {
			options: {
				screwIE8: true,
				// uglify-js 3.19 по умолчанию считает код ES-модулем (неявно строгим):
				// выбрасывает 'use strict' из начала файла и упрощает код в расчёте
				// на строгий режим. Наши файлы — обычные скрипты, без этой опции
				// dist/lib/init.min.js выходил нестрогим
				compress: {module: false},
			},
			pagesJS: {
				files: [{
					expand: true,
					cwd: 'sh',
					src: '*.js',
					dest: 'dist/sh',
				}],
			},
			tasksPacks: {
				files: [{
					expand: true,
					cwd: 'build/zdn/',
					src: '*/upak.js',
					dest: 'dist/zdn',
				}]
			},
			head: {
				files: {
					'build/lib/head.min.js': ['lib/head.js'],
				}
			},
			chasLib: {
				files: {
					'dist/lib/chas-lib.min.js': ['build/lib/chas-lib.js'],
				}
			},
			chasUijs: {
				files: {
					'dist/lib/chas-uijs.min.js': ['build/lib/chas-uijs.js'],
				}
			},
			init: {
				files: {
					'dist/lib/init.min.js': ['build/lib/init.cat.js'],
				}
			},
		},
		cssmin: {
			options: {
				shorthandCompacting: false,
				roundingPrecision: -1,
			},
			target: {
				files: [
					{
						'dist/css/chas-ui.min.css': [
							 'css/browser.css',
							 'css/main.css',
							 'css/menu.css',
							 'ext/anyslider/css/anythingslider.css',
							 'ext/anyslider/css/theme-minimalist-square.css',
							 'ext/fonts/stylesheet.css',
							 'ext/keyboard/keyboard.css',
							 'ext/jqplot/jquery.jqplot.css',
						],
						'dist/css/chas-ui-bs.min.css': [
							 'css/browser.css',
							 'css/menu.css',
							 'ext/anyslider/css/anythingslider.css',
							 'ext/anyslider/css/theme-minimalist-square.css',
							 'ext/fonts/stylesheet.css',
							 'ext/keyboard/keyboard.css',
							 'ext/jqplot/jquery.jqplot.css',
							 'ext/bootstrap/css/bootstrap.min.css',
						],
					},
					{
						expand: true,
						cwd: 'css',
						src: ['*.css'],
						dest: 'dist/css',
						ext: '.min.css',
					}
				]
			},
		},
		htmlmin: {
			options: {
				removeComments: true,
				collapseWhitespace: true,
				conservativeCollapse: true,
				minifyJS: true,
				minifyCSS: true,
			},
			sh: {
				expand: true,
				cwd: 'build/',
				src: ['sh/*.html'],
				dest: 'dist/',
				ext: '.html'
			},
			doc: {
				expand: true,
				cwd: 'build/',
				src: ['doc/*.html'],
				dest: 'dist/',
				ext: '.html'
			},
			html: {
				expand: true,
				cwd: 'build/',
				src: ['c2/*.html'],
				dest: 'dist/',
				ext: '.html'
			}
		},

		checkPages: {
			dev: {
				options: {
					pageUrls: ls([
							'dist/c2/*.html',
							'dist/sh/*.html',
							'dist/doc/*.html'
						]).map(function(p) {
							return 'file://' + cwd + '/' + p.full;
						}),
					checkLinks: true,
					queryHashes: true,
					// noRedirects: true,
					noEmptyFragments: true,
					maxResponseTime: 200,
					summary: true
				}
			}
		},

		watch: {
			options: {
				reload: true
			},
			html: {
				files: [
					'doc/*.html',
					'c2/*.html',
					'lib/head.js',
					'sh/*.html',
				],
				tasks: ['process-html']
			},
			pagesJs: {
				files: [
					'doc/*.js',
					'c2/*.js',
					'sh/*.js',
				],
				tasks: ['process-pages-js']
			},
			lib: {
				files: [
					'lib/*', '!lib/head*',
					'src/**',
				],
				tasks: ['process-lib']
			},
			libNoUglify: {
				files: [
					'lib/*', '!lib/head*',
					'src/**',
				],
				tasks: ['process-lib-nouglify']
			},
			taskSets: {
				files: [
					'zdn/**',
				],
				tasks: ['process-task-sets']
			},
			css: {
				files: [
					'css/*',
				],
				tasks: ['process-css']
			},
			unitTest: {
				files: [
					'test/old/*'
				],
				tasks: ['process-unit-test']
			}
		},

		eslint: {
			strictLinting: {
				options: {
					configFile: 'eslint.json'
				},
				src: [
					'src/*/*.js',
					'c2/*.js',
					'test/old/*.js',
					'Gruntfile.js',

					// Всё равно никто исправлять их не будет
					// ,'sh/*.js',
					// 'lib/*.js',
					// 'zdn/*/*/*.js'
				],
			},
			tasksLinting: {
				options: {
					configFile: 'eslint-tasks.json',
					quiet: true,
				},
				src: [
					'zdn/*/*/*.js',
					'lib/autointegr.js',

					// Всё равно никто исправлять их не будет
					// ,'sh/*.js',
					// 'lib/*.js',
					// 'zdn/*/*/*.js'
				],
			},
		},

		qunit: {
			options: {
				// grunt-contrib-qunit запускает Chrome через puppeteer, а Chrome не стартует
				// под root без --no-sandbox («Running as root without --no-sandbox is not
				// supported», crbug.com/638180) — типично для контейнеров и docker-CI.
				// Флаг опциональный: без переменной окружения аргументы не добавляются
				// и поведение ровно прежнее. Запуск: PUPPETEER_NO_SANDBOX=1 grunt qunit
				puppeteer: {
					args: process.env.PUPPETEER_NO_SANDBOX ? ['--no-sandbox', '--disable-setuid-sandbox'] : [],
				},
				get console() {
					var suppress = false;
					process.argv.forEach(function(arg) {
						if (arg == '--suppress-console') {
							suppress = true;
						}
					});
					return !suppress;
				},
			},
			all: ['build/test/old/*.html']
		},

		clean: {
			build: ['build/'],
			dist: ['dist/']
		},

		concurrent: {
			'build-except-ext': [
				'concurrent:process-lib',
				'process-html',
				'process-pages-js',
				'concurrent:process-task-sets',
				'process-css',
				'gitstatus',
			],
			// chas-uijs.js склеивается из готового build/lib/chas-lib.js, а init.cat.js — из chas-uijs.js,
			// поэтому эти три шага должны идти строго последовательно.
			'process-lib': ['newer:copy:lib', ['make-chas-lib', 'make-chas-uijs', 'make-init']],
			'process-task-sets': [['newer:copy:taskSets', 'packTasks', 'uglify:tasksPacks']],
		},
	});

	require('time-grunt')(grunt);
	require('load-grunt-tasks')(grunt);

	//С make начинаются задания, результат которых - готовый *.min.{js,css}

	grunt.registerTask('packTasks', 'Упаковываем задания в соответствующие upak.js', function() {
		packCppTasks('dist/');
		// exec('cd dist && ../dev/upak.sh');
		pak.packZdnSync('dist/zdn', 'build/zdn');
	});
	grunt.registerTask('make-init', ['concat:init', 'uglify:init']);
	grunt.registerTask('make-head', ['uglify:head']);
	grunt.registerTask('make-chas-lib', ['concat:chasLib', 'uglify:chasLib']);
	grunt.registerTask('make-chas-uijs', ['concat:chasUijs', /*'uglify:chasUijs',*/ 'copy:nodeRunner']);

	grunt.registerTask('process-html', ['make-head', 'swigtemplates', 'htmlmin', 'newer:copy:otherHtml']);
	grunt.registerTask('process-pages-js', ['newer:copy:pagesJs']);
	grunt.registerTask('process-task-sets', ['concurrent:process-task-sets']);
	grunt.registerTask('process-lib', ['concurrent:process-lib']);
	grunt.registerTask('process-lib-nouglify', ['newer:copy:lib', 'concat:chasLib', 'concat:chasUijs', 'concat:init']);
	grunt.registerTask('process-css', ['cssmin', 'newer:copy:css']);
	grunt.registerTask('process-ext', ['newer:copy:externals']);
	grunt.registerTask('process-unit-test', ['swigtemplates:unitTest', 'copy:unitTest']);

	grunt.registerTask('check-urls', ['checkPages:dev']);

	grunt.registerTask('build-except-ext', ['concurrent:build-except-ext']);
	
	// --- gitstatus.txt ---
	var childProcess = require('child_process');
	var path = require('path');

	function toText(value) {
		if (value === null || typeof value === 'undefined') {
			return '';
		}
		return value.toString().trim();
	}

	function makeGitEnv() {
		var env = {};
		Object.keys(process.env).forEach(function(key) {
			env[key] = process.env[key];
		});
		env.LC_ALL = 'C';
		env.LANG = 'C';
		env.GIT_TERMINAL_PROMPT = '0';
		return env;
	}

	var gitEnv = makeGitEnv();

	function gitErrorDetails(err) {
		if (!err) return '';
		var parts = [];
		var stderr = toText(err.stderr);
		var stdout = toText(err.stdout);
		if (stderr) parts.push(stderr);
		if (stdout) parts.push(stdout);
		if (parts.length === 0 && err.message) parts.push(toText(err.message));
		if (err.code) parts.push('code: ' + err.code);
		return parts.filter(Boolean).join('\n');
	}

	function runGit(args) {
		if (typeof childProcess.execFileSync !== 'function') {
			throw new Error('child_process.execFileSync is not available');
		}
		try {
			return toText(childProcess.execFileSync('git', args, {
				encoding: 'utf8',
				env: gitEnv,
				stdio: ['ignore', 'pipe', 'pipe']
			}));
		} catch (err) {
			var details = gitErrorDetails(err);
			throw new Error(details || 'git command failed');
		}
	}

	function makeGitFallback(err) {
		var message = 'Git недоступен: git не установлен, репозиторий не найден или команда git завершилась с ошибкой.';
		var details = err && err.message ? err.message.trim() : '';
		if (!details) return message + '\n';
		return message + '\nПодробности:\n' + details + '\n';
	}

	function makeGitStatusContent() {
		var hash;
		try {
			hash = runGit(['rev-parse', 'HEAD']);
		} catch (err) {
			return makeGitFallback(err);
		}
		var status;
		try {
			status = runGit([
				'-c', 'core.quotepath=false',
				'-c', 'color.status=false',
				'status',
				'--untracked-files=no'
			]);
		} catch (err) {
			var details = err && err.message ? err.message.trim() : '';
			return hash + '\n\n' +
				'git status недоступен: не удалось получить состояние репозитория.\n' +
				(details ? 'Подробности:\n' + details + '\n' : '');
		}
		return hash + '\n\n' + status + '\n';
	}

	grunt.registerTask(
		'gitstatus',
		'Создаёт dist/gitstatus.txt с хэшем коммита и git status без untracked-файлов',
		function() {
			var outFile = path.join('dist', 'gitstatus.txt');
			var outDir = path.dirname(outFile);
			if (!grunt.file.isDir(outDir)) {
				grunt.file.mkdir(outDir);
			}
			grunt.file.write(outFile, makeGitStatusContent());
			grunt.log.ok('Записан ' + outFile);
		}
	);
	// --- /gitstatus.txt ---


	grunt.registerTask(
		'build-if-hash-differs',
		'Сверяет хэш текущего коммита с тем, что в dist/gitstatus.txt. Если совпадает - радуется, если нет - запускает default.',
		function() {
			var gitstatusFile = path.join('dist', 'gitstatus.txt');
			var currentHash = '';
			try {
				currentHash = runGit(['rev-parse', 'HEAD']);
			} catch (err) {
				grunt.log.error('Не удалось получить текущий хэш коммита: ' + err.message);
				grunt.log.writeln('Запускаю полную сборку...');
				grunt.task.run('default');
				return;
			}

			var savedHash = '';
			if (grunt.file.exists(gitstatusFile)) {
				var content = grunt.file.read(gitstatusFile);
				// Хэш обычно в первой строке
				savedHash = content.split('\n')[0].trim();
			}

			if (savedHash && savedHash === currentHash) {
				grunt.log.ok('Радость! Хэш текущего коммита (' + currentHash + ') совпадает с сохранённым в ' + gitstatusFile + '. Сборка не требуется.');
			} else {
				grunt.log.writeln('Хэш текущего коммита (' + currentHash + ') не совпадает с сохранённым (' + (savedHash || 'отсутствует') + ') или файл не найден.');
				grunt.log.writeln('Запускаю полную сборку...');
				grunt.task.run('default');
			}
		}
	);

	grunt.registerTask('default', ['build-except-ext', 'process-ext', 'process-unit-test']);
};
