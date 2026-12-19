// 目检截图：node tools/snap.js <levelId>[:play] ...
//   不带 :play → idle（开始按钮）画面
//   带 :play   → 自动进入演奏并停在第一个 cue 即将命中的瞬间（hold 停在按住 0.5s 后）
// 产出：tools/shots/fix-<id>[-play].png。用于人工核对造型/ pose / 遮挡关系。
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL0 = process.env.RR_URL || 'http://127.0.0.1:8124/web/index.html';
const PORT = 9334;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ids = process.argv.slice(2);

(async () => {
  const chrome = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${PORT}`, '--window-size=960,540',
    '--no-first-run', '--mute-audio', '--hide-scrollbars',
    `--user-data-dir=${path.resolve(__dirname, '.chrome-snap')}`, URL0,
  ], { stdio: 'ignore' });
  let wsUrl;
  for (let i = 0; i < 60 && !wsUrl; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const p = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (p) wsUrl = p.webSocketDebuggerUrl;
    } catch (e) {}
    if (!wsUrl) await sleep(300);
  }
  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.onopen = r);
  let id = 0; const pending = new Map();
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => {
    const r = await send('Runtime.evaluate', { expression: e, returnByValue: true });
    if (r.exceptionDetails) throw new Error('EVAL ' + e + ' -> ' + JSON.stringify(r.exceptionDetails.exception || r.exceptionDetails.text));
    return r.result.value;
  };
  await send('Runtime.enable'); await send('Page.enable');
  for (let i = 0; i < 60; i++) { if (await ev(`!!(globalThis.Scene && globalThis.Scene.menu)`)) break; await sleep(300); }
  for (const spec of ids) {
    const [l, mode] = spec.split(':');
    await ev(`Scene.set('level', '${l}')`);
    await sleep(400);
    if (mode === 'play') {
      // 关卡对象没有 start()：统一用 btnGo 中心的 onInput 触发开始
      await ev(`Scene.levelObj.onInput({ x: btnGo.x + btnGo.w / 2, y: btnGo.y + btnGo.h / 2 })`);
      for (let i = 0; i < 700; i++) {
        const st = await ev(`(() => {
          const S = Scene.levelObj.S; const t = Date.now() / 1000;
          const c = S.cues.find(c => !c.judged && c.kind !== 'dont');
          if (!c) return { stop: true };
          if (c.kind === 'hold') {
            if (t >= c.t && !S.hold) Scene.levelObj.onInput({ x: 0, y: 0 });
            return { stop: !!S.hold && t > c.t + 0.5 };
          }
          return { stop: c.fired && t >= c.t - 0.45 && t <= c.t - 0.1 };
        })()`);
        if (st.stop) break;
        await sleep(40);
      }
    }
    await sleep(200);
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT, 'fix-' + l + (mode ? '-' + mode : '') + '.png'), Buffer.from(r.data, 'base64'));
    await ev(`Scene.set('menu')`);
  }
  ws.close(); chrome.kill(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });