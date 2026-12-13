#!/usr/bin/env node

/**
 * Headless debug script for chas-ege templates
 * 
 * Opens dist/sh/otladka.html in Chrome,
 * generates tasks from a template multiple times, and exports LaTeX code.
 * 
 * Prerequisites:
 * 1. Build the project: `grunt`
 * 2. Install puppeteer: `npm install puppeteer@^23.0.0` (compatible with Node.js 22.7.0)
 * 
 * Usage:
 *   node headless-debug.mjs --filepath <path-to-template> [--iterations <count>] [--headless] [--fast]
 *                           [--screenshots <dir>]
 *
 *   --fast  do not wait for MathJax and for the page to settle: many generations quickly;
 *           the LaTeX is exported all the same (it is made from the source of the task)
 *   --screenshots <dir>
 *           save a PNG of #question (text and picture) after each generation to <dir>:
 *           <template>-01.png, … or <template>-c<combination>-01.png with preference.
 *           This is the way to see graphs of NAtask.modifiers.addJqplot: run-node-template
 *           and the LaTeX export leave an empty <div id="jqplotTarget…"> instead of them.
 *           Before each shot the script waits for MathJax, for the images and for the axes
 *           of every jqplot graph, with --fast as well.
 *
 * Example:
 *   node sh/headless-debug.mjs --filepath zdn/matege2024p/10/15.js --browser `which chromium` --temp-profile --iterations 5 --headless

 */

import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import os from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let projectRoot = process.cwd();
while (!fs.existsSync(path.join(projectRoot, 'package.json'))) {
    const parent = path.dirname(projectRoot);
    if (parent === projectRoot) {
        // Fallback to script location if package.json not found
        projectRoot = path.resolve(__dirname, '..');
        break;
    }
    projectRoot = parent;
}

// Parse command line arguments
const args = process.argv.slice(2);
let filepath = '';
let iterations = 1;
let headless = false; // Default to visible mode
let browserPath = '';
let tempProfile = false;
let fast = false;
let screenshotsDir = '';

for (let i = 0; i < args.length; i++) {
    if (args[i] === '--filepath' && args[i + 1]) {
        filepath = args[i + 1];
        i++;
    } else if (args[i] === '--iterations' && args[i + 1]) {
        iterations = parseInt(args[i + 1], 10);
        i++;
    } else if (args[i] === '--headless') {
        headless = true;
    } else if (args[i] === '--browser' && args[i + 1]) {
        browserPath = args[i + 1];
        i++;
    } else if (args[i] === '--temp-profile') {
        tempProfile = true;
    } else if (args[i] === '--fast') {
        fast = true;
    } else if (args[i] === '--screenshots' && args[i + 1]) {
        screenshotsDir = path.resolve(process.cwd(), args[i + 1]);
        i++;
    }
}



if (!filepath) {
    console.error('Usage: node headless-debug.mjs --filepath <path> [--iterations <count>] [--headless] [--fast] [--screenshots <dir>]');
    process.exit(1);
}

if (screenshotsDir) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
}
const screenshotPrefix = path.basename(filepath).replace(/\.[^.]*$/, '');

/**
 * Wait until #question is drawn completely: MathJax has typeset it, its images are loaded,
 * every jqplot graph has axes. A timeout is reported, and the shot is taken as it is.
 */
async function waitForRendering(page) {
    await page.evaluate(() => Promise.race([
        new Promise(resolve => {
            if (window.MathJax && MathJax.Hub && MathJax.Hub.Queue) {
                MathJax.Hub.Queue(resolve);
            } else {
                resolve();
            }
        }),
        new Promise(resolve => setTimeout(resolve, 10000)),
    ]));
    try {
        await page.waitForFunction(
            () => {
                const question = document.getElementById('question');
                if (!question) {
                    return false;
                }
                const imagesLoaded = [...question.querySelectorAll('img')].every(img => img.complete);
                const graphsDrawn = [...question.querySelectorAll('[id^=jqplotTarget]')]
                    .every(div => div.querySelector('.jqplot-xaxis, canvas'));
                return imagesLoaded && graphsDrawn;
            },
            { timeout: 10000 }
        );
    } catch (error) {
        console.log('Timeout waiting for the pictures, the screenshot is taken as it is.');
    }
}

const absoluteFilepath = path.resolve(process.cwd(), filepath);
const filepathRelativeToRoot = path.relative(projectRoot, absoluteFilepath);
const filepathForBrowser = '../../' + filepathRelativeToRoot.split(path.sep).join('/');

