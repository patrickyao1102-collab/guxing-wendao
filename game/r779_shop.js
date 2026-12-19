// R778 青玉画卷。只提供绘制和命中区，交易、扣款、退回、确认均由 R402 执行。
(() => {
  const kinds = {兵甲坊:'armory',兵器铺:'armory',丹药铺:'medicine',符阵坊:'talismans',符箓铺:'talismans',典籍阁:'skills',技能书铺:'skills',百草轩:'herbs',百草轩掌柜:'herbs'};
  const greetings = {armory:'剑要趁手，护具也须合身。',medicine:'出门历练，丹药可别带少了。',talismans:'符箓救急，阵旗护营。',skills:'看准了路数，再选合用的剑谱。',herbs:'草木各有药性，慢慢挑。'};
  const images = {}, old = new URLSearchParams(location.search).get('shop') === 'old';
  let A, L, skins;
  const config = old ? null : fetch('r778/manifest.json').then(r=>r.json()).then(m=>{
    A=m.assets; L=m.layout; skins=m.skins; return true;
  }).catch(()=>false);
  async function prepare(title,who) {
    if(who==='兵甲坊')return armory.prepare();
    const key=kinds[who] || kinds[title];
    if (!key || !await config) return null;
    try {
      const ids=Object.keys(A).filter(id=>!id.endsWith('_pattern') && (!A[id].file.includes('/shops/') || id.startsWith(key+'_')));
      await Promise.all(ids.map(async id=>{
        if(images[id]) return;
        const im=new Image(); im.src='r778/'+A[id].file; await im.decode(); images[id]=im;
      }));
      return key;
    } catch(e){ console.warn('R778 资源未就绪，使用原柜台',e); return null; }
  }
  const hit=(p,[x,y,w,h])=>p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h;
  function drawArt(id,rect) {
    const [x,y,w,h]=rect, im=images[id], a=A[id];
    if(a.mode!=='nine') {ctx.drawImage(im,x,y,w,h);return;}
    const [l,t,r,b]=a.cap, [sl,st,sr,sb]=a.capPx;
    const sx=[0,sl,im.width-sr,im.width],sy=[0,st,im.height-sb,im.height];
    const dx=[x,x+l,x+w-r,x+w],dy=[y,y+t,y+h-b,y+h];
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const sw=sx[i+1]-sx[i],sh=sy[j+1]-sy[j];
      if(sw&&sh)ctx.drawImage(im,sx[i],sy[j],sw,sh,dx[i],dy[j],dx[i+1]-dx[i],dy[j+1]-dy[j]);
    }
  }
  function paper([x,y,w,h],key){
    const frame=[x-16,y-16,w+32,h+32];
    drawArt('paper_shadow',frame);
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    for(let i=0;i<w;i+=192)for(let j=0;j<h;j+=192)drawArt(key+'_tile',[x+i,y+j,192,192]);
    ctx.restore();drawArt('paper_edge',frame);drawArt('frame',frame);
  }
  const gold='#ffe8ae', ink='#362619', umber='#75411d', red='#983623';
  function text(s,x,y,size,col=ink,align='center',width=300,font='"GuxingWKB",'+FONT){
    // 集市排查1219：放不下时先把字号缩小（最多到 8 成），再不行才横向压；原来直接压扁，长书名挤成一团
    ctx.font='600 '+size+'px '+font;
    const w0=ctx.measureText(String(s)).width;
    if(w0>width){size=Math.max(size*.8,size*width/w0);ctx.font='600 '+size+'px '+font;}
    ctx.textBaseline='middle';ctx.textAlign=align;
    ctx.fillStyle=col;ctx.fillText(String(s),x,y,width);
  }
  // 集市排查1219：格子里的货名放不下就分两行（优先在》或·后断开），不压扁
  function nameFit(s,x,y,col){
    s=String(s);
    for(const z of [19,18,17,16,15,14]){ctx.font='600 '+z+'px "GuxingWKB",'+FONT;if(ctx.measureText(s).width<=103)return text(s,x,y,z,col,'left',103);}
    let k=s.indexOf('》')+1;
    if(k<2||k>s.length-1)k=Math.ceil(s.length/2);
    text(s.slice(0,k),x,y-9,15,col,'left',103);text(s.slice(k),x,y+9,15,col,'left',103);
  }
  function paragraph(s,cx,y,max,lines,size){
    ctx.font='600 '+size+'px "GuxingWKB",'+FONT;const parts=[''];
    // 集市排查1219：数字/百分号连成一块不拆行（原来「340%」会断成「34」「0%」），标点不放行首
    for(const c of String(s).replace(/\s+/g,' ').match(/[0-9.%+~～\-]+|[\s\S]/g)||[]){
      if(ctx.measureText(parts.at(-1)+c).width>max&&parts.at(-1)&&!/^[，。、；：！？）》」]/.test(c))parts.push('');
      parts[parts.length-1]+=c;
    }
    parts.slice(0,lines).forEach((s,i)=>text(i===lines-1&&parts.length>lines?s.slice(0,-1)+'…':s,cx,y+i*(size+6),size,ink,'center',max));
  }
  const rect=(i,img=false)=>{const g=L.grid,[x,y,w,h]=img?g.firstImage:g.firstHit;return [x+i%2*g.pitch[0],y+Math.floor(i/2)*g.pitch[1],w,h]};
  function state(u,api){
    const {list,cats}=api.shown(),pages=Math.max(1,Math.ceil(list.length/10));
    u.page=Math.min(pages-1,u.page);const ids=list.slice(u.page*10,u.page*10+10);
    if(!ids.includes(u.sel)){u.sel=ids[0]||null;u.qty=1;u.arm=null;}
    return {ids,pages,cats};
  }
  function draw(u,api){
    if(u.skin==='r800')return armory.draw(u,api);
    const {ids,pages,cats}=state(u,api),key=u.skin,k=skins[key],sell=u.mode==='sell',now=performance.now();
    const id=u.sel,it=ITEM_DB[id],pr=it?api.priceOf(id):0, mx=it?api.maxQty(id):0;
    ctx.save();
    try {
      drawArt('moon',L.scene);drawArt(k.keeper,L.keeper);
      for(const sheet of Object.values(L.sheets))paper(sheet,key);
      for(const t of ['head','tail']){
        L['roll_large_'+t].forEach(r=>drawArt('roll_large_'+t,r));drawArt('roll_small_'+t,L['roll_small_'+t]);
      }
      text(u.title,392,55,53,k.color,'left',177,BRUSH);
      drawArt('seal_blank',L.seal_blank);text('天',592,45,13,'#fff5ce');text('剑',592,59,13,'#fff5ce');
      for(const [n,s] of [['buy','买 入'],['sell','卖 出']]){
        drawArt(n===u.mode?'tab_active':'tab_idle',L[n]);text(s,L[n][0]+63,56,23,gold);
      }
      drawArt('close_normal',L.close); drawArt('keeper_name',L.keeper_name);
      text(key==='herbs'?'百草轩掌柜':k.npc,189,574,23,gold,'center',132);
      paragraph(now-u.msgT<3300&&u.msg?u.msg:greetings[key],189,614,288,2,19);
      drawArt('speech_flourish',L.speech_flourish);
      if(!ids.length)text(sell?'行囊中暂无可售物品':'今日货品已领完',623,335,23);
      ids.forEach((id,i)=>{
        const [x,y]=rect(i),on=id===u.sel,it=ITEM_DB[id],price=api.priceOf(id),poor=!api.maxQty(id);
        drawArt(on?'slot_selected':poor?'slot_disabled':'slot_normal',rect(i,true));
        itemIcon(id,x+45,y+40,30);
        nameFit(api.shortName(it.name),x+91,y+26,on?gold:ink);
        drawArt('currency',[x+90,y+45,16,18]);
        const extra=sell?' ×'+api.have(id):it.xs?' +'+it.xs+'赏':'';
        text((!sell&&!price&&!it.xs?'领 取':price)+extra,x+110,y+55,17,on?gold:poor?red:umber,'left',86);
      });
      if(pages>1){drawArt('track',L.track);const y=143+309*u.page/(pages-1);drawArt('thumb',[827,y,22,132]);drawArt('thumb_jade',[827,y+55,22,22]);}
      drawArt('flourish',L.flourish);drawArt('currency',L.balanceGem);
      text(S.hero.gold||0,461,636,23,umber,'left',88);
      if(cats.length>1)text((u.cat?cats[u.cat-1]:'全部')+' ▾',607,636,19,k.color,'center',86);
      else if(key==='skills')text('悬赏 '+(S.hero.xs||0),611,636,16,k.color);
      if(pages>1)text('‹     '+(u.page+1)+' / '+pages+'     ›',757,636,23,k.color,'center',148);
      else text((sell?'卖出后 ':'买入后 ')+((S.hero.gold||0)+(sell?1:-1)*pr*u.qty),753,636,17,ink,'center',157);
      if(!it)return;
      window.R827?.detail(id,...L.sheets.details);
      drawArt('dial',L.dial);itemIcon(id,1068,146,48);
      text(it.name,1068,229,32,k.color,'center',288,BRUSH);
      text(api.catOf(id)+'  ·  已有 '+api.have(id),1068,264,17,umber);
      const desc=String(it.desc||'').replace(/【[^】]*】/g,'').split('\n')[0];
      paragraph(desc,1068,294,281,it.slot?2:3,17);
      L.divider.forEach(r=>drawArt('divider',r));
      if(it.slot){
        const mem=api.members(), who=mem[u.member||0]||'hero', {cur,out}=api.deltas(who,id);
        text(api.whoName(who)+(mem.length>1?' ›':''),932,340,17,k.color,'left',99);
        text('已装备  '+(ITEM_DB[cur]?.name||'无'),1205,340,16,umber,'right',171);
        const keys=[...new Set([...out.map(x=>x[0]),...Object.keys(api.SN).filter(s=>it[s])])];
        keys.slice(0,3).forEach((s,i)=>{const a=api.eff(who,cur,s),b=api.eff(who,id,s),y=L.statY[i];
          text(api.SN[s],929,y,19,ink,'left');text(a+'  →  '+b,1061,y,20);
          text((b>a?'+':'')+(b-a),1204,y,19,b<a?red:k.color,'right');
        });
      }else{
        text(sell?'回收单价':'单价',936,390,19,ink,'left');
        text(pr+' 灵石'+(!sell&&it.xs?' ＋ '+it.xs+' 悬赏点':''),1200,390,18,umber,'right',194);
        text(!sell&&id==='bk_yt_jiutian'?'云霆专属 · 宗门全额抵扣':!sell&&id==='juan2'&&pr===120?'首册优待 · 每人限购一册':'可交易 '+mx+' 件',1068,440,18,k.color);
      }
      text('数量',934,519,21,ink,'left');drawArt('quantity',L.quantity);
      drawArt('minus_'+(u.qty>1?'normal':'disabled'),L.minus);drawArt('plus_'+(u.qty<mx?'normal':'disabled'),L.plus);
      text(u.qty,1123,519,21);text('合计',934,566,21,ink,'left');
      const xs=!sell&&(it.xs||0)*u.qty;
      text(pr*u.qty+' 灵石'+(xs?' ＋ '+xs+' 悬赏点':''),1204,566,20,mx?k.color:red,'right',210);
      drawArt('action_'+(!mx?'disabled':now-u.press<160?'pressed':'normal'),L.action);
      text(!mx?'余额不足':sell?(u.arm?.id===id&&now-u.arm.t<3500?'确认卖出':'卖 出'):!pr&&!xs?'领 取':'买 入',1068,625,26,gold,'center',240,BRUSH);
    }finally{ctx.restore();}
  }
  async function tap(u,api,p){
    if(u.skin==='r800')return armory.tap(u,api,p);
    if(hit(p,L.close))return true;
    const {ids,pages,cats}=state(u,api);
    const reset=()=>{u.sel=null;u.arm=null;u.qty=1;u.msg='';};
    if(hit(p,L.buy)||hit(p,L.sell)){u.mode=hit(p,L.buy)?'buy':'sell';u.page=u.cat=0;reset();return;}
    if(cats.length>1&&hit(p,[558,608,106,52])){u.cat=(u.cat+1)%(cats.length+1);u.page=0;reset();return;}
    if(pages>1&&(hit(p,[672,610,171,48])||hit(p,[823,136,31,450]))){
      u.page=hit(p,[823,136,31,450])?Math.round((p.y-136)/450*(pages-1)):(u.page+pages+(p.x<756?-1:1))%pages;reset();return;
    }
    const i=ids.findIndex((_,i)=>hit(p,rect(i)));
    if(i>=0){reset();u.sel=ids[i];return;}
    if(!u.sel)return;
    if(hit(p,[918,322,294,37])){u.member=((u.member||0)+1)%api.members().length;return;}
    const mx=api.maxQty(u.sel);
    if(hit(p,L.minus)||hit(p,L.plus)||hit(p,L.quantity)){
      u.qty=Math.max(1,Math.min(mx,hit(p,L.minus)?u.qty-1:hit(p,L.plus)?u.qty+1:mx));u.arm=null;return;
    }
    if(hit(p,L.action)&&mx>=u.qty)await api.trade(performance.now());
  }
  // R800 仅天剑宗兵甲坊使用。定稿以 1280×720 切片，所有物品、数值和交易状态来自当前存档。
  const armory = (() => {
    const art={}, icons={}, gold='#ffdf96', cream='#fff2d5', pale='#d9bd94', red='#ff9f83';
    const colors=['#f6ead5','#89eab7','#86ceff','#d8a5ff','#d8a5ff','#ff887c','#ffe59c'];
    const kai='"GuxingWKB","R201WK",'+FONT, title='"GuxingDF","R201MS",'+kai;

    const tabs=['全部','装备','丹药','材料'];
    const cell=i=>[37+259*(i%3),249+106*Math.floor(i/3),250,84];
    const slot=i=>[860+65*(i%6),200+55*Math.floor(i/6),53,50];

    const btnBack=[44,565,112,39],btnMode=[165,565,112,39],tipRect=[820,197,292,386];
    const load=(path)=>{
      const im=new Image();im.src=path;window.IMG_GUARD?.bump(im);return im;
    };
    function iconOf(id){
      const b=ITEM_DB[id]?.base||id;
      if(b.startsWith('g7_') || ITEM_DB[b]?.icon831)return GEAR6.icon(b);
      if(b==='m_langpi'||b==='m_shougu')return icons[b] ||= load('r406i/'+b+'.webp');
      if(!window.R490?.ids.has(b))return null;
      if(!icons[b])icons[b]=load((b.startsWith('w_')?'r531i/':'r490i/')+b+'.webp');
      return icons[b];
    }
    async function prepare(){
      await Promise.all(['sign','cabinet','pack','action','card','detail','controls','stone'].map(async name=>{
        if(art[name])return;
        const im=load(name==='stone'?'r155/spirit_stone.webp':'r800/'+name+'.webp');
        try{await im.decode();art[name]=im;}catch(e){console.warn('R800',name,e);}
      }));
      return 'r800';
    }
    function show(im,x,y,w,h){
      if(im?.naturalWidth)ctx.drawImage(im,x,y,w,h);
      else {ctx.fillStyle='#211710';ctx.fillRect(x,y,w,h);}
    }
    function sprite(x,y,w,h,X,Y,W=w,H=h){
      if(art.controls)ctx.drawImage(art.controls,x,y,w,h,X,Y,W,H);
    }
    function txt(s,x,y,z,c=cream,a='left',w=275,f=kai){
      ctx.font=(f===title?'400 ':f===kai?'500 ':'600 ')+z+'px '+f;ctx.textAlign=a;ctx.textBaseline='alphabetic';
      const m=ctx.measureText(String(s));
      ctx.save();ctx.shadowColor='#000d';ctx.shadowBlur=2;ctx.shadowOffsetY=1;
      ctx.fillStyle=c;ctx.fillText(String(s),x,Math.round(y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2),w);ctx.restore();
    }
    function line(x,y,w){ctx.fillStyle='#bd91535c';ctx.fillRect(x,y,w,1);}
    function edge(x,y,w,h,r,fill,stroke,l=1){
      ctx.beginPath();ctx.moveTo(x+r,y);
      for(const [a,b] of [[w-r,0],[w,r],[w,h-r],[w-r,h],[r,h],[0,h-r],[0,r]])ctx.lineTo(x+a,y+b);
      ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke();}
    }
    function grad(x,y,h,...c){
      const g=ctx.createLinearGradient(x,y,x,y+h);
      c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g;
    }
    function money(price,x,y,z=20,w=102){
      show(art.stone,x,y-z/2,z,z);
      txt(price,x+z+5,y,z,gold,'left',w,'"Times New Roman","R201NS",'+FONT);
    }
    const grade=id=>Math.max(0,window.GEARFUSE?.gradeOf(id)||0);
    const color=id=>colors[grade(id)]||cream;
    function icon(id,x,y,z,framed=true){
      const c=color(id),r=z/2;
      ctx.save();
      if(framed && !ITEM_DB[id]?.slot){
        const g=ctx.createRadialGradient(x,y,2,x,y,z*.72);
        g.addColorStop(0,'#171717');g.addColorStop(.65,c+'45');g.addColorStop(1,c+'ee');
        edge(x-r,y-r,z,z,5,'#100f11',null);
        edge(x-r,y-r,z,z,5,g,grad(x,y-r,z,c,'#766558',c),1.8);
        edge(x-r+2,y-r+2,z-4,z-4,4,null,c+'88');
      }
      const im=iconOf(id);
      if(im?.naturalWidth)window.R827?.slot(id,x,y,z);
      ctx.shadowColor='#000';ctx.shadowBlur=3;ctx.shadowOffsetY=2;
      if(im?.naturalWidth){
        const sword=(ITEM_DB[id].base||id).startsWith('w_'),s=z*(sword?1.05:.94);
        if(sword)ctx.filter='brightness(1.26)';
        ctx.drawImage(im,x-s/2,y-s/2,s,s);
      } else itemIcon(id,x,y,z*.41);
      ctx.restore();
    }
    function state(u,a){
      const {list}=a.shown(),pages=Math.max(1,Math.ceil(list.length/9));
      u.page=Math.min(u.page,pages-1);
      const ids=list.slice(u.page*9,u.page*9+9);
      if(!ids.includes(u.sel)){u.sel=ids[0]||null;u.qty=1;u.arm=null;}
      u.qty=Math.max(1,Math.min(u.qty,u.sel?a.maxQty(u.sel):1));
      const bag=bagIds(),group=id=>ITEM_DB[id].slot?1:bagCatOf(id)==='use'?2:3;
      if(u.sorted)bag.sort((i,j)=>group(i)-group(j)||grade(j)-grade(i)||a.catOf(i).localeCompare(a.catOf(j),'zh'));
      const items=bag.filter(id=>!u.packCat||group(id)===u.packCat);
      const count=Math.max(1,Math.ceil(items.length/42));u.packPage=Math.min(count-1,u.packPage);
      return {ids,pages,count,size:bag.length,items:items.slice(u.packPage*42,u.packPage*42+42)};
    }
    function drawPack(u,s){
      show(art.pack,834,0,446,720);
      txt(s.size+' / '+s.count*42,894,113,19,cream);
      tabs.forEach((t,i)=>{
        const x=857+77*i;
        if(i===u.packCat)sprite(113,51,66,34,x,150,69,34);
        else sprite(181,51,69,34,x,150);
        txt(t,x+34,168,17,i===u.packCat?'#fff8dc':'#e5dfd3','center');
      });
      for(let i=0;i<42;i++){
        const [x,y,w,h]=slot(i),id=s.items[i];
        sprite(0,0,53,50,x,y);
        if(!id)continue;
        if(id===u.inspect||(u.mode==='sell'&&id===u.sel))edge(x+2,y+2,w-4,h-4,7,'#ffcc6521',gold,1.6);
        icon(id,x+26,y+25,46,false);
        if(itemCount(id)>1)txt(itemCount(id),x+46,y+38,16,cream,'right',43);
      }
      if(s.count>1)txt('‹   '+(u.packPage+1)+' / '+s.count+'   ›',929,608,18,gold,'center');
      txt(u.sorted?'已整理 · 选中物品可卖出':'选中行囊物品可卖出',1239,608,16,'#c4c7bc','right',226);
      txt('灵石',907,658,21,gold,'left',53,title);
      txt((S.hero.gold||0).toLocaleString('en-US'),958,658,22,gold,'left',99);
      txt('悬赏点',1106,658,21,gold,'left',76,title);
      txt(S.hero.xs||0,1213,658,22,gold,'center',64);
    }
    function detail(u,a){
      const id=u.inspect||u.sel,it=ITEM_DB[id];if(!it)return;
      const buy=u.mode==='buy'&&!u.inspect,back=u.mode==='back'&&!u.inspect;
      show(art.detail,...tipRect);window.R827?.detail(id,...tipRect);
      icon(id,871,247,60);txt(buy?it.full:it.name,917,231,29,color(id),'left',177,title);
      txt(buy?GEAR6.TIER_CN[GEAR6.tierOf(id)]+' · '+WX5.WX[it.wx].n:a.catOf(id)+(it.slot?' · '+({weapon:it.wtype==='di'?'笛':'长剑',wrist:'腕具',armor:'防具',shoe:'足具',acc:'佩饰'}[it.slot]||'装备'):''),917,265,16,cream,'left',114);
      if(it.slot)txt(GEARFUSE.GRADES[grade(id)][0]+'装',1090,265,17,color(id),'right');
      txt(buy?'属性随机':back?'原件回购':u.inspect?'行囊物品':'卖出物品',844,312,20,gold,'left',86,title);
      txt(buy?'（仅通用词条）':'持有 '+a.have(id)+' 件',932,312,16,gold);
      if(it.slot){
        const stats=buy?a.ranges(id):Object.keys(a.SN).filter(k=>it[k]).map(k=>[k,it[k],it[k]]);
        const stat=k=>a.SN[k];
        stats.slice(0,4).forEach(([k,l,h],i)=>{
          const y=stats.length>2?338+i*(stats.length>3?18:23):346+i*32;
          txt(stat(k),845,y,17);txt((l>0?'+':'')+l+(h!==l?' ～ +'+h:''),1089,y,19,color(id),'right');
        });
        line(845,403,244);
        if(buy){
          if(stats.length===1){line(845,363,244);txt('副属性',845,380,17);txt(it.quality?'随机 '+it.quality+' 条':'无',1089,380,18,color(id),'right');}
          txt(it.quality===2?'随机两条副属性 · 两孔':it.quality===1?'随机一条副属性':'每件装备单独生成属性',845,419,16);
          txt(it.quality===2?'镶嵌孔位已开两格。':it.quality===1&&stats.length>1?'另附一条随机副属性。':'同款装备的数值也可能不同。',845,446,16);
        }else{
          const subs=it.subs||[],holes=GEARFUSE.socksOf(id);
          if(stats.length===1){line(845,363,244);txt('副属性',845,380,17);txt(subs.length?subs.length+' 条':'无',1089,380,18,color(id),'right');}
          txt(subs.join('  ·  ')||'暂无副属性',845,419,16,color(id),'left',244);
          txt('强化 +'+(S.hero.refine?.[id]||0)+(holes?'    镶嵌孔位':''),845,438,15);
          if(holes)R813.sockets(R813.holes(id),845,448,244,24);
        }
        const mem=a.members(),who=mem[u.member]||'hero',{cur}=a.deltas(who,id);
        txt(mem.length>1?a.whoName(who)+'  ›':'当前装备',845,489,16,pale,'left',99);
        txt(ITEM_DB[cur]?.name||'未装备',1089,489,18,color(cur),'right',140);
        const current=Object.keys(a.SN).filter(k=>a.eff(who,cur,k)).map(k=>stat(k)+' '+(a.eff(who,cur,k)>0?'+':'')+a.eff(who,cur,k));
        txt(current.join('    ')||'—',845,516,16,cream,'left',244);
      }else{
        const desc=String(it.desc||'').replace(/\s+/g,'');
        for(let i=0;i<6;i++)txt(desc.slice(i*14,(i+1)*14),845,349+i*27,16,cream,'left',244);
      }
      line(844,535,245);
      txt(it.lvReq?'需 '+it.lvReq+' 级':a.catOf(id),845,554,16,gold);
      if(!u.inspect){txt(back?'回购':'售价',983,554,16,pale);money(a.priceOf(id),1028,554,18,49);}
      else txt('不可出售',1088,554,17,red,'right');
    }
    function button(r,t,active){
      const [x,y,w,h]=r;
      edge(x,y+2,w,h-4,6,grad(x,y,h,...(active?['#926035','#51311e']:['#482e20','#160e0a'])),active?gold:'#a27a4d');
      edge(x+3,y+5,w-6,h-10,4,null,'#d0a26677');
      txt(t,x+w/2,y+h/2,17,active?cream:gold,'center',w-14);
    }
    function draw(u,a){
      const s=state(u,a),buy=u.mode==='buy',sell=u.mode==='sell',back=u.mode==='back',now=performance.now();
      ctx.save();
      try{
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        show(art.sign,0,0,834,195);show(art.cabinet,0,195,834,525);
        ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
        if(u.cat===0){sprite(54,0,129,42,27,196);sprite(201,93,37,31,42,201);}
        else{
          const x=27+132*u.cat;edge(x,197,128,39,6,'#ffa2432b',gold,1.5);
          sprite(201,93,37,31,42,201);
        }
        txt('全部',109,216,23,cream,'center',52,title);
        if(!buy)button([279,134,154,38],sell?'卖出 · 行囊':'回购 · 原价',false);
        s.ids.forEach((id,i)=>{
          const [x,y,w,h]=cell(i),on=id===u.sel,it=ITEM_DB[id];
          show(art.card,x,y,w,h);
          if(on){
            ctx.save();ctx.shadowColor='#ffb555';ctx.shadowBlur=8;
            edge(x+2,y+1,w-4,h-3,6,grad(x,y,h,'#f9c27160','#ac642a30','#f5b36159'),gold,2);
            edge(x+5,y+4,w-10,h-9,5,null,'#ffeaad');
            txt('✦',x+47,y+1,21,'#fffde2','center');txt('◇',x+222,y+22,23,cream,'center');txt('✓',x+222,y+22,14,cream,'center');
            ctx.restore();
          }
          icon(id,x+44,y+42,65);
          txt(it.name,x+90,y+25,24,color(id),'left',on?116:151,title);
          money(a.priceOf(id),x+89,y+60,19,88);
          if(!buy)txt('×'+(sell?a.have(id):a.ticket(id).n),x+230,y+60,17,pale,'right',56);
        });
        if(!s.ids.length)txt(u.cat?'暂无这类物品':back?'暂无可回购物品':sell?'行囊里没有可出售的物品':'暂无货品',420,397,24,pale,'center');
        button(btnBack,back?'返回买入':'回购 ('+a.returns().length+')',back);
        button(btnMode,buy?'卖出':sell?'返回买入':'卖出',sell);
        txt('◀',335,584,14,u.page?gold:'#836f5b','center');
        txt((u.page+1)+'  /  '+s.pages,396,584,19,cream,'center');
        txt('▶',457,584,14,u.page+1<s.pages?gold:'#836f5b','center');
        const msg=u.msg&&now-u.msgT<3300;
        txt(msg?u.msg:buy?'「同样的剑，火候也有差别。」':back?'按卖出时的价格取回原物。':'选择物品后在下方卖出。',791,584,16,msg&&!u.msgOk?red:pale,'right',298);
        const id=u.sel,it=ITEM_DB[id];
        if(it){
          const price=a.priceOf(id),mx=a.maxQty(id);
          txt(it.name,58,632,23,color(id),'left',130,title);txt('单价',58,665,17,pale);
          money(price,103,665,17,67);txt('数量',211,650,17,cream);
          sprite(0,89,197,41,256,630);txt(u.qty,324,650,20,cream,'center',47);
          txt(sell?'可得':'合计',495,632,17,pale);money(price*u.qty,495,665,21,67);
          ctx.save();if(!mx)ctx.globalAlpha=.65;show(art.action,587,616,210,68);ctx.restore();
          const armed=u.arm?.id===id&&now-u.arm.t<3500;
          txt(!mx?'灵石不足':sell?(armed?'确认卖出':'卖 出'):back?'回 购':'购 买',692,650,32,!mx?pale:cream,'center',155,title);
        }
        drawPack(u,s);
        if(u.tip)detail(u,a);
      }finally{ctx.restore();}
    }
    async function tap(u,a,p){
      if(hit(p,[1163,22,92,48]))return true;
      const s=state(u,a);
      const select=(id=null)=>{u.qty=1;u.arm=null;u.msg='';u.sel=id;u.tip=!!id;u.inspect=null;};
      const mode=m=>{u.mode=m;u.cat=u.page=0;select();};
      if(u.tip&&hit(p,tipRect)){
        if(p.y>472&&p.y<530&&a.members().length>1&&ITEM_DB[u.inspect||u.sel]?.slot)u.member=(u.member+1)%a.members().length;
        else {u.tip=false;u.inspect=null;}
        return;
      }
      if(p.x>=834){
        u.tip=false;u.inspect=null;u.arm=null;
        if(hit(p,[1170,146,85,42])){u.sorted=!u.sorted;u.packPage=0;return;}
        if(hit(p,[854,146,308,42])){u.packCat=Math.floor((p.x-854)/77);u.packPage=0;return;}
        if(s.count>1&&hit(p,[850,586,162,42])){u.packPage=(u.packPage+s.count+(p.x<929?-1:1))%s.count;return;}
        const id=s.items.find((id,i)=>hit(p,slot(i)));
        if(id){
          if(!a.canSell(id)){u.inspect=id;u.tip=true;u.arm=null;return;}
          mode('sell');select(id);u.page=Math.floor(a.shown().list.indexOf(id)/9);
        }
        return;
      }
      if(hit(p,btnBack)){mode(u.mode==='back'?'buy':'back');return;}
      if(hit(p,btnMode)){mode(u.mode==='sell'?'buy':'sell');return;}
      if(hit(p,[26,194,792,47])){
        u.cat=Math.floor((p.x-26)/132);
        u.page=0;select();return;
      }
      if(hit(p,[303,562,188,44])){
        const page=Math.min(s.pages-1,Math.max(0,u.page+(p.x<396?-1:1)));
        if(page!==u.page){u.page=page;select();}return;
      }
      const id=s.ids.find((id,i)=>hit(p,cell(i)));
      if(id){
        if(id===u.sel&&!u.inspect)u.tip=!u.tip;else select(id);
        return;
      }
      if(!u.sel)return;
      if(hit(p,[252,623,205,55])){
        const mx=a.maxQty(u.sel);
        u.qty=Math.max(1,Math.min(mx,p.x<300?u.qty-1:p.x<350?u.qty:p.x<394?u.qty+1:mx));u.arm=null;
        return;
      }
      if(hit(p,[587,614,212,72])){
        if(u.inspect){u.inspect=null;u.tip=false;return;}
        await a.trade(performance.now());return;
      }
      u.tip=false;u.inspect=null;
    }
    return {prepare,draw,tap};
  })();
  // R831 常规装备分档完成后再登记货签。
  window.R778={prepare,draw,tap};
})();
