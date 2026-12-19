// ============================================================
//  微信小游戏分包按需加载：
//    comics        全部四格漫画（assets/comics/）
//    scn-<关卡id>  已重做 base 关的原版素材（assets/scenes/<id>/）
//  进入关卡时由 Scene.set 调 preloadLevelRes 加载；
//  浏览器调试壳 / 旧基础库没有 wx.loadSubpackage，直接视为已加载。
// ============================================================

// 已拆成分包的场景素材（与 game.json 的 subpackages 同步；新关重做素材后追加 id）
const SCN_PACKS = ['hoop', 'umbrella', 'frisbee', 'dino', 'frogrocket', 'stuntbike', 'hurdle', 'pinchlab', 'kitchen', 'sneezymoon'];
const _subState = {};

// 分包加载完成前 Art.image 已把路径缓存成 null，加载成功后清掉让它们重试
function _retryImgs(name) {
  const prefix = name === 'comics' ? 'assets/comics/' : 'assets/scenes/' + name.slice(4) + '/';
  const c = Art._imgs;
  for (const k in c) {
    if (k.indexOf(prefix) === 0 && !c[k]) delete c[k];
  }
}

function _loadSubpackage(name) {
  if (_subState[name] === 'done' || _subState[name] === 'loading') return;
  if (typeof wx === 'undefined' || typeof wx.loadSubpackage !== 'function') {
    _subState[name] = 'done';
    return;
  }
  _subState[name] = 'loading';
  try {
    wx.loadSubpackage({
      name,
      success() { _subState[name] = 'done'; _retryImgs(name); },
      fail() { delete _subState[name]; },
    });
  } catch (e) { delete _subState[name]; }
}

function preloadLevelRes(lvl) {
  if (!lvl) return;
  _loadSubpackage('comics');
  const ids = (lvl.impl && lvl.impl.kitIds) ? lvl.impl.kitIds : [lvl.id];
  const seen = {};
  for (const raw of ids) {
    const base = String(raw).replace(/2$/, '');
    if (seen[base]) continue;
    seen[base] = 1;
    if (SCN_PACKS.indexOf(base) >= 0) _loadSubpackage('scn-' + base);
  }
}

globalThis.preloadLevelRes = preloadLevelRes;
