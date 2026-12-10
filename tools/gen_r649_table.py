# R649：生成 game/r649_perf.js 里的 OWN 表（脚本 → 用到它的地图），直接写回 r649_perf.js 的 /*OWN*/…/*END*/ 之间。
# 用法：python3 tools/gen_r649_table.py [maps.json]
#   maps.json = 全部地图名（测试页控制台 copy(JSON.stringify(Object.keys(TMAPS)))）；不给就用下面 12-09 导出的 214 张。
# 规则：只看脚本源码里写到的地图名 / 地图名前缀；写到 1～12 张图、没登记 PRELOAD、不在 EXCLUDE 里的，算「地图专属模块」，开局不下它的图。
import re, os, json, sys
GAME = '/home/claude/guxing-wendao/game'
MAPS_1209 = ["dh_fang", "dh_fang_in", "dh_han", "dh_han_in", "dh_song", "dh_song_in", "dh_tang", "dh_tang_in", "dh_xie", "dh_xie_in", "dh_zheng", "dh_zheng_in", "dx_east", "dx_home", "dx_home_old", "dx_kitchen", "dx_mainroom", "hf_camp", "hf_valley", "lin_court", "lin_forest", "lin_guest_east", "lin_guest_west", "lin_guest_xue", "lin_manor", "lin_servants", "lin_service", "lin_study", "lin_teahouse", "lin_yi_room", "ly_cave", "ly_midnorth", "ly_ridge", "ly_valley", "m_cy_bedroom", "m_cy_council", "m_cy_gate", "m_cy_guest", "m_cy_guiying", "m_cy_kitchen", "m_cy_manor", "m_cy_north", "m_cy_study", "m_nw_creek", "m_nw_falls", "m_nw_glade", "m_nw_passage", "m_nw_spring", "m_nw_stones", "m_nw_temple", "m_xx_b1", "m_xx_b2", "m_yy_tiger", "m_yy_verge", "ml_archive", "ml_cellar", "ml_huapo", "ml_jail", "ml_morgue", "ml_secret", "ml_yamen", "qingzhu_bamboo", "qingzhu_court", "qingzhu_garden", "qingzhu_garden2", "qingzhu_garden2_watch_room", "qingzhu_kitchen", "qingzhu_room_afu", "qingzhu_room_qinghe", "qingzhu_room_xiaotao", "qingzhu_stairs", "qingzhu_steward_room", "qingzhu_upper_pavilion", "qy_changle", "qy_changle_2f", "qy_chehome", "qy_chehome_old", "qy_defense", "qy_escape", "qy_grocery", "qy_herb", "qy_home_chen", "qy_home_li", "qy_home_sun", "qy_home_wang", "qy_house", "qy_inn", "qy_inn_room_a", "qy_inn_room_b", "qy_inn_s1", "qy_inn_s2", "qy_inn_s3", "qy_rescue", "qy_shelter", "qy_smith", "qy_tavern", "qy_tea", "qy_town", "qy_treasure", "qy_yicui", "qy_yicui_2f", "r634_study", "r635_hall", "scale_test_A", "scale_test_B", "scale_test_C", "seal_field", "tj_forbidden", "tj_front", "tj_hall", "tj_houshan", "tj_library", "tj_luoxing", "tj_market", "tj_room", "tj_scripture", "tj_shanmen", "tj_xiashan", "tj_yj_b", "tj_yj_c", "tj_yunjie", "wyt2_4", "wyt2_5", "wyt2_6", "wyt2_7", "wyt2_8", "wyt2_9", "wyt3_1", "wyt3_2", "wyt3_3", "wyt3_4", "wyt3_5", "wyt3_A", "wyt3_B", "wyt4_1", "wyt4_2", "wyt4_3", "wyt4_4", "wyt4_5", "wyt4_A", "wyt4_B", "wyt5_1", "wyt5_2", "wyt5_3", "wyt5_4", "wyt5_5", "wyt5_A", "wyt5_B", "wyt6_1", "wyt6_2", "wyt6_3", "wyt6_4", "wyt6_5", "wyt6_A", "wyt6_B", "wyt_base", "wyt_f1", "wyt_f1a", "wyt_f1b", "wyt_f1c", "wyt_f2", "wyt_f2a", "wyt_f2b", "wyt_f2c", "wyt_f3a", "wyt_f3b", "wyt_f3c", "wyt_f4a", "wyt_f4b", "wyt_f4c", "wyt_f5a", "wyt_f5b", "wyt_f5c", "wyt_f6a", "wyt_f6b", "wyt_f6c", "xt_auction", "xt_auction_vip", "xt_caifeng", "xt_chengyi", "xt_city", "xt_danxia", "xt_dyeyard", "xt_home_feng", "xt_home_he", "xt_home_liang", "xt_home_liu", "xt_home_luo", "xt_home_qian", "xt_home_shen", "xt_home_song", "xt_home_xu", "xt_home_zheng", "xt_home_zhou", "xt_inn_corr", "xt_inn_hall", "xt_inn_room1", "xt_inn_room2", "xt_inn_room3", "xt_inn_room4", "xt_manor", "xt_manor_hall", "xt_manor_recovery", "xt_manor_treasury", "xt_road", "xt_sect_court", "xt_sect_hall", "xt_sect_rest", "xt_teahouse", "xt_teahouse_2f", "xt_wanbao", "xt_wanbao_store", "xt_wanbao_vip", "xt_yanzhi"]
maps = sorted(json.load(open(sys.argv[1])) if len(sys.argv) > 1 else MAPS_1209)
html = open(os.path.join(GAME, 'index.html'), encoding='utf-8').read()
srcs = re.findall(r'<script src="([^"?]+)', html)
# 界面 / 战斗 / 全局玩法：虽然源码里提到几张地图，图却到处要用 → 不收
EXCLUDE = {'r379_world.js', 'r382_wuxing.js', 'r370_core.js', 'r370_ui.js', 'r394_forge.js', 'r138_pokong.js', 'r103_world.js', 'r105_crane.js', 'mount.js',
           'r467_gearfuse.js', 'r230_search.js', 'r187_savepage.js', 'r393_wxjing.js', 'r400_craft.js', 'r407_refine_fx.js', 'r419_wxbook.js', 'r482_icons_chests.js',
           'dialog_face.js', 'door_portals.js', 'door_portals_all.js', 'door_portals_fast.js', 'early_bal.js', 'early_pace.js', 'equip_plus.js', 'hanxing_guide.js',
           'r102_misc.js', 'r131_chests.js', 'r140_quest.js', 'r145_save.js', 'r152_ch2flow.js', 'r168_fish_entry.js', 'r175q_collide.js', 'r191_gate.js', 'r200_guide.js',
           'r271_tidy.js', 'r284_sidenav.js', 'r312_fix.js', 'r318_huagirl.js', 'r321_sqtwist.js', 'r323_spots.js', 'r324_props.js', 'r330_lock.js', 'r331_links.js',
           'r338_routes.js', 'r375_feel.js', 'r390_routes.js', 'r397_testbtn.js', 'r398_chests.js', 'r406_items.js', 'r499_xhteach.js', 'r523_tjscale.js', 'r553_promo.js',
           'r567_huihun.js', 'r612_forestbgm.js', 'r624_illu.js', 'r641_bugfix.js', 'r642_panelslim.js', 'route_fix.js',
           'luochen_cine.js', 'r320_portraits.js'}
