// R882 · 问道录手绘部件接入（Codex R882「问道录部件精修」原寸拆件，作者审过总览）。
// 按钮、物品格、列表行、详情弹层、灵窍、进度条、五行徽章、头像框、技能树、神器名牌、出战卡、任务印章、页签分隔、空状态都换成手绘件；字仍由代码写在空白件上。
// 五行灵珠（金木水火土 1–5 级）全游戏换成 R882 手绘珠（itemIcon / 镶嵌 / 剑炉孔位）。
// 网址加 ?r882off 一键退回原来代码画的样子。任何一张图没载完，那一处自动退回旧画法。
(()=>{
'use strict';
const OFF=/[?&]r882off(?:[=&]|$)/.test(location.search);
if(OFF){window.R882={on:()=>false,off:true};return}
const C=()=>ctx;
const INS={"btn_l_disabled":[19,19,19,19],"btn_l_normal":[19,19,19,19],"btn_l_pressed":[19,19,19,19],"btn_l_primary":[19,19,19,19],"btn_m_disabled":[14,14,14,14],"btn_m_normal":[14,14,14,14],"btn_m_pressed":[14,14,14,14],"btn_m_primary":[14,14,14,14],"btn_mini_disabled":[11,11,11,11],"btn_mini_normal":[11,11,11,11],"btn_mini_pressed":[11,11,11,11],"btn_mini_primary":[11,11,11,11],"btn_s_disabled":[14,14,14,14],"btn_s_normal":[14,14,14,14],"btn_s_pressed":[14,14,14,14],"btn_s_primary":[14,14,14,14],"btn_skill_disabled":[20,20,20,20],"btn_skill_normal":[20,20,20,20],"btn_skill_pressed":[20,20,20,20],"btn_skill_primary":[20,20,20,20],"badge_blank":[4,4,4,4],"bestiary_normal":[13,13,13,13],"bestiary_selected":[24,24,24,24],"inlay_item_normal":[14,14,14,14],"inlay_item_selected":[14,14,14,14],"list_normal":[22,22,22,22],"list_selected":[22,22,22,22],"orbit_item_normal":[12,12,12,12],"orbit_item_selected":[12,12,12,12],"save_normal":[27,27,27,27],"save_selected":[27,27,27,27],"save_thumbnail":[10,10,10,10],"slot_label_normal":[4,4,4,4],"slot_label_selected":[4,4,4,4],"wardrobe_normal":[22,22,22,22],"wardrobe_selected":[22,22,22,22],"cycle_banner":[104,12,104,12],"inlay_card_normal":[27,27,27,27],"inlay_card_selected":[27,27,27,27],"inlay_row_normal":[14,14,14,14],"inlay_row_selected":[14,14,14,14],"socket_cell_normal":[10,10,10,10],"socket_cell_selected":[10,10,10,10],"tip_9":[43,43,43,43],"tip_name":[24,16,24,16],"branch_blank":[9,9,9,9],"detail_9":[28,28,28,28],"upgrade_blank":[4,4,4,4],"sq_name_normal":[9,6,9,6],"sq_name_selected":[9,6,9,6],"sq_scroll":[58,44,58,44],"lu_card_active":[46,39,46,39],"lu_card_rest":[46,39,46,39],"track_247":[7,3,7,3],"track_326":[9,5,9,5],"q_quest_detail":[26,26,26,26],"q_quest_now":[16,16,16,16],"q_quest_row_normal":[22,22,22,22],"q_quest_row_selected":[22,22,22,22],"q_scroll_thumb":[2,5,2,5],"q_scroll_track":[2,5,2,5],"q_tab_normal":[10,10,10,10],"q_tab_selected":[10,10,10,10],"tab_normal":[12,12,12,12],"tab_selected":[12,12,12,12]};
const NAMES=["arrow_left","arrow_right","badge_blank","badge_huo","badge_huo_blank","badge_jin","badge_jin_blank","badge_mu","badge_mu_blank","badge_shui","badge_shui_blank","badge_tu","badge_tu_blank","bag_blue","bag_empty","bag_focus_corners","bag_gold","bag_green","bag_normal","bag_purple","bag_selected","bag_white","bestiary_normal","bestiary_selected","branch_blank","btn_l_disabled","btn_l_normal","btn_l_pressed","btn_l_primary","btn_m_disabled","btn_m_normal","btn_m_pressed","btn_m_primary","btn_mini_disabled","btn_mini_normal","btn_mini_pressed","btn_mini_primary","btn_s_disabled","btn_s_normal","btn_s_pressed","btn_s_primary","btn_skill_disabled","btn_skill_normal","btn_skill_pressed","btn_skill_primary","cycle_banner","detail_9","divider_cloud","divider_long","divider_short","empty_boots_48","empty_boots_72","empty_bracer_48","empty_bracer_72","empty_pendant_48","empty_pendant_72","empty_quest","empty_robe_48","empty_robe_72","empty_save","empty_socket","empty_sword_48","empty_sword_72","equip_blue","equip_empty","equip_focus_corners","equip_gold","equip_green","equip_normal","equip_purple","equip_selected","equip_white","fill_cultivation","fill_hp","fill_mp","fill_rage","gem24_huo_lv1","gem24_huo_lv2","gem24_huo_lv3","gem24_huo_lv4","gem24_huo_lv5","gem24_jin_lv1","gem24_jin_lv2","gem24_jin_lv3","gem24_jin_lv4","gem24_jin_lv5","gem24_mu_lv1","gem24_mu_lv2","gem24_mu_lv3","gem24_mu_lv4","gem24_mu_lv5","gem24_shui_lv1","gem24_shui_lv2","gem24_shui_lv3","gem24_shui_lv4","gem24_shui_lv5","gem24_tu_lv1","gem24_tu_lv2","gem24_tu_lv3","gem24_tu_lv4","gem24_tu_lv5","gem46_huo_lv1","gem46_huo_lv2","gem46_huo_lv3","gem46_huo_lv4","gem46_huo_lv5","gem46_jin_lv1","gem46_jin_lv2","gem46_jin_lv3","gem46_jin_lv4","gem46_jin_lv5","gem46_mu_lv1","gem46_mu_lv2","gem46_mu_lv3","gem46_mu_lv4","gem46_mu_lv5","gem46_shui_lv1","gem46_shui_lv2","gem46_shui_lv3","gem46_shui_lv4","gem46_shui_lv5","gem46_tu_lv1","gem46_tu_lv2","gem46_tu_lv3","gem46_tu_lv4","gem46_tu_lv5","gemlv_blank","gemlv_lv1","gemlv_lv2","gemlv_lv3","gemlv_lv4","gemlv_lv5","inlay_card_normal","inlay_card_selected","inlay_empty","inlay_item_normal","inlay_item_selected","inlay_row_normal","inlay_row_selected","inlay_sealed","inlay_selected","inlay_set","list_normal","list_selected","lu_card_active","lu_card_rest","lu_follow_off","lu_follow_on","lu_portrait_normal","lu_portrait_selected","max_blank","node_normal","node_selected","orbit_item_normal","orbit_item_selected","portrait_normal","portrait_selected","q_quest_detail","q_quest_now","q_quest_row_normal","q_quest_row_selected","q_scroll_thumb","q_scroll_track","q_seal_accept_24","q_seal_accept_30","q_seal_accept_blank_24","q_seal_accept_blank_30","q_seal_main_24","q_seal_main_30","q_seal_main_blank_24","q_seal_main_blank_30","q_seal_turnin_24","q_seal_turnin_30","q_seal_turnin_blank_24","q_seal_turnin_blank_30","q_tab_normal","q_tab_selected","save_normal","save_selected","save_thumbnail","skill_wood","slot_label_normal","slot_label_selected","socket_cell_normal","socket_cell_selected","socket_empty","socket_sealed","socket_selected","socket_set","sq_focus","sq_name_normal","sq_name_selected","sq_scroll","star_dim","star_lit","tab_normal","tab_selected","tip_9","tip_name","track_247","track_326","upgrade_blank","wardrobe_normal","wardrobe_selected"];
const IM={};let pre=false;
function img(k){
 let im=IM[k];
 if(!im){im=IM[k]=new Image();im.src='r882/'+k+'.webp?v=1';try{window.IMG_GUARD?.bump(im)}catch(e){}}
 return im.complete&&im.naturalWidth?im:null
}
function preload(){if(pre)return;pre=true;for(const k of NAMES)img(k)}
function draw(k,x,y,w,h){
 const im=img(k);if(!im)return false;
 C().drawImage(im,x,y,w??im.width,h??im.height);return true
}
function center(k,x,y,w,h){const im=img(k);if(!im)return false;w=w??im.width;h=h??im.height;C().drawImage(im,x-w/2,y-h/2,w,h);return true}
function nine(k,x,y,w,h){
 const im=img(k);if(!im)return false;
 const I=INS[k],W0=im.width,H0=im.height,c=C();
 if(!I||(Math.abs(w-W0)<.5&&Math.abs(h-H0)<.5)){c.drawImage(im,x,y,w,h);return true}
 const s=Math.min(1,w/(I[0]+I[2]+1),h/(I[1]+I[3]+1));
 const [l,t,r,b]=I,dl=l*s,dt=t*s,dr=r*s,db=b*s;
 const sx=[0,l,W0-r,W0],sy=[0,t,H0-b,H0],dx=[x,x+dl,x+w-dr,x+w],dy=[y,y+dt,y+h-db,y+h];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const sw=sx[i+1]-sx[i],sh=sy[j+1]-sy[j],dw=dx[i+1]-dx[i],dh=dy[j+1]-dy[j];
  if(sw>0&&sh>0&&dw>0&&dh>0)c.drawImage(im,sx[i],sy[j],sw,sh,dx[i],dy[j],dw,dh)
 }
 return true
}
// 分隔线：两端云头和中间菱点保持原样，只拉长两段细线
const HL={divider_long:[46,16],divider_short:[16,12],divider_cloud:[44,16]};
function hline(k,x,y,w){
 const im=img(k);if(!im)return false;
 const [E,M]=HL[k]||[20,10],W0=im.width,H0=im.height,c=C(),y0=y-H0/2;
 if(w<2*E+M+4){c.drawImage(im,x,y0,w,H0);return true}
 const m0=W0/2-M/2,dm=x+w/2-M/2;
 c.drawImage(im,0,0,E,H0,x,y0,E,H0);
 c.drawImage(im,E,0,m0-E,H0,x+E,y0,dm-x-E,H0);
 c.drawImage(im,m0,0,M,H0,dm,y0,M,H0);
 c.drawImage(im,m0+M,0,W0-E-m0-M,H0,dm+M,y0,x+w-E-dm-M,H0);
 c.drawImage(im,W0-E,0,E,H0,x+w-E,y0,E,H0);
 return true
}
const KAI='"GuxingWKB","R201WK",'+(typeof FONT==='string'?FONT:'serif');
const TEXT={primary:'#2c1907',normal:'#f2d391',pressed:'#e8c47c',disabled:'#9a8a72'};
function label(t,x,y,z,col,w){
 const c=C();if(c===ctx&&GX_TOUCH&&SCALE<.75)z=Math.max(z,10.05/SCALE/(c.getTransform().a*W/cv.width));c.save();c.font='600 '+z+'px '+KAI;c.textAlign='center';c.textBaseline='middle';
 c.fillStyle=col;if(col!==TEXT.primary){c.shadowColor='#0a0300';c.shadowOffsetY=1;c.shadowBlur=2}
 c.fillText(String(t),x,y+1,w);c.restore()
}
// 按钮：state = normal / pressed / primary / disabled；尺寸按高宽挑大、中、小、迷你
function btn(x,y,w,h,t,state='normal',o={}){
 preload();
 const size=o.size||(h>=46?'l':(h<=34&&w<=46)?'mini':w<=92?'s':'m');
 const k='btn_'+size+'_'+state;
 if(!img(k))return false;
 nine(k,x,y,w,h);
 if(t!=null&&t!=='')label(t,x+w/2,y+h/2,o.z||Math.min(21,Math.round(h*.45)),o.col||TEXT[state],w-16);
 return true
}
function bar(kind,x,y,w,h,ratio){
 const big=kind==='exp'||kind==='rage',tk=big?'track_326':'track_247',fk={hp:'fill_hp',mp:'fill_mp',exp:'fill_cultivation',rage:'fill_rage'}[kind];
 const T=img(tk),F=img(fk);if(!T||!F)return false;
 nine(tk,x,y,w,h);
 const [ex,ey,ew,eh]=big?[9,2,308,8]:[7,2,233,4],kx=w/T.width,ky=h/T.height,r=Math.max(0,Math.min(1,ratio||0));
 if(r>0)C().drawImage(F,ex,ey,ew*r,eh,x+ex*kx,y+ey*ky,ew*r*kx,eh*ky);
 return true
}
const QN=['white','green','blue','purple','purple','gold','gold'];
function quality(id){
 if(!id||!ITEM_DB[id]?.slot)return null;
 let g=-1;try{g=window.R827?.grade?R827.grade(id):GEARFUSE.gradeOf(id)}catch(e){}
 return QN[g]||null
}
const EL=['jin','mu','shui','huo','tu'];
function gemOf(id,tok){
 if(tok&&String(tok).startsWith('m:'))return null;
 const it=ITEM_DB[id];if(!it||!EL.includes(it.gem))return null;
 return {el:it.gem,lv:Math.max(1,Math.min(5,it.glv||1))}
}
// 灵珠：46 像素珠用于物品格，24 像素用于小孔；等级角标放在珠子左上角外侧
function gem(g,x,y,size,badge){
 const k=(size<=30?'gem24_':'gem46_')+g.el+'_lv'+g.lv,im=img(k);if(!im)return false;
 const c=C();c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(im,x-size/2,y-size/2,size,size);
 if(badge){const b=Math.max(12,16*size/46),o=9*size/46;draw('gemlv_lv'+g.lv,x-size/2-o+1,y-size/2-o+1,b,b)}
 c.restore();return true
}
const on=()=>{preload();return !!img('btn_m_normal')};
window.R882={on,off:false,img,draw,center,nine,hline,btn,bar,label,quality,gemOf,gem,KAI,TEXT,preload};

// ---------- 五行灵珠图标：全游戏换手绘珠 ----------
if(typeof itemIcon==='function'){
 const prev=itemIcon;
 itemIcon=function(id,x,y,r){
  const g=gemOf(id);
  if(g&&gem(g,x,y,Math.round(1.84*r),r>=13))return;
  return prev.apply(this,arguments)
 };
}
if(window.R815){
 const inlay0=R815.inlay,mini0=R815.mini;
 R815.inlay=function(id,tok,x,y,r,compact){const g=gemOf(id,tok);if(g&&gem(g,x,y,Math.round(1.9*r),compact||r>=16))return;return inlay0.apply(this,arguments)};
 R815.mini=function(id,tok,x,y,r){const g=gemOf(id,tok);if(g&&gem(g,x,y,Math.round(2.1*r),false))return true;return mini0.apply(this,arguments)};
}
if(window.R370_ICON){
 const book0=R370_ICON,cache=new Map();
 window.R370_ICON=function(id){
  const g=gemOf(id),im=g&&img('gem46_'+g.el+'_lv'+g.lv),lv=g&&img('gemlv_lv'+g.lv);
  if(!im)return book0.apply(this,arguments);
  if(!cache.has(id)){const t=document.createElement('canvas');t.width=t.height=96;const c=t.getContext('2d');c.drawImage(im,8,8,84,84);if(lv)c.drawImage(lv,0,0,28,28);cache.set(id,t)}
  return cache.get(id)
 };
}
// ---------- 装备详情：剑炉孔位换铜托小格 ----------
if(window.R813?.sockets){
 const sock0=R813.sockets;
 R813.sockets=function(list,x,y,width,h=30){
  if(!img('socket_cell_normal')||!img('socket_empty'))return sock0.apply(this,arguments);
  const gap=5,w=(width-(list.length-1)*gap)/list.length,c=C();
  c.save();
  list.forEach((v,i)=>{
   const left=x+i*(w+gap),cy=y+h/2,s=Math.min(28,h-2);
   nine(v?'socket_cell_selected':'socket_cell_normal',left,y,w,h);
   center(v?'socket_set':'socket_empty',left+s/2+3,cy,s,s);
   if(v){const g=gemOf(v.gid,v.tok);if(!(g&&gem(g,left+s/2+3,cy,s-6,false)))R815.inlay(v.gid,v.tok,left+s/2+3,cy,(s-8)/2,true)}
   const compact=w<120,name=v&&compact&&ITEM_DB[v.gid]?.gem?v.name.split(/[（·]/)[0].trim():v?.name;
   c.fillStyle=v?'#f0d090':'#b8a283';c.textAlign='center';c.textBaseline='middle';
   c.font='600 '+(compact?12:14)+'px '+KAI;
   c.fillText(v?name:'可镶嵌',left+(w+s+4)/2,cy+1,w-s-10)
  });
  c.restore()
 };
}
// ---------- 问道录装备详情弹层：一层 tip_9；按钮用 R882 按钮 ----------
if(window.R833){
 const frame0=R833.tipFrame,button0=R833.tipButton;
 R833.tipFrame=function(x,y,w,h){if(nine('tip_9',x,y,w,h))return;return frame0.apply(this,arguments)};
 R833.tipButton=function(b){const {x,y,w,h}=b.r;if(btn(x,y,w,h,b.label,b.label==='关闭'?'normal':'primary'))return;return button0.apply(this,arguments)};
}
})();
