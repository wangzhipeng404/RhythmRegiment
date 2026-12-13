// ============================================================
//  微信小游戏 · three.js 最小浏览器环境垫片
//  小游戏没有 document/window。three r128 只在建画布/图片、
//  CanvasTexture、上下文丢失监听这些地方用到 DOM，这里用
//  wx.createCanvas / wx.createImage 顶上，其余空实现。
//  浏览器端已有真实 DOM，本文件自动跳过。
// ============================================================

(function () {
  // 只认 wx 能力，不能看 document：开发者工具会给小游戏注入了
  // 假的 document，按 document 判断会误跳过垫片，three 加载后走到 fetch。
  if (typeof wx === 'undefined' || typeof wx.createCanvas !== 'function') return;
  if (globalThis.__WX_GAME__) return;

  const noop = function () {};

  function patchCanvas(cv) {
    if (!cv) return cv;
    if (!cv.style) cv.style = {};
    if (!cv.addEventListener) cv.addEventListener = noop;
    if (!cv.removeEventListener) cv.removeEventListener = noop;
    if (!cv.setAttribute) cv.setAttribute = noop;
    if (!cv.getBoundingClientRect) {
      cv.getBoundingClientRect = function () {
        return { left: 0, top: 0, right: cv.width, bottom: cv.height, width: cv.width, height: cv.height };
      };
    }
    return cv;
  }

  // three 的 ImageLoader 用 addEventListener('load'/'error')，
  // 而 wx.createImage 只认 onload/onerror，这里做一次转接。
  function patchImage(im) {
    const listeners = { load: [], error: [] };
    im.addEventListener = function (type, fn) {
      (listeners[type] || (listeners[type] = [])).push(fn);
    };
    im.removeEventListener = function (type, fn) {
      const a = listeners[type];
      if (!a) return;
      const i = a.indexOf(fn);
      if (i >= 0) a.splice(i, 1);
    };
    im.onload = function (e) { listeners.load.slice().forEach(f => f.call(im, e)); };
    im.onerror = function (e) { listeners.error.slice().forEach(f => f.call(im, e)); };
    if (!im.style) im.style = {};
    return im;
  }

  // 注意：base.js 启动时已经调用过一次 wx.createCanvas()（屏幕画布），
  // 因此这里拿到的都是离屏画布。
  function makeCanvas(w, h) {
    const cv = patchCanvas(wx.createCanvas());
    if (w != null) cv.width = w;
    if (h != null) cv.height = h;
    return cv;
  }

  const body = {
    style: {},
    appendChild: noop, removeChild: noop, insertBefore: noop,
    firstChild: null, childNodes: [],
    addEventListener: noop, removeEventListener: noop,
  };

  globalThis.document = {
    createElement(tag) {
      tag = String(tag).toLowerCase();
      if (tag === 'canvas') return makeCanvas();
      if (tag === 'img' || tag === 'image') return patchImage(wx.createImage());
      return { style: {}, appendChild: noop, removeChild: noop, addEventListener: noop, removeEventListener: noop };
    },
    createElementNS(ns, tag) { return globalThis.document.createElement(tag); },
    createTextNode(t) { return { textContent: t, style: {} }; },
    body,
    head: body,
    documentElement: { style: {}, appendChild: noop, removeChild: noop },
    addEventListener: noop,
    removeEventListener: noop,
    getElementById() { return null; },
    querySelector() { return null; },
  };

  globalThis.__WX_GAME__ = true;
  globalThis.__makeCanvas = makeCanvas;
})();