const otladkaPath = path.join(projectRoot, 'dist', 'sh', 'otladka.html');
const urlJsonData = {
    filepath: filepathForBrowser,
    autostartFile: true
};
const hashString = '#' + encodeURIComponent(JSON.stringify(urlJsonData));
const fileUrl = 'file://' + otladkaPath + hashString;

console.log(`Mode: ${headless ? 'headless' : 'visible'}`);

(async () => {
    const launchOptions = {
        headless: headless ? 'new' : false,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--allow-file-access-from-files', '--disable-web-security']
    };

    let tempDir = null;

    if (browserPath) {
        launchOptions.executablePath = browserPath;
    }

    if (tempProfile) {
        tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'puppeteer_dev_profile-'));
        launchOptions.userDataDir = tempDir;
    }

    const browser = await puppeteer.launch(launchOptions);
    
    // Grant clipboard permissions BEFORE creating the page
  const context = browser.defaultBrowserContext();
  await context.overridePermissions(fileUrl, ['clipboard-read', 'clipboard-write']);

  const page = await browser.newPage();

  // Listen to console messages from the browser
  const spamPatterns = [
    'Скрипт по адресу',
    'Таблица стилей',
    'отработал',
    'загружен',
    'добавлен',
    'запрошен',
    'debug',
    'verbose',
    'Не удалось выделить настройки'
  ];
  
  page.on('console', msg => {
    const text = msg.text();
    const type = msg.type();
    
    // Always log errors and warnings, even if they match spam patterns
    if (type === 'error' || type === 'warning') {
      console.log(`[BROWSER ${type.toUpperCase()}]`, text);
      return;
    }
    
    if (spamPatterns.some(pattern => text.includes(pattern))) {
      return;
    }
    console.log(text);
  });
  
  page.on('pageerror', error => {
    console.log(`[PAGE ERROR]`, error.message);
  });
    
    // We will intercept copyToClipboard AFTER page scripts have loaded
    
    console.log(`Opening ${fileUrl}...`);
    
    try {
        await page.goto(fileUrl, { waitUntil: 'networkidle2', timeout: 60000 });
        console.log('Page loaded successfully.');
        
        // Intercept copyToClipboard AFTER page scripts have loaded
        await page.evaluate(() => {
            const originalCopyToClipboard = window.copyToClipboard;
            window.copyToClipboard = function(text) {
                window.__lastExportedText = text;
                console.log('=== LaTeX CODE START ===');
                console.log(text);
                console.log('=== LaTeX CODE END ===');
                window.__latexExported = true;
                if (originalCopyToClipboard) {
                    return originalCopyToClipboard.call(this, text);
                }
            };
        });
    } catch (error) {
        console.error('Failed to load page:', error.message);
        await browser.close();
        process.exit(1);
    }
    
    // Wait for page to be ready
    if (!fast) {
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    // First generation (auto-started by otladka.js via parsedJSON.autostartFile)
    try {
        await page.waitForFunction(
            () => {
                const question = document.getElementById('question');
                return question && 
                       question.innerHTML !== 'Задание составляется, подождите...' &&
                       question.innerHTML !== '';
            },
            { timeout: 30000 }
        );
    } catch (error) {
        console.log('Timeout waiting for first generation, continuing...');
    }

    // Check for preference after first generation
    let preference = await page.evaluate(() => {
        return window.vopr && window.vopr.preference ? window.vopr.preference : null;
    });
    
    let combinations = [];
    
    if (preference && Array.isArray(preference) && preference.length > 0) {
        console.error(`\n[PREFERENCE DETECTED] Task has preferences: ${JSON.stringify(preference, null, 2)}`);
        
        // generateVariations - handles both flat and nested arrays (Cartesian product)
        function generateVariations(arrays) {
            if (!arrays || arrays.length === 0) return [];
            if (!Array.isArray(arrays[0])) {
                return arrays.map(item => [item]);
            }
            let result = arrays[0].map(item => [item]);
            for (let i = 1; i < arrays.length; i++) {
                const temp = [];
                for (let existingComb of result) {
                    for (let newElement of arrays[i]) {
                        temp.push([...existingComb, newElement]);
                    }
                }
                result = temp;
            }
            return result;
        }

        combinations = generateVariations(preference);
        console.error(`\n[VARIATIONS] Total combinations: ${combinations.length}`);
        combinations.forEach((combo, idx) => {
            console.error(`  Combination ${idx + 1}: ${JSON.stringify(combo)}`);
        });
        
        // Setup Proxy for nabor.preferences to force specific combinations
        // getListedPreference reads nabor.preferences[key] — the Proxy returns our
        // current combination array regardless of which key the task uses
        await page.evaluate(() => {
            if (!window.__originalNaborPreferences) {
                window.__originalNaborPreferences = window.nabor.preferences;
                window.nabor.preferences = new Proxy({}, {
                    get(target, key) {
                        return window.__currentPreferences || [];
                    }
                });
            }
        });
    } else {
        console.error(`\n[NO PREFERENCE] Task has no preferences defined.`);
    }
    
    // Determine total runs: if preferences exist, generate `iterations` examples for each combination
    const totalRuns = combinations.length > 0 ? combinations.length * iterations : iterations;
    
    for (let i = 0; i < totalRuns; i++) {
        let comboIdx = 0;
        let iterIdx = i;
        
        if (combinations.length > 0) {
            comboIdx = Math.floor(i / iterations);
            iterIdx = i % iterations;
        }
        
        const runLabel = combinations.length > 0 
            ? `Combination ${comboIdx + 1}/${combinations.length} [${JSON.stringify(combinations[comboIdx])}], Example ${iterIdx + 1}/${iterations}`
            : `Example ${i + 1}/${iterations}`;
        console.log(`\n=== ${runLabel} ===`);
        
        if (combinations.length > 0) {
            // Set current combination
            await page.evaluate((combo) => {
                window.__currentPreferences = combo;
            }, combinations[comboIdx]);
        }
        
        // Regenerate task (except for the very first generation which already happened)
        if (i > 0) {
            await page.evaluate(() => {
                createFromFile();
            });
        }
        // i === 0: first generation already done (auto-started by otladka.js)
        
        // Wait for question to be generated
        try {
            await page.waitForFunction(
                () => {
                    const question = document.getElementById('question');
                    return question && 
                           question.innerHTML !== 'Задание составляется, подождите...' &&
                           question.innerHTML !== '';
                },
                { timeout: 30000 }
            );
        } catch (error) {
            console.log('Timeout waiting for question generation, continuing...');
        }

        // Wait for MathJax
        if (!fast) {
            await new Promise(resolve => setTimeout(resolve, 1500));
        }
        
        
        if (screenshotsDir) {
            await waitForRendering(page);
            const number = String(iterIdx + 1).padStart(Math.max(2, String(iterations).length), '0');
            const name = combinations.length > 0
                ? `${screenshotPrefix}-c${comboIdx + 1}-${number}.png`
                : `${screenshotPrefix}-${number}.png`;
            const screenshotPath = path.join(screenshotsDir, name);
            const question = await page.$('#question');
            if (question) {
                await question.screenshot({ path: screenshotPath });
                console.log(`=== SCREENSHOT: ${screenshotPath} ===`);
            } else {
                console.log('No #question on the page, no screenshot.');
            }
        }

        // Output preference marker before LaTeX block
        if (combinations.length > 0) {
            console.log(`=== PREFERENCE: ${JSON.stringify(combinations[comboIdx])} ===`);
        }
        // Click LaTeX export button
        await page.evaluate(() => {
            window.__latexExported = false;
            if (typeof startQuickExportToTex === 'function') {
                startQuickExportToTex();
            } else {
                console.error('startQuickExportToTex is not defined');
            }
        });
        
        try {
            await page.waitForFunction(
                () => window.__latexExported === true,
                { timeout: 30000 }
            );

            // Check if the generated LaTeX is empty (just headers)
            const isEmpty = await page.evaluate(() => {
                const text = window.__lastExportedText || '';
                let cleaned = text.replace(/Текст задания:\s*/g, '')
                                  .replace(/Ответ:\s*/g, '')
                                  .replace(/Решение:\s*/g, '')
                                  .replace(/\\begin\{tabular\}[\s\S]*?\\end\{tabular\}/g, '')
                                  .replace(/\\\[|\\\]/g, '')
                                  .replace(/\$\$/g, '')
                                  .replace(/\s+/g, '');
                return cleaned.length === 0;
            });

            if (isEmpty) {
                console.log('Empty task detected. Stopping generation.');
                console.log('=== LaTeX CODE START ===');
                console.log('ЗАДАЧА_НЕ_ГЕНЕРИРУЕТСЯ');
                console.log('=== LaTeX CODE END ===');
                break;
            }
        } catch (error) {
            console.log('Timeout waiting for LaTeX export completion.');
        }
    }
    
    await browser.close();
    if (tempDir) {
        fs.rmSync(tempDir, { recursive: true, force: true });
    }
    console.log('\n=== DONE ===');
    process.exit(0);
})();