BLACK = EXCLUDE | {'index.html', 'loading.js', 'r150_bootflow.js', 'img_guard.js', 'part_gate.js', 'r147_cxfx_tiles.js', 'r649_perf.js', 'r176_title.js'}
# 地图名前缀（至少两张图共用的、带下划线结尾或 wyt 开头的）
prefixes = set()
for m in maps:
    for i in range(2, len(m)):
        p = m[:i]
        if (p.endswith('_') or p.rstrip('0123456789') == 'wyt') and sum(1 for x in maps if x.startswith(p)) >= 2: prefixes.add(p)
out = {}
for f in srcs:
    if f in BLACK or not os.path.exists(os.path.join(GAME, f)): continue
    s = open(os.path.join(GAME, f), encoding='utf-8', errors='ignore').read()
    if re.search(r'\bPRELOAD\s*\(|PRELOAD\s*&&', s): continue   # 登记了载入等待的：照旧开局下
    ex = [m for m in maps if re.search(r"(?<![A-Za-z0-9_])" + re.escape(m) + r"(?![A-Za-z0-9_])", s)]
    pre = sorted(p for p in prefixes if re.search(r"(?:\^\(?|['\"`])" + re.escape(p) + r"(?![a-z])", s) and p not in ex)
    pre = [p for p in pre if not any(p != q and p.startswith(q) for q in pre)]   # 只留最短前缀
    ex = [m for m in ex if not any(m.startswith(p) for p in pre)]
    if not ex and not pre: continue
    n = len(ex) + sum(1 for m in maps for p in pre if m.startswith(p) and not p.startswith('wyt'))
    if n > 12 or (pre and all(p.startswith('wyt') for p in pre) and False): pass
    if n > 12: continue   # 写到很多地图的（含 qy_ / xt_ 这种整片前缀）：当通用模块，照旧
    out[f] = ex + [p + '*' for p in pre]
# 手动补 / 改：万妖塔的首领、小怪招式特效和寒蛟（源码里没写地图名，只在塔里打）；R143 下山三图（源码里写到演武广场只是为了进广场就预载）
MANUAL = {'r461_towerfx.js': ['wyt*'], 'r430_towerextra.js': ['wyt*'], 'r631_jiao.js': ['wyt*'], 'r143_songfeng.js': ['tj_yunjie', 'tj_shanmen', 'tj_xiashan']}
for f, L in MANUAL.items():
    if os.path.exists(os.path.join(GAME, f)): out[f] = L
T = json.dumps(dict(sorted(out.items())), ensure_ascii=False, separators=(',', ':'))
p = os.path.join(GAME, 'r649_perf.js'); js = open(p, encoding='utf-8').read()
js2 = re.sub(r'/\*OWN\*/.*?/\*END\*/', lambda m: '/*OWN*/' + T + '/*END*/', js, count=1, flags=re.S)
open(p, 'w', encoding='utf-8').write(js2)
print('写入', len(out), '个脚本', '（有变化）' if js2 != js else '（无变化）')
