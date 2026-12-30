#!/usr/bin/env python3
# 正式版构建：把开发版 game/ 变成给朋友玩的 release/
#   1) 去掉左下角「测试」面板（地图传送 / 剧情跳转 / 配乐库 / 声音测试等全没了，挂在面板里的开发开关也随之失效，默认行为不变）
#   2) 剔除零引用的废图目录（_tmp_walk、jyh3——已被 jyh4 取代）
#   3) 素材字节加扰（XOR）：解包 APK / 打开 Pages 目录只会看到一堆乱码文件，安卓壳 Client.java 读取时按同样的 KEY 还原。
#      这是「抬高随手扒素材的门槛」，不是绝对加密——铁了心逆向 APK 的人仍能找到 KEY，诚实如此。
#   boot.html（安卓壳自带、游戏前加载）和 version.json（更新器按明文 JSON 读）不在 game/ 里，保持明文。
#
# 用法：python3 tools/build_release.py [release目录=release] [--no-scramble] [--keep-test] [--offline] [--packs=目录]
# 12-19：纯净版 = 测试版首发范围内的全部内容（去测试面板）；万妖塔第一层的图 / 声音 / 视频（约 850MB）不进安装包，
#        单独打成「分包」tower1（--packs=目录 时写出 tower1.txt + tower1-NN.zip，发到 GitHub Release latest），
#        玩家第一次进万妖塔时游戏里弹框下载（pack_dl.js + 安卓壳 PackLoader.java），下完存在手机本地，之后离线可玩。
# 12-18：只进测试版的名单改成按首发范围定（见下面 TEST_ONLY_* 的说明）；去测试脚本标签的正则改成认任意 ?query（strip_test_scripts）。
import os, sys, shutil

