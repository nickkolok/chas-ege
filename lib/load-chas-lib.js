(function() {
	var nodeJs = typeof(module) !== 'undefined';
	var choosePath = function(nodeModulePath, extPath) {
		if (nodeJs) {
			return nodeModulePath;
		} else {
			return extPath;
		}
	};
	var libList=[
		choosePath('node_modules/seedrandom/seedrandom.min.js', 'ext/seedrandom.min.js'),
		// Числительные словами в любом падеже — для cardinalNumber() в lib/func.js.
		// 1.0.1, а не 2.x: вторая версия — только ES-модуль, в склеенный бандл её не положить
		choosePath('node_modules/numeralize-ru/index.js', 'ext/numeralize-ru.js'),

		'ext/fraction.js',
		'lib/func.js',
		'lib/func_spec_inf.js',
		'lib/func_spec_matrix.js',
		'lib/func_ui.js',
		'lib/func_assert.js',
		'lib/math_functions.js',

		"src/chaslib/Object_generic.js", // Тут деваться некуда, вне очереди
		"src/chaslib/Object_special.js",

		'lib/array_general.js',
		'lib/array.js',
		'lib/array_mt.js',
		'lib/array_mp.js',
		'lib/array_mn.js',
		'lib/array_pe.js',
		'lib/string.js',
		'lib/number.js',
		'lib/number_math.js',
		'lib/canvas.js',
		'lib/regexp.js',
		'lib/function.js',
		'lib/lx.js',
		'lib/lxnar.js',
		'lib/lxsoch.js',
		'lib/lxskl.js',
		'lib/lxchisl.js',
		'lib/lxglagol.js',
		'lib/lxkratk.js',
		'lib/sklon.js',
		'lib/complex.js',
		'lib/arithm_progression.js',
		'lib/geom_progression.js',
		'lib/project3DTo2D.js',
		'lib/rectilinearSolid.js',
		'lib/diagram.js',


		// ChasLib
		"src/chaslib/core.js",
		"src/chaslib/Array.js",
		"src/chaslib/Number.js",
		"src/chaslib/String.js",
		"src/chaslib/String_generic.js",
		"src/chaslib/String_tex.js",
		"src/chaslib/String_html.js",
		"src/chaslib/math.js",
		"src/chaslib/sets.js",
		"src/chaslib/compat.js",


		//Planimetry
		//'',
		choosePath('node_modules/flatten-shape-geometry/dist/bundle.js', 'ext/flatten-shape-geometry.js'),

		//Planimetry additions
		'lib/circle.js',
		'lib/triangle.js',
		'lib/figure.js',

		// Этот - всегда последним. И не забыть в либу!
		'lib/namealias.js',
	];

	if(typeof(module)==="undefined"){ //Не node.js
		for(var i=0; i<libList.length; i++){
				addscript(chas.mode.root + libList[i]);
		}
	}else{ //node.js
		module.exports.libList=libList;
	}
})();
