// R815 · 只读物品表。图集每行一种颜色，四列依次为圆珠、菱形、六角、星芒。
(() => {
  const atlas = new Image(), unit = 96;
  atlas.src = 'r815/gems.webp?v=81501';
  window.IMG_GUARD?.bump(atlas);
  // R1219JY：经验宝石单独一张图（一行四个轮廓），由本图集「气血」那一行预先调成金色存档，不是代码画的。
  const jyAtlas = new Image(); jyAtlas.src = 'r1219jy/gem_jy.webp?v=1'; window.IMG_GUARD?.bump(jyAtlas);
  const rows = ['jin','mu','shui','huo','tu','crit','spd','lei','def','yuehua','xuanmo','taoyao','rainbow','atk','hp','wx'];
  const effects = {
    crit:'crit', spdP:'spd', spdF:'spd', cd:'lei', fz:'def', defF:'def', defP:'def', guard:'def',
    regen:'yuehua', mpRegen:'yuehua', heal:'yuehua', hlP:'yuehua', xx:'xuanmo', fuyuan:'taoyao',
    atkF:'atk', atkP:'atk', hpF:'hp', hpP:'hp'
  };
  // 物品的 gtier 从 0 开始。五行单珠没有阶，按等级借用四个轮廓，四、五级用角标区分。
  function lookup(id, tok) {
    const it = ITEM_DB[id];
    if (!it) return null;
    if (tok?.startsWith('m:')) {
      const stat = tok.split(':')[2], el = /^(?:el|res|dmg)_(\w+)$/.exec(stat);
      const kind = el ? el[1] : effects[stat];
      if (!rows.includes(kind)) return null;
      return { kind, cut:Math.min(3, (CRAFT.MAT[id]?.g || 1)-1), level:0 };
    }
    if (!it.gem) return null;
    if (it.gem === 'wx') return {kind:'wx',cut:0,level:0};
    if (it.gem === 'jy') return {kind:'jy',cut:Math.min(3,(it.glv||1)-1),level:it.glv||1};
    const fixed = GEARFUSE.FIXG[it.gem], level = it.glv || 1;
    const kind = it.gem === 'atkd' ? 'rainbow' : fixed ? fixed[6] : it.gem;
    if (!rows.includes(kind)) return null;
    return {kind,cut:fixed ? it.gtier : Math.min(3,level-1),level};
  }
  const ready0 = () => atlas.complete && atlas.naturalWidth === 4*unit && atlas.naturalHeight === rows.length*unit;
  const readyJy = () => jyAtlas.complete && jyAtlas.naturalWidth === 4*unit;
  const ready = g => g && g.kind === 'jy' ? readyJy() : ready0();
  function paint(c, gem, x, y, size, badge) {
    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    if (gem.kind === 'jy') c.drawImage(jyAtlas, gem.cut*unit, 0, unit, unit, x-size/2, y-size/2, size, size); else
    c.drawImage(atlas, gem.cut*unit, rows.indexOf(gem.kind)*unit, unit, unit,
      x-size/2, y-size/2, size, size);
    if (badge && gem.level) {
      const r = c===ctx && GX_TOUCH && SCALE<.75 ? Math.max(9.2,size*.165) : Math.max(5.5,size*.165), offset = size/2-r;
      // 数量标在右下角。商店的窄孔没有数量，等级靠外放，留出宝石中心。
      const bx = size <= 24 ? x+offset+2 : x-offset, by = size <= 24 ? y+offset : y-offset;
      c.beginPath(); c.arc(bx,by,r,0,2*Math.PI);
      c.fillStyle='#121d28'; c.fill();
      c.strokeStyle='#dfbf82'; c.lineWidth=Math.max(1,size*.023); c.stroke();
      c.font='bold '+Math.round(r*1.55)+'px Arial';
      c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#fff1c6';
      c.fillText(gem.level,bx,by+.5);
    }
    c.restore();
  }
  const previous = itemIcon, book = window.R370_ICON, cache = new Map();
  itemIcon = function(id,x,y,r) {
    const gem = lookup(id);
    if (!gem || !ready(gem)) return previous.apply(this,arguments);
    paint(ctx,gem,x,y,Math.round(1.88*r),r>=13);
  };
  // 线装册直接读取图源，不经过 itemIcon。
  if (book) window.R370_ICON = function(id) {
    const gem = lookup(id);
    if (!gem || !ready(gem)) return book.apply(this,arguments);
    if (!cache.has(id)) {
      const tile = document.createElement('canvas');
      tile.width = tile.height = unit;
      paint(tile.getContext('2d'),gem,48,48,88,true);
      cache.set(id,tile);
    }
    return cache.get(id);
  };
  // 同一种珍料可带不同词条，只在镶嵌场景按该叠的实际词条取色。
  function inlay(id,tok,x,y,r,compact=false) {
    const gem = lookup(id,tok);
    if (!gem || !ready(gem)) return itemIcon(id,x,y,r);
    paint(ctx,gem,x,y,Math.round(2*r),compact || r>=16);
  }
  function mini(id,tok,x,y,r) {
    const gem = lookup(id,tok);
    if (!gem || !ready(gem)) return false;
    ctx.save();
    ctx.beginPath(); ctx.arc(x,y,r*1.12,0,2*Math.PI);
    ctx.fillStyle='#0c1420'; ctx.fill();
    ctx.strokeStyle='#bc9e68'; ctx.lineWidth=.8; ctx.stroke();
    paint(ctx,gem,x,y,2.2*r,false);
    ctx.restore();
    return true;
  }
  window.R815 = {lookup,inlay,ready,mini};
})();
