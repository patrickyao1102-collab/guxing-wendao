// 洛尘战斗只允许这里登记的小云雀实录。没有该条或加载失败时保持静音。
// 不切换 AUD.muted，不改变背景乐、界面、其他角色或战后对白。
(() => {
  'use strict';
  const tracks = {
    zhouye: ['zhouye-vo-01.wav', .92],
    dragon: ['zhouye-fx-01.wav', .51],
    distortion: ['distortion-fx-01.wav', .59],
    wanyao: ['wanyao-fx-01.wav', .67]
  };
  const pool = new Map(), active = new Map(), depth = new WeakMap();
  function load(key) {
    if (!Object.hasOwn(tracks,key)) return null;
    if (!pool.has(key)) {
      const [file,volume] = tracks[key];
      const audio = new Audio();
      audio.preload = 'auto';
      audio.volume = volume;
      audio.src = 'r763/' + file;
      pool.set(key,audio);
    }
    return pool.get(key);
  }
  function stop(key) {
    const entry=active.get(key);
    if (!entry) return;
    active.delete(key);
    entry.audio.pause();
  }
  function stopAll() { for (const key of active.keys()) stop(key); }
  function cue(key) {
    const b=battle;
    if (key!=='dragon') stopAll();
    if (!b || b.state==='end' || AUD.muted) return;
    const audio=load(key);
    if (!audio || audio.error) return;
    stop(key);
    const entry={audio};
    active.set(key,entry);
    const check=()=>{
      if (active.get(key)!==entry) return;
      if (battle!==b || b.state==='end' || AUD.muted || audio.ended || audio.error) {
        stop(key);
        return;
      }
      requestAnimationFrame(check);
    };
    try {
      audio.currentTime=0;
      audio.play().catch(()=>{ if (active.get(key)===entry) stop(key); });
      requestAnimationFrame(check);
    } catch (_) { stop(key); }
  }
  // 按战斗记录施法期间的嵌套深度，支持普攻、独立菜单、自动触发和中断退出。
  async function run(b,action) {
    if (!b) return action();
    const old=depth.get(b)||0;
    if (!old) stopAll();
    depth.set(b,old+1);
    try { return await action(); }
    finally {
      const left=depth.get(b)-1;
      if (left) depth.set(b,left); else depth.delete(b);
    }
  }
  const quiet=()=>!!battle && depth.has(battle);
  window.R763={cue,quiet,run,stop};
  const skills=heroSkills;
  heroSkills=function(){
    if (battle?.P?.ally==='luochen') Object.keys(tracks).forEach(load);
    return skills.apply(this,arguments);
  };
  const actions=ALLY2_ACT.luochen;
  for (const key of Object.keys(actions)) {
    const action=actions[key];
    if (typeof action!=='function') continue;
    actions[key]=function(){return run(battle,()=>action.apply(this,arguments))};
  }
  // 日月轮转和时空错乱有独立菜单入口。仅包装真正的施法，保留结算后的音频。
  for (const key of ['CODEX_RIYUE_PERFORM','CODEX_SHIKONG_PERFORM']) {
    const perform=window[key];
    if (perform) window[key]=function(){return run(battle,()=>perform.apply(this,arguments))};
  }
})();
