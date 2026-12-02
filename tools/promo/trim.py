# 试玩版离线包：把 build_release --keep-test 出来的整包，删到只剩试玩五张图用得到的东西。
# 用法：python3 tools/promo/trim.py <整包目录> tools/promo/files.json
# files.json = 把试玩流程完整跑一遍时浏览器实际请求过的文件（相对 game/ 的路径）。
# 规则：脚本、数据、字体、样式、小图（< 160KB）、短音效（< 160KB）全都留（少一个就可能卡住）；
#       大图、大音频、视频只留跑的时候真用到的——别的地图的底图、插画、配乐都在这一类，删掉省空间。
import json, os, sys
root, lst = sys.argv[1], sys.argv[2]
used = set(p.lstrip('/') for p in json.load(open(lst, encoding='utf8')))
# 彼岸花海首领绛蘅（现身演出 / 战斗帧 / 配音）、一层三苑、开阵入塔：整个目录都留，别因为跑流程时没碰到某一招就缺图
KEEP_DIRS = ('r474/', 'r474n/', 'r476/', 'r520/', 'towergate/', 'r551/', 'r552/')
KEEP_SUB = ('r415/bianhua', 'r415/jiangheng', 'r434/p_jiangheng')
BIG = {'webp', 'png', 'jpg', 'jpeg', 'gif', 'mp3', 'm4a', 'ogg', 'wav', 'mp4', 'webm'}
kept = dropped = 0; freed = 0
for d, _, fs in os.walk(root):
    for f in fs:
        p = os.path.join(d, f); rel = os.path.relpath(p, root).replace(os.sep, '/'); ext = f.rsplit('.', 1)[-1].lower()
        sz = os.path.getsize(p)
        if ext in BIG and (sz >= 160 * 1024 or ext in ('mp4', 'webm')) and rel not in used and not rel.startswith(KEEP_DIRS) and not rel.startswith(KEEP_SUB):
            os.remove(p); dropped += 1; freed += sz
        else: kept += 1
print('kept', kept, 'dropped', dropped, 'freed MB', round(freed / 1048576))