SRC = 'game'
OUT = next((a for a in sys.argv[1:] if not a.startswith('--')), 'release')
SCRAMBLE = '--no-scramble' not in sys.argv
KEEP_TEST = '--keep-test' in sys.argv   # 作者 11-14：要一个「完整安装包」看看最终效果 → 只进测试版的内容也打进去（测试面板照样去掉）
DROP_DIRS = {'_tmp_walk', 'jyh3'}
# ---------------------------------------------------------------------------------------------------------------
# 12-18 纯净版整理（作者定的首发范围：剧情到女娲秘境之前 + 万妖塔第一层；神乐、洛尘不入队）
#   以前的「只进测试版」名单是 11 月起一条条累积的（青阳 / 玄天支线、装备合成、配音、万妖塔、伏牛镇……三百多项），
#   结果把大量首发要用的系统挡在纯净版外面，新模块（R858 开局赠礼、R852 装备、R850 等）又依赖它们，纯净版缺系统甚至报错。
#   现在改成「除了首发范围外的东西，全部进纯净版」：
#     · 脚本（.js）一律进纯净版——首发范围外的剧情 / 楼层由游戏自己的 R779Limit 挡住（女娲秘境前结束、塔只开一层、神乐洛尘不入队），
#       脚本在、素材不在，玩家走不到那里就不会去取；也不会再出现「新模块依赖的旧脚本没进包」报错。
#     · 首发范围外的素材（图、声音、视频）只进测试版：见 TEST_ONLY_SCOPE / TEST_ONLY_RE。
#     · 只给测试用的工具脚本（测试面板支线入口、人物比例、首领试验场……）：TEST_ONLY_JS。
#   测试版（/play/）照样是全量：测试版 = 正式版 + 这里列的只进测试版文件（tools/build_play.py 用 test_only_files() 取）。
# ---------------------------------------------------------------------------------------------------------------
# 只给测试用的脚本：正式版不带文件，也去掉 index.html 里的 <script> 标签（已查过：别的脚本要么不用它们，要么先判断有没有）
TEST_ONLY_JS = [
    'r1436_longnv.js', 'r1803_mob.js', 'r1803_f3.js', 'r1804_f4.js', 'r1840_battle.js', 'r1840_down.js', 'r1840_f3.js', 'r1868_fy.js',   # 12-29：万妖塔三、四层新版的主脚本
    'r313_sqtest.js',     # 测试面板「支线」入口
    'r354_scaletest.js',  # 人物比例测试
    'r397_testbtn.js',    # 测试按钮（直接入队 / 跳剧情）
    'r640_bosstest.js',   # 首领测试
    'r719_wide.js',       # 殷无赦「广角战斗」试验场
    'r311_music.js',      # 配乐库试听新曲（只进配乐库，不改任何地图选曲；配乐库在测试面板里）
    'r1273walk/lab.js',   # 走路测试（作者 12-23：测试版里单独走路，/play/?part=walk）
    'r1300tod/tod.js',    # 白天 / 夜里 开关（作者 12-24：测试版能切，正式版没有）
]
# 只有测试面板的开关才会用到的图（12-24 查过，正式版从来不取）：一行一个，见 tools/release_test_only.txt
_tof = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'release_test_only.txt')
TEST_ONLY_FILES = {l.strip() for l in open(_tof, encoding='utf8') if l.strip() and not l.startswith('#')} if os.path.exists(_tof) else set()
# 整个目录只进测试版（里面没有 index.html 直接加载的脚本）
TEST_ONLY_DIRS = {
    'r1436', 'r1803', 'r1804', 'r1805', 'r1806', 'r1840', 'r1868',   # 12-29：万妖塔三～六层新版（沉渊龙宫、焚羽丹房、山神古城、黑白无常），整个文件夹只进测试版
    'r311',   # 配乐库试听曲（同上）
    # 一层首领绛蘅：新版「光树一转二」整套 + R610 旧帧——只在本机设 gx_hz_new=1 时用；正式版写 GX_HZV_DEFAULT=2（老模型 + 新思路，和完整离线包一样）
    'r564', 'r569', 'r570', 'r571', 'r579', 'r572', 'r573', 'r576', 'r610',
}
# 首发范围外：目录里的 .js / .json 照进纯净版（index.html 有标签加载、开局会读尺寸表；缺了 json 有的模块会报错——12-18 无头浏览器开局实测），其余文件（图 / 声音 / 视频）只进测试版
TEST_ONLY_SCOPE = {
    # 万妖塔六层首领殷无赦
    'r651', 'r666', 'r687', 'r690', 'r691', 'r693', 'r695', 'r698', 'r702', 'r722t', 'r731',   # r669（五六层首领对话立绘 2.7MB）开局就预载，留在正式版免得每次开游戏都 404
    # 万妖塔二～六层：迷宫地图、地图活物、小怪、首领（寒蛟 / 负城庙祝……）、各层配乐与首领声音
    'r469', 'r619m', 'r621m', 'r622f', 'r622j', 'r622k', 'r627f', 'r628f', 'r629f', 'r630f',
    'r627b', 'r628b', 'r629b', 'r630b', 'r631', 'r632', 'r654', 'r643m', 'r657',
    'r1020', 'r987', 'r1168bh', 'r1305jiao', 'r1320lt',   # 12-25：第二层新版——剧情和新图、寒潭龙吟、白虎玄锋、寒蛟、化龙（不加这一行，一百多 MB 会全进主站点）
    'r969', 'r970', 'r976',   # 12-22：二层冰窟寒潭的寒蛟、二层关外新地图（主站点超 2000MB，inc127 发布失败）
    # 女娲秘境及以后的剧情：第四章末魂灯殿 / 邪修长老（苍月密室）/ 第九章万宝谷 / 第十、十一章（青云问茶、伏牛镇）
    #   （r195 / r197 月冥立绘共 4MB 开局就预载，留在正式版）
    'r704', 'r850', 'r718_funiu',   # 12-21：纯净版停点挪到第六章末，r635（魂灯殿）、r623（苍月密室邪修长老）进纯净版
    # 洛尘（首发不入队）的绝技素材
    'lc_zhulong_v7', 'skx_assets', 'ryx_assets', 'hax_assets', 'ha_assets', 'gmx_assets', 'r763', 'r767',   # r762（8MB）开局就预载，留着
    # 神乐（首发不入队）的绝技素材
    'r701', 'r708', 'jyh4', 'xyzh_assets',
    # 青竹菜园（正式版关着：r330_lock.js）
    'r175g2',
    # 12-24：主站点到 2001MB 发布失败（inc168）。这两个目录的脚本开头就是 if (GX_RELEASE) return，正式版从来不取里面的图
    'r1224walk',   # 走路试穿的几套新行走（测试面板才有）
    'r950',        # 外门支线（r943/quests2.js，测试版先试）
}
# 首发范围外的单个文件 / 子目录（正则，对 game/ 下的相对路径）
TEST_ONLY_RE = [
    r'^r872/tj_library/',   # 12-22：听瀑玉阁备选图（21MB），只有网址带 ?lib872 才用，只进测试版
    r'^r943/',   # 外门支线新人物（测试版先试）
    r'^r478/illu/wyt2_', r'^r1223av/av_xuanfeng_',   # 12-25：第二层六张过图插画、玄锋两张头像
    r'^r1003vo/',   # 12-23 外门支线配音（跟着 r943 走，测试版先试）
    r'^r577/(body|front|fx)/', r'^r577/meta\.json$', r'^r577/vo\.mp3$',   # 绛蘅新版一转二的帧（台词 jh_pre / jh_post 留着）
    r'^r614/[ABCD]/', r'^r614/stream/',                                    # 绛蘅吸小怪插段旧版（R615 在就用 R615；jh_absorb.mp3 留着）
    r'^r415/(baihu|longnv|fenyu)',                                         # 二～四层首领本体（一层 bianhua = 绛蘅 留着）
    r'^r481/bgm/(jiyue|xuanfeng)',                                         # 二、三层首领战曲
    r'^r712/(miaozhu|hanjiao|fenyu|xuanfeng|jiyue)/',                      # 二～六层首领脚下光圈（一层 jianghen 留着）
    r'^r648vo/(ch[4-9]|ch1\d|tw[2-9])_',                                   # 第四章起的剧情配音、塔二层起的配音
    r'^r777/wbg_',
    r'^r777/qingzhu_garden2/(?!.*\.(json|js)$)',   # 12-24：青竹菜园正式版关着（r330_lock.js 拦在门口），地图图片只进测试版
    r'^r871/tj_yj_c/(?!定稿/)', r'^r871/tj_yj_b/(?!定稿2/)',           # 12-21：四象剑坪 / 星湖只用 定稿 / 定稿2，旧的制作稿（约 89MB）只进测试版                                                         # 第九章万宝谷两张图
]
# 上面范围外目录里、开局就会预载的零星文件：留在正式版（不然每次开游戏都 404 重试）
RELEASE_KEEP_RE = [
    r'^r701/fenghuang\.mp3$', r'^r704/p_(uncle|elder)\.webp$',
    r'^towergate/night/',   # 12-19：悬剑台入塔演出（夜景版，约 23MB）一到演武广场就预载，留在安装包里，演出才不会缺帧
    r'^r556/forest_j3\.mp3$', r'^r463/jh_laugh\.png$', r'^r484/p_jiangheng_(D|P3)\.webp$', r'^r559/pose/cap\d\.webp$',   # 后三组：开局就预载的绛蘅立绘 / 姿势小图（约 1.5MB）   # 12-19：树林 / 清幽地图的普通战斗曲（R612），塔外也用，留在安装包里
]
# ---------------------------------------------------------------------------------------------------------------
# 体积：GitHub Release 单文件 2GB、Pages 站点约 2GB。正式版超过 SIZE_LIMIT_MB 会大字提示（不中断构建）。
# 首发范围按上面全部带上约 2.38GB，超了。下面几组是「首发范围内、但最占地方」的东西，由 Claude / 作者定挪哪几组进测试版：
#   把组名加进 SIZE_CUT_ON 就生效。注意：挪走的东西在纯净版里就看不到了（有的会自动退回旧版，见注释）。
SIZE_LIMIT_MB = 1900
SIZE_CUTS = {
    # 万妖塔第一层整层（地图三苑、梦傀小怪、悬剑台入塔演出、首领绛蘅整场战斗与变身过场）约 860MB。
    #   挪走后必须同时在游戏里把演武广场「挑战万妖塔一层」关掉（r472 的 open(n) 在 GX_RELEASE 时返回 false），否则进去会缺图。
    # 12-19：r416（镇妖图卷各层封印图）、r419（各层首领背景）、r463/jh_laugh.png 开局就预载，留在安装包里（共约 7MB），不然每次开游戏都 404 重试
    'tower1': {'scope': ['r443', 'r474n', 'towergate', 'r458', 'r424', 'r494', 'r599', 'r472', 'r555', 'r427',
                         'r488', 'r493', 'r428m', 'r551', 'r456', 'r712', 'r727', 'r476', 'r492', 'r495', 'r497',
                         'r615', 'r613', 'r617', 'r557', 'r486', 'r614', 'r559', 'r616', 'r518', 'r560', 'r580', 'r561', 'r558',
                         'r563', 'r565', 'r556', 'r474', 'r473', 'r520', 'r434', 'r484', 'r463', 'r568', 'r522', 'r481', 'r415', 'r577'],
               're': []},
    # 绛蘅变身过场的两段「加长版」约 154MB：r615（吸小怪 96 帧加长版，没有就自动用 R614 的 24 帧版）、
    #   r617（老模型卷瓣成苞，没有就直接用 R613 血苞版二转三）。效果会变短 / 变样，但不会缺图。
    #   选这组时 R614 自动留在正式版里顶上（下面会把 TEST_ONLY_RE 里 r614 那两行去掉）。
    'jh_long': {'scope': ['r615', 'r617'], 're': []},
    # 青阳 / 玄天支线专属配乐与配音（r227 62MB）、名录 / 东厢朝南配音与新地图配乐（r359 28MB）——支线照常能做，只是没有专属配乐 / 配音
    'side_audio': {'scope': ['r227', 'r359'], 're': []},
}
SIZE_CUT_ON = []   # 12-20：纯净版到 2050MB 超了 Release 2GB 上限（12-20 07:36 起 APK 与 Pages 一直打包失败），先把支线专属配乐 / 配音（约 90MB）挪进测试版。例：['jh_long', 'side_audio']（挪进测试版、纯净版彻底不带）
# 12-19 定（作者选方案 1）：万妖塔第一层不进安装包，做成「分包」按需下载——纯净版第一次进塔时弹框下载，测试版照常直接有。
#   分包里的文件对测试版（/play/、素材站）来说跟「只进测试版」的一样（test_only_files 照样列出），只是另外打成 zip 发到 Release。
PACKS_ON = ['tower1']
PACK_BASE_URL = 'https://github.com/patrickyao1102-collab/guxing-wendao/releases/download/latest/'   # 分包下载地址（tower1.txt、tower1-NN.zip）
PACK_PART_MB = 120   # 每个 zip 分卷大约多大（手机上一次只占一个分卷的临时空间，断了只重下这一卷）
_BASE_SCOPE = set(TEST_ONLY_SCOPE)   # 不算分包时的「首发范围外」
for _g in PACKS_ON:
    if _g not in SIZE_CUT_ON: SIZE_CUT_ON = SIZE_CUT_ON + [_g]
