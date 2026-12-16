// 自动验收：headless Chrome 真实点击"开始"，按 cue 时刻自动演奏，核对结算与 console 报错。
// 用法：node tools/verify.js [levelId ...]   （缺省 = 全部已实现关卡）
// 前置：node tools/serve.js 已在 8124 端口运行；本机装有 Chrome。
// 产出：tools/shots/{menu,idle-*,result-*}.png + stdout JSON（rows/save/errors）。
// 可选环境变量：RR_URL / CHROME_PATH / RR_PORT（CDP 端口，默认 9333）/ RR_PROFILE（Chrome profile 目录名）/
//   RR_TAG（截图文件名后缀，并发跑不同分组时避免互相覆盖）/ RR_LOG（把最终 JSON 另存到文件）。
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL0 = process.env.RR_URL || 'http://127.0.0.1:8124/web/index.html';
const PORT = +(process.env.RR_PORT || 9333);
const PROFILE = process.env.RR_PROFILE || '.chrome-verify';
const TAG = process.env.RR_TAG || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getWsUrl() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (e) {}
    await sleep(300);
  }
  throw new Error('chrome devtools not reachable');
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.errors = [];
    ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id); this.pending.delete(m.id);
        m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
      }
      if (m.method === 'Runtime.exceptionThrown') this.errors.push('EXC: ' + JSON.stringify(m.params.exceptionDetails.exception || m.params.exceptionDetails.text));
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') this.errors.push('CONSOLE: ' + m.params.args.map(a => a.value || a.description || '').join(' '));
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('EVAL: ' + JSON.stringify(r.exceptionDetails.exception || r.exceptionDetails.text));
    return r.result.value;
  }
  async shot(name) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT, name + TAG + '.png'), Buffer.from(r.data, 'base64'));
  }
  async clickLogical(gx, gy) {
    const pt = await this.eval(`(() => ({ x: ${gx} / W * window.innerWidth, y: ${gy} / H * window.innerHeight }))()`);
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  }
}

// 自动演奏：tap 在 [t-0.01, t+0.06] 点按；hold 按下后到 endT-0.01 松手；dont 放过。
const AUTO = `
globalThis.__auto = setInterval(() => {
  const o = Scene.levelObj; if (!o || !o.S) return;
  const S = o.S; if (S.phase !== 'playing') return;
  const t = Date.now() / 1000;
  for (const c of S.cues) {
    if (c.judged || c.__done) continue;
    if (c.kind === 'dont') { if (t > c.t + 0.05) c.__done = true; continue; }
    if (c.kind === 'tap') { if (t >= c.t - 0.01 && t <= c.t + 0.06) { c.__done = true; o.onInput({ x: 0, y: 0 }); } continue; }
    if (c.kind === 'hold') {
      if (!S.hold && t >= c.t - 0.01 && t <= c.t + 0.06) o.onInput({ x: 0, y: 0 });
      else if (S.hold && S.hold.cue === c && t >= c.endT - 0.01) { o.onHoldEnd(); c.__done = true; }
    }
  }
}, 8);
`;

(async () => {
  const chrome = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${PORT}`, '--window-size=960,540',
    '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars',
    `--user-data-dir=${path.resolve(__dirname, PROFILE)}`, URL0,
  ], { stdio: 'ignore' });
  const wsUrl = await getWsUrl();
  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.onopen = r);
  const cdp = new CDP(ws);
  await cdp.send('Runtime.enable');
  await cdp.send('Page.enable');

  for (let i = 0; i < 300; i++) {
    const ok = await cdp.eval(`!!(globalThis.Scene && globalThis.Scene.menu && globalThis.LEVELS)`).catch(() => false);
    if (ok) break;
    await sleep(300);
  }
  await sleep(700);
  await cdp.shot('menu');

  const want = process.argv.slice(2);
  const ids = want.length ? want : await cdp.eval(`LEVELS.filter(l => l.impl).map(l => l.id)`);
  const rows = [];
  for (const id of ids) {
    await cdp.eval(`Scene.set('level', '${id}')`);
    await sleep(450);
    await cdp.shot('idle-' + id);
    const b = await cdp.eval(`(() => { const b = globalThis.btnGo; return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; })()`);
    await cdp.clickLogical(b.x, b.y);
    await sleep(300);
    const phase = await cdp.eval(`Scene.levelObj.S.phase`);
    if (phase !== 'playing') { rows.push({ id, error: 'start click failed, phase=' + phase }); continue; }
    await cdp.eval(AUTO);
    let result = null;
    for (let i = 0; i < 2400; i++) {
      await sleep(250);
      const st = await cdp.eval(`(() => { const S = Scene.levelObj.S; return { phase: S.phase, result: S.result }; })()`);
      if (st.phase === 'finished') { result = st.result; break; }
    }
    await cdp.eval(`clearInterval(globalThis.__auto)`);
    await cdp.shot('result-' + id);
    rows.push({ id, result: result || 'TIMEOUT' });
    await cdp.eval(`Scene.set('menu')`);
    await sleep(250);
  }

  const save = await cdp.eval(`(() => ({ rankPoints: Save.data.rankPoints, clearedCount: Object.keys(Save.data.best).length, unlocked: Save.data.unlocked, world: Save.data.world, best: Save.data.best }))()`);
  await cdp.shot('menu-after');
  const chip = await cdp.eval(`(() => { const c = Scene.menu.chips[1]; return { x: c.x + c.w / 2, y: c.y + c.h / 2 }; })()`);
  await cdp.clickLogical(chip.x, chip.y);
  await sleep(400);
  await cdp.shot('menu-world2');
  const worldAfterChip = await cdp.eval(`Scene.menu.world`);
  const outJson = JSON.stringify({ rows, save, worldAfterChip, errors: cdp.errors }, null, 2);
  if (process.env.RR_LOG) fs.writeFileSync(process.env.RR_LOG, outJson);
  console.log(outJson);
  ws.close();
  chrome.kill();
  process.exit(0);
})().catch(e => { console.error('HARNESS FAIL', e); process.exit(1); });