/**
 * Before/after measurements. Build first (`npm run build:study`), then:
 *   node scripts/measure.mjs runtime     interactions on /records, 3 runs per variant
 *   node scripts/measure.mjs renders     component render counts (profiling builds)
 *   node scripts/measure.mjs lighthouse  loading of /login, 5 runs per variant
 * Results go to docs/performance/. Close other heavy programs first.
 * CHROME_PATH overrides the browser location.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const OUT = 'docs/performance';
const DIRS = { initial: 'dist-initial', memo: 'dist-memo', optimized: 'dist' };
const chrome = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function serve(suffix = '') {
  const urls = {};
  const servers = [];
  for (const [name, dir] of Object.entries(DIRS)) {
    const server = await preview({ build: { outDir: dir + suffix }, preview: { port: 0 }, logLevel: 'error' });
    servers.push(server);
    urls[name] = `http://localhost:${server.httpServer.address().port}`;
  }
  return { urls, close: () => Promise.all(servers.map((s) => s.close())) };
}

/** Runs in the page before React loads: a minimal version of the React DevTools hook. */
function installReactHook() {
  const PERFORMED_WORK = 1;
  const MEMO_WRAPPER = 14; // The wrapped component has its own fiber, so this one is not counted.
  window.__renders = { counts: {}, ms: 0, commits: 0 };
  const nameOf = ({ type }) => {
    const fn = type?.type ?? type;
    return typeof fn === 'function' ? fn.displayName || fn.name || 'Anonymous' : null;
  };
  const visit = (fiber) => {
    const before = fiber.alternate;
    const name = nameOf(fiber);
    if (name && fiber.tag !== MEMO_WRAPPER && fiber.flags & PERFORMED_WORK) {
      window.__renders.counts[name] = (window.__renders.counts[name] ?? 0) + 1;
    }
    // Same child pointer: React skipped this subtree.
    if (before && before.child === fiber.child) return;
    for (let child = fiber.child; child; child = child.sibling) visit(child);
  };
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true,
    isDisabled: false,
    inject: () => 1,
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    onScheduleFiberRoot() {},
    onCommitFiberRoot(_, root) {
      window.__renders.commits += 1;
      window.__renders.ms += root.current.actualDuration ?? 0;
      visit(root.current);
    },
  };
}

function observeInput() {
  window.__events = [];
  new PerformanceObserver((list) => window.__events.push(...list.getEntries().map((e) => e.duration)))
    .observe({ type: 'event', durationThreshold: 16, buffered: false });
}

const rowCheckbox = '.records-body [aria-rowindex="4"] input';
const actions = {
  'Type one letter': (page) => page.type('input[type=search]', 'd'),
  'Sort by weight': (page) => page.click('.record-head [role=columnheader]:nth-of-type(6) button'),
  'Select one row': (page) => page.click(rowCheckbox),
};

/** Resolves when no frame has been late for 300 ms, so deferred work is finished too. */
const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        let last = performance.now();
        let calmSince = last;
        const tick = (now) => {
          if (now - last > 50) calmSince = now;
          last = now;
          if (now - calmSince > 300) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );

async function openPage(browser, url, hook) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width: 1366, height: 900 });
  await page.evaluateOnNewDocument(hook);
  await page.goto(`${url}/login`);
  await page.waitForSelector('form button');
  await page.click('form button');
  await page.waitForSelector('.tiles strong');
  await settle(page);
  return { context, page, cdp: await page.createCDPSession() };
}

const busyMs = async (page) => (await page.metrics()).TaskDuration * 1000;

async function openRecords(page) {
  const started = performance.now();
  await page.click('nav a[href="/records"]');
  await page.waitForSelector(rowCheckbox);
  await settle(page);
  return performance.now() - started;
}