_TEST_ONLY_RE_BASE = [__import__('re').compile(p) for p in TEST_ONLY_RE]
if 'jh_long' in SIZE_CUT_ON: TEST_ONLY_RE = [p for p in TEST_ONLY_RE if not p.startswith(r'^r614/')]
for _g in SIZE_CUT_ON:
    TEST_ONLY_SCOPE |= set(SIZE_CUTS[_g]['scope']); TEST_ONLY_RE += SIZE_CUTS[_g]['re']
_TEST_ONLY_RE = [__import__('re').compile(p) for p in TEST_ONLY_RE]
_RELEASE_KEEP_RE = [__import__('re').compile(p) for p in RELEASE_KEEP_RE]

def is_test_only(rel):
    """game/ 下的相对路径（/ 分隔）是否只进测试版"""
    rel = rel.replace(os.sep, '/')
    top = rel.split('/', 1)[0]
    if top in TEST_ONLY_DIRS or rel in TEST_ONLY_JS or rel in TEST_ONLY_FILES: return True
    if any(r.search(rel) for r in _RELEASE_KEEP_RE): return False
    if top in TEST_ONLY_SCOPE and '/' in rel and not rel.endswith(('.js', '.json')): return True
    return any(r.search(rel) for r in _TEST_ONLY_RE)

def is_dropped(rel):
    rel = rel.replace(os.sep, '/')
    if rel.split('/', 1)[0] in DROP_DIRS: return True
    if any(rel == d or rel.startswith(d + '/') for d in DROP_SUB): return True
    return rel in DROP_FILES

def pack_of(rel):
    """这个文件属于哪个分包（不属于就返回 None）：分包 = 只因为 PACKS_ON 才挪出纯净版的那些文件（本来就只进测试版的、要剔除的不算）"""
    rel = rel.replace(os.sep, '/')
    if not is_test_only(rel) or is_dropped(rel): return None
    top = rel.split('/', 1)[0]
    if top in TEST_ONLY_DIRS or rel in TEST_ONLY_JS or rel in TEST_ONLY_FILES: return None
    if any(r.search(rel) for r in _TEST_ONLY_RE_BASE): return None
    if top in _BASE_SCOPE and '/' in rel and not rel.endswith(('.js', '.json')): return None
    for g in PACKS_ON:
        if top in SIZE_CUTS[g]['scope'] or any(__import__('re').search(p, rel) for p in SIZE_CUTS[g]['re']): return g
    return None

def classify(rel):
    """正式版（纯净版）里这个文件怎么处理：'drop' 剔除 / 'test' 只进测试版 / 'pack:<名>' 进分包 / 'release' 进安装包"""
    if is_dropped(rel): return 'drop'
    g = pack_of(rel)
    if g: return 'pack:' + g
    if is_test_only(rel): return 'test'
    return 'release'

