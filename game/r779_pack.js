// R779 行囊。白玉、玄青共用原页签与点击几何，线装册继续用专属布局。
(() => {
  const active=()=>window.R201_BAG?.ready()&&!window.R380_BOOK?.on;
  const med=id=>['p_small','p_big','p_mp'].includes(id) && ITEM_DB[id]?.use==='heal';
  function label(t,x,y,size,color,align='left',max=900,face=FONT){
    ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.font='600 '+size+'px '+face;
    ctx.fillText(String(t),x,y,max);
  }
  function rule(x,y,w){
    ctx.save();ctx.fillStyle=UI.line;ctx.globalAlpha*=.65;ctx.fillRect(x,y,w,1);ctx.restore();
  }
  const tone=()=>window.BAG_DARK?{jade:'#9bdab8',red:'#ffb598',blue:'#9bd7ed'}:{jade:'#236958',red:'#963635',blue:'#28588b'};
  function heal(id,mi){
    const d=ITEM_DB[id];
    return [Math.max(0,Math.min(d.hp||0,mi.maxhp-mi.hp)),Math.max(0,Math.min(d.mp||0,mi.maxmp-mi.mp))];
  }
  function bag(B,L){
    const m=S.menu,ids=bagIds(),cells=bagCells(L),d=ITEM_DB[m.sel],ink=tone();
    ctx.save();
    for(const r of bagTabs(L)){
      const on=(m.bagCat||'all')===r.k,n=r.k==='all'?ids.length:ids.filter(id=>bagCatOf(id)===r.k).length;
      R201_BAG.nine(on?'chip_s':'chip_n',r.x,r.y-2,r.w,r.h+4);
      label(r.n+(n?' '+n:''),r.x+r.w/2,r.y+19,17,on?'#fff6da':n?UI.text:UI.dim,'center',r.w-10);
    }
    const pages=bagPages(),page=Math.max(0,Math.min(m.bagPage||0,pages-1)),pager=bagPager(L);
    if(pages>1){
      for(const [r,str,enabled] of [[pager.prev,'上页',page>0],[pager.next,'下页',page<pages-1]]){
        ctx.save();ctx.globalAlpha=enabled?1:.45;
        R201_BAG.nine('chip_n',r.x,r.y,r.w,r.h);label(str,r.x+r.w/2,r.y+18,17,UI.text,'center');ctx.restore();
      }
      label((page+1)+' / '+pages,pager.prev.x+119,pager.prev.y+18,18,UI.sub,'center');
    }
    if(!cells.length)label(ids.length?'这一类还没有物品':'行囊空空如也',B.x+B.w/2,B.y+195,24,UI.sub,'center');
    for(const c of cells){
      const sel=c.id===m.sel,it=ITEM_DB[c.id];
      R201_BAG.nine(sel?'item_card_9_s':'item_card_9_n',c.x,c.y,c.w,c.h);
      itemIcon(c.id,c.x+36,c.y+c.h/2,25);
      const name=it.name.replace(/^《(.+)》$/,'$1'),sz=name.length>5?16:19;
      label(name,c.x+68,c.y+33,sz,sel?UI.gold2:UI.text,'left',c.w-80);
      const ref=it.slot&&S.hero.refine?.[c.id];
      label('× '+itemCount(c.id),c.x+68,c.y+63,18,UI.sub);
      if(ref&&!/\+\d+\s*$/.test(name))label('+'+ref,c.x+c.w-18,c.y+63,17,ink.jade,'right');
    }
    const y=B.y+362,mi=memberInfo(m.who);
    rule(B.x+12,y,B.w-24);
    if(!d||!cells.some(c=>c.id===m.sel)){
      label(mi.name,B.x+28,y+47,30,UI.title,'left',180,BRUSH);
      label('气血  '+mi.hp+' / '+mi.maxhp,B.x+205,y+46,20,ink.red);
      label('灵力  '+mi.mp+' / '+mi.maxmp,B.x+446,y+46,20,ink.blue);
      label(cells.length?'点物品查看详情。选好丹药后，点头像可切换服用人。':'点上方「全部」查看其他物品。',B.x+28,y+99,18,UI.sub);
    }else{
      const u=useBtn(L),x=B.x+105;
      itemIcon(m.sel,B.x+54,y+73,36);
      label(d.name,x,y+37,29,UI.title,'left',390,BRUSH);
      if(u && med(m.sel)){
        const [hp,mp]=heal(m.sel,mi),ok=hp+mp>0;
        label('给 '+mi.name+'   ·   点上方头像切换',x+256,y+37,17,UI.sub);
        for(const [i,title,v,max,plus,col] of [[0,'气血',mi.hp,mi.maxhp,hp,ink.red],[1,'灵力',mi.mp,mi.maxmp,mp,ink.blue]]){
          const X=x+i*343;
          label(title,X,y+83,19,col);label(v+' → '+(v+plus)+' / '+max,X+58,y+83,20,UI.text);
          if(plus)label('+'+plus,X+306,y+83,18,ink.jade,'right');
        }
        label(ok?'服用后剩 '+(itemCount(m.sel)-1)+' 颗':(d.hp?'气血和灵力已满':'灵力已满')+'，不消耗丹药',x,y+123,17,ok?UI.sub:ink.jade);
        if(ok)sealText('使用',u.x,u.y,u.w,u.h,true);
        else {R201_BAG.nine('chip_n',u.x,u.y,u.w,u.h);label('已满',u.x+u.w/2,u.y+u.h/2,21,UI.sub,'center');}
      }else{
        const text=(d.desc||'')+(d.slot?'　'+statText(d):''),width=(u?u.x:B.x+B.w)-x-24;
        ctx.font='600 17px '+FONT;
        const lines=wrapText(text,width);
        for(const [i,line] of lines.slice(0,3).entries())label(line+(i===2&&lines.length>3?'…':''),x,y+74+i*26,17,UI.text,'left',width);
        if(u)sealText('使用',u.x,u.y,u.w,u.h,true);
      }
    }
    ctx.restore();
  }
  // 只拦没有实际回复的三种普通丹药。食补、任务物品、技能书用原分支。
  const use=useItemOn;
  useItemOn=function(id,who){
    if(!med(id)||!itemCount(id))return use.apply(this,arguments);
    const mi=memberInfo(who||'hero'),[hp,mp]=heal(id,mi);
    if(hp+mp===0)toast(mi.name+(ITEM_DB[id].hp?'气血和灵力已满':'灵力已满'),1500);
    else{
      use.call(this,id,who||'hero');
      toast(mi.name+'  '+[hp?'气血 +'+hp:'',mp?'灵力 +'+mp:''].filter(Boolean).join('　'),1250);
    }
    if(S.menu&&S.toast)S.toast.inBag=!active()||!S.menu.sel;
  };
  const medicineRect=B=>({x:B.x+452,y:B.y+17,w:130,h:49});
  const slots=B=>EQ_SLOTS().map(([s,name],i)=>({
    s,name,x:B.x+22+i*114,y:B.y+312,w:108,h:130
  }));
  function status(B,mi,bio){
    const x=B.x+26,y=B.y,btn=medicineRect(B);
    ctx.save();
    label(mi.name,x,y+44,52,UI.title,'left',190,BRUSH);
    label(mi.lv+' 级  ·  '+mi.realm,x+190,y+49,21,UI.gold2,'left',217);
    R201_BAG.nine('chip_n',btn.x,btn.y,btn.w,btn.h);
    label('选用丹药',btn.x+65,btn.y+25,20,UI.gold2,'center');
    const third=mi.ally?['怒气',allyState(mi.k).rage||0,100,UI.exp]:['修为',mi.exp,mi.need,UI.exp];
    const rows=[['气血',mi.hp,mi.maxhp,UI.hp],['灵力',mi.mp,mi.maxmp,UI.mp],third];
    rows.forEach(([name,v,max,col],i)=>{
      const cy=y+102+i*38;
      label(name,x,cy,19,UI.sub);
      bar(x+62,cy-9,321,18,v/Math.max(max,1),col);
      label(Math.floor(v)+' / '+max,x+549,cy,20,UI.text,'right',154);
    });
    rule(x,y+205,550);
    [['攻击',mi.atk],['防御',mi.def],['身法',mi.spd]].forEach(([name,v],i)=>{
      const X=x+i*192;
      label(name,X,y+237,19,UI.sub);
      label(v,X+76,y+237,29,UI.title,'left',82);
    });
    rule(x,y+265,550);
    label('随身装备',x,y+290,21,UI.gold2);
    label('点部位换装',x+550,y+290,17,UI.sub,'right');
    const eq=mi.ally?allyEqOf(mi.k):S.hero.equip;
    for(const r of slots(B)){
      const id=eq?.[r.s],item=ITEM_DB[id],cx=r.x+r.w/2,n=S.hero.refine?.[id]||0;
      ctx.save();if(!item)ctx.globalAlpha=.58;
      R201_BAG.nine('item_card_9_n',r.x,r.y,r.w,r.h);ctx.restore();
      const name=item?.name?.split('·')[0]||'未装备';
      const rank=n&&!/\+\d+\s*$/.test(name)?' +'+n:'';
      label(r.name+rank,cx,r.y+21,17,UI.sub,'center',r.w-12);
      if(item){
        itemIcon(id,cx,r.y+63,26);
      }else label('＋',cx,r.y+64,28,UI.gold2,'center');
      label(name,cx,r.y+106,17,item?UI.text:UI.dim,'center',r.w-17);
    }
    if(bio){
      ctx.font='600 16px '+FONT;
      const lines=wrapText(bio,558);
      lines.slice(0,2).forEach((s,i)=>label(s,x,y+465+i*23,16,UI.sub,'left',558));
    }else{
      const need=mi.need-mi.exp;
      if(Number.isFinite(need)&&need>0)label('距下一级还差 '+need+' 修为',x,y+477,18,UI.sub);
      const count=slots(B).filter(r=>eq?.[r.s]).length;
      label('已装备 '+count+' / '+EQ_SLOTS().length,x+551,y+477,18,UI.gold2,'right');
    }
    ctx.restore();
  }
  function statusTap(m,t){
    const B=menuLayout().body;
    if(inR(t,medicineRect(B))){
      // 只定位到可用的药，不替玩家消耗。缺灵优先回灵丹，小伤优先回春丹。
      const mi=memberInfo(m.who);
      const prefer=mi.hp===mi.maxhp?['p_mp','p_small','p_big']:
        mi.maxhp-mi.hp>90?['p_big','p_small','p_mp']:['p_small','p_big','p_mp'];
      m.tab=2;m.bagCat='use';m.bagPage=0;
      const list=bagFiltered();
      m.sel=prefer.find(id=>list.includes(id)&&heal(id,mi).some(n=>n>0))||null;
      if(m.sel)m.bagPage=Math.floor(list.indexOf(m.sel)/15);
    }else{
      const slot=slots(B).find(r=>inR(t,r));if(!slot)return false;
      m.tab=1;m.eqSlot=slot.s;m.eqPick=null;m.eqInfo=null;m.eqScroll=0;m.sel=null;
    }
    consumeTap();playSnd('ui_click');return true;
  }
  const update=menuUpdate;
  menuUpdate=function(){
    const m=S.menu,t=input.tapped;
    if(!m||m.savePage||!t||t.key||choice||dialog||window.GEAR_TIP?.isOpen())return update.apply(this,arguments);
    if(m.tab===0&&active()&&statusTap(m,t))return;
    if(m.tab!==2)return update.apply(this,arguments);
    const id=m.sel,page=m.bagPage||0,cat=m.bagCat,who=m.who;
    const result=update.apply(this,arguments);
    if(S.menu===m&&m.tab===2&&!m.savePage){
      m.bagPage=Math.min(m.bagPage||0,bagPages()-1);
      if(page!==m.bagPage||cat!==m.bagCat)m.sel=null;
      else if(who!==m.who&&med(id)&&itemCount(id))m.sel=id;
    }
    return result;
  };
  window.R779Pack={active,bag,status};
})();