async function runtime(browser) {
  const RUNS = 3;
  const { urls, close } = await serve();
  const samples = {};
  const add = (variant, metric, value) => ((samples[metric] ??= {})[variant] ??= []).push(value);
  // Variants alternate, so a slow moment of the computer does not hit only one of them.
  for (let run = 0; run < RUNS; run += 1) {
    for (const [variant, url] of Object.entries(urls)) {
      const { context, page, cdp } = await openPage(browser, url, observeInput);
      let before = await busyMs(page);
      await openRecords(page);
      add(variant, 'Open page: main thread busy, ms', (await busyMs(page)) - before);
      add(variant, 'DOM elements', await page.evaluate(() => document.querySelectorAll('*').length));
      await cdp.send('HeapProfiler.collectGarbage');
      add(variant, 'JS heap, MB', (await page.metrics()).JSHeapUsedSize / 1e6);
      for (const [name, act] of Object.entries(actions)) {
        await page.evaluate(() => void (window.__events = []));
        before = await busyMs(page);
        await act(page);
        await settle(page);
        add(variant, `${name}: main thread busy, ms`, (await busyMs(page)) - before);
        // Event Timing reports only events of 16 ms or more; faster ones count as 16.
        add(variant, `${name}: input to next paint, ms`, await page.evaluate(() => Math.max(16, ...window.__events)));
      }
      await context.close();
    }
  }
  await close();
  const summary = Object.fromEntries(
    Object.entries(samples).map(([metric, byVariant]) => {
      const m = Object.fromEntries(Object.entries(byVariant).map(([v, xs]) => [v, Math.round(median(xs) * 10) / 10]));
      return [metric, { ...m, 'change %': Math.round(1000 * (m.optimized / m.initial - 1)) / 10 }];
    }),
  );
  console.table(summary);
  return { runs: RUNS, median: summary, samples };
}

async function renders(browser) {
  const { urls, close } = await serve('-profile');
  const result = {};
  for (const [variant, url] of Object.entries(urls)) {
    const { context, page } = await openPage(browser, url, installReactHook);
    const record = async (name, act) => {
      await page.evaluate(() => void (window.__renders = { counts: {}, ms: 0, commits: 0 }));
      await act(page);
      await settle(page);
      const { counts, ms, commits } = await page.evaluate(() => window.__renders);
      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      const top = Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8));
      (result[name] ??= {})[variant] = { total, rows: counts.RecordRow ?? 0, renderMs: Math.round(ms), commits, top };
    };
    await record('Open page', openRecords);
    for (const [name, act] of Object.entries(actions)) await record(name, act);
    await context.close();
  }
  await close();
  for (const [name, variants] of Object.entries(result)) {
    console.log(name);
    console.table(Object.fromEntries(Object.entries(variants).map(([v, { top, ...rest }]) => [v, { ...rest, top: JSON.stringify(top) }])));
  }
  return result;
}

async function lighthouseRuns(browser) {
  const { default: lighthouse } = await import('lighthouse');
  const RUNS = 5;
  const { urls, close } = await serve();
  const audits = { 'FCP, ms': 'first-contentful-paint', 'LCP, ms': 'largest-contentful-paint', 'TBT, ms': 'total-blocking-time', 'Speed Index, ms': 'speed-index', 'Transferred, kB': 'total-byte-weight', 'Unused JS, kB': 'unused-javascript' };
  const result = {};
  for (const variant of ['initial', 'optimized']) {
    const reports = [];
    for (let run = 0; run < RUNS; run += 1) {
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      reports.push(await lighthouse(`${urls[variant]}/login`, { onlyCategories: ['performance'], output: 'html', logLevel: 'error' }, undefined, page));
      await context.close();
    }
    const scoreOf = ({ lhr }) => Math.round(lhr.categories.performance.score * 100);
    reports.sort((a, b) => scoreOf(a) - scoreOf(b));
    const { report } = reports[Math.floor(RUNS / 2)];
    writeFileSync(`${OUT}/lighthouse-${variant}.html`, report);
    const values = { Score: median(reports.map(scoreOf)) };
    for (const [label, id] of Object.entries(audits)) {
      const raw = median(reports.map(({ lhr }) => (id === 'unused-javascript' ? (lhr.audits[id]?.details?.overallSavingsBytes ?? 0) : lhr.audits[id].numericValue)));
      values[label] = Math.round(label.endsWith('kB') ? raw / 1024 : raw);
    }
    values.scores = reports.map(scoreOf).join(' ');
    values['TBT runs'] = reports.map((r) => Math.round(r.lhr.audits['total-blocking-time'].numericValue)).join(' ');
    result[variant] = values;
    const page = await browser.newPage();
    await page.setViewport({ width: 1100, height: 900 });
    await page.setContent(report);
    await sleep(500);
    await page.screenshot({ path: `${OUT}/lighthouse-${variant}.png` });
    await page.close();
  }
  await close();
  console.table(result);
  return result;
}

const modes = { runtime, renders, lighthouse: lighthouseRuns };
const mode = process.argv[2];
if (!modes[mode]) throw new Error(`Usage: node scripts/measure.mjs ${Object.keys(modes).join('|')}`);
mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: chrome, headless: true });
try {
  const result = await modes[mode](browser);
  writeFileSync(`${OUT}/${mode}.json`, `${JSON.stringify(result, null, 2)}\n`);
} finally {
  await browser.close();
}