def test_only_files(src='game'):
    """只进测试版的全部文件（相对 game/ 的路径，/ 分隔，排好序）——tools/build_play.py 用它组装 /play/t/ 和素材站"""
    out = []
    for name in sorted(os.listdir(src)):
        p = os.path.join(src, name)
        if os.path.isfile(p):
            if is_test_only(name): out.append(name)
            continue
        for d, ds, fs in os.walk(p):
            ds.sort()
            for f in sorted(fs):
                if f.startswith('.'): continue
                rel = os.path.relpath(os.path.join(d, f), src).replace(os.sep, '/')
                if is_test_only(rel) and not (rel.startswith('r1804/') and rel in DROP_FILES): out.append(rel)   # 12-30：旧焚羽丹房的素材测试版也不带了
    return out
# 不进安装包的子目录 / 单个文件（字体预览原件、旧配乐、旧素材……见 tools/release_drop.txt）
DROP_SUB = {'fonts/_pv', 'r193f', 'r193j', 'lc_gold_v4', 'r790'}   # 12-18：lc_gold_v4（洛尘金龙 v4，index 已不加载）、r790（已撤下）不进站点   # 11-28 作者「那个潭咱就不钓鱼了」：潭边垂钓整个停了，钓鱼的画（r193f / r193j / r193g 大半）不再上站点
DROP_FILES = set()
_df = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'release_drop.txt')
if os.path.exists(_df):
    DROP_FILES = {l.strip() for l in open(_df, encoding='utf8') if l.strip() and not l.startswith('#')}

# 加扰 KEY：和 Client.java 里的 SCRAMBLE_KEY 必须逐字节一致（59 字节，质数长度）
KEY = bytes([
    0x9A, 0x3C, 0x51, 0xE7, 0x22, 0xB8, 0x6D, 0x14, 0xF0, 0x7B, 0x29, 0xC5,
    0x88, 0x3E, 0xA1, 0x5F, 0xD2, 0x0C, 0x97, 0x46, 0xBB, 0x71, 0x1D, 0xE4,
    0x58, 0x33, 0xA6, 0xCF, 0x62, 0x09, 0x8D, 0x4B, 0xF7, 0x25, 0xB0, 0x6E,
    0x12, 0xA9, 0x5C, 0xD5, 0x37, 0xE0, 0x7A, 0x1E, 0x93, 0x48, 0xBD, 0x66,
    0x0A, 0x8F, 0x41, 0xF2, 0x28, 0xB4, 0x6B, 0x17, 0xCC, 0x54, 0xD9,
])

def strip_test_panel(html):
    mark = '// ================= 测试面板：左下角「测试」按钮'
    i = html.find(mark)
    if i < 0:
        print('  [!] 没找到测试面板标记，跳过去除（可能已是正式版）'); return html
    j = html.find('\n})();', i)
    if j < 0:
        raise SystemExit('找不到测试面板 IIFE 结尾 })()；请检查 index.html')
    block = html[i:j]
    assert 'dbgPanel' in block, '匹配到的块不含 dbgPanel，边界可能错了，中止以免误删'
    # 作者 11-12：给别人玩的纯净版 / 安卓包只到女娲秘境之前；测试版（/play/）不带这个标记，后面内容照常能测
    out = html[:i] + '/* 测试面板：正式版已移除 */ window.GX_TRIAL = true;' + html[j + len('\n})();'):]
    # 作者 11-16：正式版关掉种地 / 钓鱼（r330_lock.js 等看这个标记）；要在所有脚本之前设好
    assert out.count('<head>') >= 1, '找不到 <head>'
    return out.replace('<head>', '<head><script>window.GX_RELEASE = true;' + (' window.GX_FULL = true;' if KEEP_TEST else '') + '</script>', 1)   # 12-01：完整安装包（--keep-test）另打 GX_FULL，测试版才有的改动（西院新地面、五人成长）照样生效

