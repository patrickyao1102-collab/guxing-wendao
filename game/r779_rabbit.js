// 青竹小院 · 第一剑。三处用已有摆件，不占主线任务栏。
(() => {
  const court = 'qingzhu_court', npcs = TMAPS[court]?.npcs;
  const [rabbit, bench, table] = ['月兔石雕','雕刻台','池边石桌'].map(name => npcs?.find(n=>n.name===name));
  if (!rabbit || !bench || !table) return;
  const flags = () => S.flags || {};
  const open = () => !!(flags().ch1_free || flags().ch1_after || flags().ch2_roam || flags().ch2_hall);
  const withYun = () => S.party?.includes('yunting') && world.followers?.some(a=>
    a.key==='w_yunting' && !a.hidden && a.alpha!==0 && Math.hypot(a.x-world.player.x,a.y-world.player.y)<320);
  const word = f => f.r779_cut === 1 ? '百发百中' : '明日再练';
  function remember(key,value) {
    flags()[key]=value;
    if(typeof saveGame==='function')saveGame();
  }
  const look = rabbit.talk, carve = bench.talk, original = table.talk;
  rabbit.talk = async function(a) {
    const f=flags();
    if(!open()) return look.call(this,a);
    if(f.r779_seat) return narrate('石兔依旧缺着左耳。隔着一丛竹子，池边多了只小的。');
    if(f.r779_cut) return narrate('大兔子守着竹篱。小的呢？搁到池边的石桌上试试。');
    if(f.r779_ear) return narrate('石兔脚边那块青石，和北边雕刻台上的是同一种。');
    await look.call(this,a);
    await narrate('药杵底下压着一小块青石。翻过来，歪歪扭扭刻了个「一」字。');
    if(await choose('缺耳的月兔',['拿去北边的雕刻台比一比','先放回去'])!==0)return;
    remember('r779_ear',1);
    // 玩家明确选择前往时，沿用地图本身的点击寻路。之后仍能用方向键打断。
    setTimeout(()=>{
      if(world.mapName!==court || world.locked || S.menu || dialog || choice || battle || flags()!==f)return;
      const a=world.actors.find(o=>o.npc===bench);
      if(a)goInteract({type:'npc',a});
    },120);
  };
  bench.talk = async function(a) {
    const f=flags();
    if(!f.r779_ear)return carve.call(this,a);
    if(f.r779_cut)return narrate(f.r779_seat?'刻刀擦得干干净净，旁边还剩一小撮石粉。':'刻好了。把小石兔摆到东南边的池边石桌去。');
    await narrate('青石搁进台角的小凹槽，正合适。连起来一看，底下是几个小字。');
    await narrate('「叶孤星，七岁。点中第一剑。留着，不许补。」');
    await say('叶孤星·笑','我说这耳朵怎么十来年没人给补上。');
    await say('星旋','（敢情你还打算立块碑？）');
    await say('叶孤星·坏笑','碑就免了。刻只小的，给它作个伴。');
    const i=await choose('小石兔底下刻什么？',['百发百中','明日再练','再想想']);
    if(i!==0 && i!==1)return;
    await narrate('他将旧石片嵌回台角，另挑了块边角料。刻到左耳，刀尖一转，特意留了个小豁口。');
    remember('r779_cut',i+1);
    toast('把小石兔摆到右下方的石桌上',2800);
  };
  table.talk = async function() {
    const f=flags();
    if(!f.r779_cut){
      if(f.r779_ear)return narrate('空着的竹椅上落了两片叶子。池子西北边的雕刻台上，好像有个眼熟的凹槽。');
      for(const t of original) await say('',t);
      return;
    }
    if(!f.r779_seat){
      await narrate('小石兔往桌上一搁，正好压住一张总被风吹跑的剑谱。底下刻着「'+word(f)+'」。');
      await say('叶孤星·笑','这下好了。往后我练剑，你替我按着这一页。');
      if(!withYun())await narrate('叶孤星把对面的竹椅也擦了一遍。');
      partyRest();
      remember('r779_seat',1);
      toast('在池边歇了一会儿，气血和灵力已回满',2600);
    }else if(f.r779_tea || !withYun()){
      return narrate('小石兔压着剑谱，底下是「'+word(f)+'」。'+(f.r779_tea?'两把竹椅挨着桌沿，第三把还搁在竹荫里。':'对面的椅子上没落一片叶子。'));
    }
    if(!f.r779_tea && withYun()){
      await narrate('云霆翻过小石兔，看了看底下的字。');
      if(f.r779_cut===1){
        await say('云霆','百发百中？');
        await say('叶孤星·坏笑','我就朝它出过一剑。你说中没中？');
        await say('云霆','……中了。');
      }else{
        await say('云霆','明日几时？');
        await say('叶孤星·思','什么几时？');
        await say('云霆','练剑。');
      }
      await narrate('他拉过对面的竹椅，坐了下来，把剑谱转了半圈。');
      await say('云霆','这一式，你再比一遍。');
      await say('星旋','（看，有人坐了吧。）');
      remember('r779_tea',1);
    }
  };

  function hint(){
    const f=flags();
    if(!open() || f.r779_tea || (f.r779_seat&&!withYun()))return;
    if(!f.r779_ear)return [rabbit,'缺耳的月兔',146];
    if(!f.r779_cut)return [bench,'雕刻台',137];
    return [table,f.r779_seat?'池边小坐':'摆上小石兔',152];
  }
  function tag(){
    if(world.mapName!==court || world.locked || !S.hud || S.menu || battle || dialog || choice)return;
    const h=hint();if(!h)return;
    const a=world.actors.find(o=>o.npc===h[0]);if(!a)return;
    const z=VZ(), w=(h[1].length*18+52)/z;
    return {a,s:h[1],x:a.x-w/2,y:a.y-h[2],w,h:34/z};
  }
  const pick=pickInteract;
  pickInteract=function(x,y){
    const r=tag();
    if(r&&x>=r.x&&x<=r.x+r.w&&y>=r.y-5&&y<=r.y+r.h+5)return {type:'npc',a:r.a};
    return pick.apply(this,arguments);
  };
  window.R779Court={
    // 跟石桌一起排序，复用小院原有石兔贴图，无额外碰撞。
    place(T,items){
      if(!flags().r779_seat)return;
      const t=T.objs.find(o=>o.id==='stone_tea_table'),r=T.objs.find(o=>o.id==='stone_moon_rabbit_r32');
      if(t&&r)items.push({y:t.sy+1,o:{bk:true,img:r.img,x:t.x+21,y:t.y-26,w:29,h:42,sy:t.sy+1}});
    },
    draw(){
      const r=tag();if(!r)return;
      ctx.save();ctx.translate(r.x,r.y);ctx.scale(1/VZ(),1/VZ());
      roundRect(0,0,r.w*VZ(),34,15);ctx.fillStyle='rgba(28,39,38,.9)';ctx.fill();
      ctx.lineWidth=1.4;ctx.strokeStyle='#d6b879';ctx.stroke();
      ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#ffcf68';ctx.font='bold 22px '+FONT;ctx.fillText('!',13,18);
      ctx.fillStyle='#fff2cd';ctx.font='600 18px '+FONT;ctx.fillText(r.s,30,18);ctx.restore();
    }
  };
})();