def xor_bytes(data):
    n = len(data)
    if n == 0:
        return data
    try:
        import numpy as np
        a = np.frombuffer(data, dtype=np.uint8)
        k = np.frombuffer((KEY * (n // len(KEY) + 1))[:n], dtype=np.uint8)
        return (a ^ k).tobytes()
    except Exception:
        # 没 numpy 时的快速兜底：按文件整体用大整数 XOR（C 层位运算，比逐字节循环快几个量级）
        key = (KEY * (n // len(KEY) + 1))[:n]
        return (int.from_bytes(data, 'big') ^ int.from_bytes(key, 'big')).to_bytes(n, 'big')

OFFLINE = '--offline' in sys.argv   # 完整离线版：去掉没在用的新版光树一转二整套（只在 gx_hz_new=1 时才用）和 R610 旧帧，默认用「老模型 + 新思路」（gx_hzv=2），包才压得到 2GB 以下
OFFLINE_DROP = {'r564', 'r569', 'r570', 'r571', 'r579', 'r572', 'r573', 'r576', 'r610'}

PACKS_DIR = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--packs=')), None)

def pack_files(src='game'):
    """{分包名: [相对路径…]}（排好序）"""
    out = {g: [] for g in PACKS_ON}
    for d, ds, fs in os.walk(src):
        ds.sort()
        for f in sorted(fs):
            if f.startswith('.'): continue
            rel = os.path.relpath(os.path.join(d, f), src).replace(os.sep, '/')
            g = pack_of(rel)
            if g: out[g].append(rel)
    return out

def pack_version(src, rels):
    """分包版本号：按文件名 + 内容算的指纹（内容不变版本号就不变，手机上不用重下）"""
    import hashlib
    h = hashlib.sha256(); n = 0
    for rel in rels:
        b = open(os.path.join(src, rel), 'rb').read(); n += len(b)
        h.update(rel.encode('utf8') + b'\0' + hashlib.sha256(b).digest())
    return h.hexdigest()[:16], n

def write_pack(src, name, rels, ver, out_dir):
    """写出 <名>.txt（索引）+ <名>-NN.zip（分卷，不压缩，里面是加扰后的文件，路径相对 game/）。
    索引格式（安卓壳 PackLoader.java 读）：第一行 v <版本> <总字节>；之后每行 part <文件名> <字节数> <sha256 前 20 位> <文件数>"""
    import zipfile, hashlib
    os.makedirs(out_dir, exist_ok=True)
    for f in os.listdir(out_dir):
        if f.startswith(name + '-') and f.endswith('.zip') or f == name + '.txt': os.remove(os.path.join(out_dir, f))
    parts = []; cur = None; cur_n = 0; cur_k = 0
    def close():
        nonlocal cur
        if cur is None: return
        cur.close(); fn = parts[-1][0]; p = os.path.join(out_dir, fn)
        h = hashlib.sha256()
        with open(p, 'rb') as fh:
            for ch in iter(lambda: fh.read(1 << 20), b''): h.update(ch)
        parts[-1] = (fn, os.path.getsize(p), h.hexdigest()[:20], cur_k); cur = None
    total = 0
    for rel in rels:
        data = open(os.path.join(src, rel), 'rb').read()
        if SCRAMBLE: data = xor_bytes(data)
        if cur is None or cur_n >= PACK_PART_MB * 1048576:
            close(); fn = '%s-%02d.zip' % (name, len(parts) + 1); parts.append((fn, 0, '', 0))
            cur = zipfile.ZipFile(os.path.join(out_dir, fn), 'w', zipfile.ZIP_STORED, allowZip64=True); cur_n = 0; cur_k = 0
        zi = zipfile.ZipInfo(rel, date_time=(2026, 1, 1, 0, 0, 0)); zi.compress_type = zipfile.ZIP_STORED
        cur.writestr(zi, data); cur_n += len(data); cur_k += 1; total += len(data)
    close()
    with open(os.path.join(out_dir, name + '.txt'), 'w', encoding='utf8', newline='\n') as fh:
        fh.write('v %s %d\n' % (ver, total))
        for fn, sz, sh, k in parts: fh.write('part %s %d %s %d\n' % (fn, sz, sh, k))
    print('  分包 %s：%d 个文件 %.0f MB → %s（%d 卷）' % (name, len(rels), total / 1048576, out_dir, len(parts)))

def _png1(fp):
    try:
        from PIL import Image
        import io
        a = os.path.getsize(fp)
        if a < 40000: return 0
        im = Image.open(fp); im.load()
        if im.mode not in ('RGB', 'RGBA', 'L', 'LA', 'P'): return 0
        if im.mode == 'P': im = im.convert('RGBA')
        # 12-24：站点只剩 16 MB 余量。这几处是地图的地块、山石、瀑布、铺子里的大图，改用高质量有损（94，透明边不压），肉眼分不出，省六十多 MB
        if a > 150000 and any(k in fp.replace(os.sep, '/') for k in ('/r871/', '/r778/assets/', '/r634/curtain794/', '/r874/', '/r777/', '/r1219life/props/', '/r768hs/')):
            b = io.BytesIO(); im.save(b, 'WEBP', quality=94, alpha_quality=100, method=4); d = b.getvalue()
        else:
            b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=80, method=4, exact=True); d = b.getvalue()
        if len(d) < a * 0.9:
            open(fp, 'wb').write(d); return a - len(d)
    except Exception as e:
        print('  [png→webp 跳过]', fp, e)
    return 0

def png_to_webp(root):
    fps = [os.path.join(r, f) for r, _, fs in os.walk(root) for f in fs if f.lower().endswith('.png')]
    try:
        from concurrent.futures import ProcessPoolExecutor
        with ProcessPoolExecutor() as ex: saved = sum(ex.map(_png1, fps, chunksize=4))
    except Exception as e:
        print('  [png→webp 并行失败，改单线程]', e); saved = sum(_png1(f) for f in fps)
    print('  PNG 转 WebP（地图大图 94 有损，其余无损）：%d 个文件，省 %.0f MB' % (len(fps), saved / 1048576))

def main():
    if not os.path.isdir(SRC):
        raise SystemExit('在仓库根目录运行：找不到 game/')
    shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
    # 拷贝（跳过废图目录、只进测试版的文件、分包里的文件）
    tn = tb = pn = pb = 0
    for name in sorted(os.listdir(SRC)):
        p = os.path.join(SRC, name)
        if name in DROP_DIRS:
            print('  剔除废图目录', name); continue
        if OFFLINE and name in OFFLINE_DROP:
            print('  离线版不带（新版光树一转二 / 旧帧）：', name); continue
        if os.path.isdir(p):
            if KEEP_TEST:
                shutil.copytree(p, os.path.join(OUT, name))
            else:
                for d, ds, fs in os.walk(p):
                    for f in fs:
                        rel = os.path.relpath(os.path.join(d, f), SRC).replace(os.sep, '/')
                        c = classify(rel)
                        if c == 'test': tn += 1; tb += os.path.getsize(os.path.join(d, f)); continue
                        if c.startswith('pack:'): pn += 1; pb += os.path.getsize(os.path.join(d, f)); continue
                        if c == 'drop': continue
                        q = os.path.join(OUT, rel); os.makedirs(os.path.dirname(q), exist_ok=True)
                        shutil.copy2(os.path.join(d, f), q)
            if OFFLINE and name == 'r577':   # 只留 r577 里的三句一转二配音，帧图不要
                for sub in ('body', 'front', 'fx', 'meta.json', 'vo.mp3'):
                    q = os.path.join(OUT, name, sub)
                    if os.path.isdir(q): shutil.rmtree(q)
                    elif os.path.isfile(q): os.remove(q)
        else:
            if not KEEP_TEST and classify(name) != 'release':
                tn += 1; tb += os.path.getsize(p); continue
            shutil.copy2(p, os.path.join(OUT, name))
    if not KEEP_TEST: print('  只进测试版、正式版不带：%d 个文件，%.0f MB；分包（按需下载）：%d 个文件，%.0f MB' % (tn, tb / 1048576, pn, pb / 1048576))
    # 剔除用不到的子目录 / 文件
    dn = 0; db = 0
    for sub in DROP_SUB:
        q = os.path.join(OUT, sub)
        if os.path.isdir(q):
            for r, _, fs in os.walk(q):
                for f in fs: dn += 1; db += os.path.getsize(os.path.join(r, f))
            shutil.rmtree(q)
    for rel in DROP_FILES:
        q = os.path.join(OUT, rel)
        if os.path.isfile(q): dn += 1; db += os.path.getsize(q); os.remove(q)
    print('  剔除用不到的素材 %d 个，%.0f MB' % (dn, db / 1048576))
    # 去测试面板
    idx = open(os.path.join(SRC, 'index.html'), encoding='utf8').read()
    idx = release_index(idx)
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf8').write(idx)
    print('  已去除测试面板，index.html', len(idx.encode('utf8')), '字节')
    # 体积
    tot = 0
    for r, _, fs in os.walk(OUT):
        for f in fs: tot += os.path.getsize(os.path.join(r, f))
    print('  正式版合计 %.0f MB（上限 %d MB）' % (tot / 1048576, SIZE_LIMIT_MB))
    if not KEEP_TEST and tot / 1048576 > SIZE_LIMIT_MB:
        print('  ' + '!' * 60)
        print('  [!] 正式版 %.0f MB 超过 %d MB：APK 传不上 GitHub Release（单文件 2GB），Pages 站点也会超限。' % (tot / 1048576, SIZE_LIMIT_MB))
        print('      在 build_release.py 的 SIZE_CUT_ON 里选几组挪进测试版，或再拆一个分包（PACKS_ON）。')
        print('  ' + '!' * 60)
    # 12-21：PNG 转无损 WebP（像素一模一样，文件名不变——浏览器 / WebView 按内容认图，不看扩展名），约省 40%
    if '--no-webp' not in sys.argv:
        png_to_webp(OUT)
        import webp94; webp94.run(OUT)   # 12-25：地图、怪兽、特效里的无损大图转画质 94，每张跟原图比过，人物立绘不碰（见 tools/webp94.py）
        real = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(OUT) for f in fs) / 1048576
        print('  转图以后实际大小 %.0f MB，离上限 %d MB %s %.0f MB（上面那个「正式版合计」是转图以前量的）' % (real, SIZE_LIMIT_MB, '还有' if real <= SIZE_LIMIT_MB else '超出', abs(SIZE_LIMIT_MB - real)))
    # 加扰
    n = 0; tot = 0
    if SCRAMBLE:
        for r, _, fs in os.walk(OUT):
            for f in fs:
                fp = os.path.join(r, f)
                data = open(fp, 'rb').read()
                open(fp, 'wb').write(xor_bytes(data))
                n += 1; tot += len(data)
        print('  已加扰', n, '个文件，%.0f MB' % (tot / 1048576))
    else:
        print('  （--no-scramble：未加扰）')
    # 分包
    if PACKS_DIR and not KEEP_TEST:
        for g, rels in pack_files(SRC).items():
            write_pack(SRC, g, rels, _PACK_INFO[g][0] if g in _PACK_INFO else pack_version(SRC, rels)[0], PACKS_DIR)
    print('正式版构建完成 →', OUT)

_PACK_INFO = {}
def release_index(idx, src=None):
    """开发版 index.html → 正式版 index.html：去测试面板、绛蘅老模型、去测试脚本标签、写分包信息、挂分包下载脚本"""
    src = src or SRC
    idx = strip_test_panel(idx)
    if OFFLINE or not KEEP_TEST:   # 正式版 / 完整离线版：绛蘅用「老模型 + 新思路」（gx_hzv=2），新版一转二的素材不在包里
        idx = idx.replace('<head>', '<head><script>window.GX_HZV_DEFAULT=2;</script>', 1)
    k = 0
    if not KEEP_TEST: idx, k = strip_test_scripts(idx)
    print('  去掉只进测试版的脚本标签', k, '个')
    if not KEEP_TEST and PACKS_ON:
        import json
        if not _PACK_INFO and os.path.isdir(src):
            for g, rels in pack_files(src).items():
                v, n = pack_version(src, rels); _PACK_INFO[g] = (v, n, len(rels))
        info = {g: {'v': v, 'mb': round(n / 1048576), 'n': k2, 'url': PACK_BASE_URL} for g, (v, n, k2) in _PACK_INFO.items()}
        idx = idx.replace('<head>', '<head><script>window.GX_PACKS=' + json.dumps(info, ensure_ascii=False) + ';</script>', 1)
        assert '</body>' in idx, 'index.html 里找不到 </body>'
        idx = idx.replace('</body>', '<script src="pack_dl.js?v=1"></script>\n</body>', 1)
        print('  分包：', ', '.join('%s %s %dMB' % (g, i['v'], i['mb']) for g, i in info.items()))
    return idx

def strip_test_scripts(html):
    """去掉 index.html 里只进测试版的 <script src=…> 标签。
    以前的正则只认「?v=数字」，像 r846_memory.js?v=1&r846=5&r849=11、xxx.js?v=smith1218&r846=5 这种带别的参数的去不掉，正式版里 404。
    现在：src 后面任意 ?query / #hash 都认，标签里有别的属性（defer、type…）、src 用单引号也认。
    只去「文件本身不进正式版」的标签：TEST_ONLY_JS、TEST_ONLY_DIRS 目录里的脚本、TEST_ONLY_RE 命中的 .js。"""
    import re
    def gone(path):
        while path.startswith('./'): path = path[2:]
        return path in TEST_ONLY_JS or path.split('/', 1)[0] in TEST_ONLY_DIRS or any(r.search(path) for r in _TEST_ONLY_RE)
    pat = re.compile(r"[ \t]*<script\b[^>]*?\bsrc\s*=\s*([\"'])([^\"'?#]+)(?:[?#][^\"']*)?\1[^>]*>\s*</script>[ \t]*\n?", re.I)
    k = 0
    def sub(m):
        nonlocal k
        if gone(m.group(2)): k += 1; return ''
        return m.group(0)
    return pat.sub(sub, html), k

if __name__ == '__main__':
    main()
