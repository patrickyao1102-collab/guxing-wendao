# R1295 字体缺字包怎么做的（12-24，跑过一次就行）：字体原件从 npm 的 @expo-google-fonts/ma-shan-zheng、noto-serif-sc、zcool-xiaowei 取，解到 package/ 下再跑
import os,re,json,sys,collections
from fontTools.ttLib import TTFont
from fontTools import subset
G='/home/claude/guxing-wendao/game/'; O='/tmp/w/p211/game/r1295font/'; os.makedirs(O,exist_ok=True)
used=set()
for r,ds,fs in os.walk(G):
    for f in fs:
        p=os.path.join(r,f)
        if f.endswith(('.js','.json','.html')) and os.path.getsize(p)<9_000_000:
            try: used.update(ch for ch in open(p,encoding='utf8').read() if ord(ch)>0x7f)
            except Exception: pass
gb1=set()
for a in range(0xB0,0xD8):
    for b in range(0xA1,0xFF):
        try: gb1.add(bytes([a,b]).decode('gb2312'))
        except Exception: pass
want={c for c in used|gb1|set('「」『』《》〈〉·—…，。！？：；、（）【】“”‘’～×') if not(0xE000<=ord(c)<=0xF8FF) and not(0x1F000<=ord(c))}
print('要的字',len(want))
def ranges(chars):
    c=sorted(ord(x) for x in chars); out=[]; s=p=c[0]
    for x in c[1:]:
        if x==p+1: p=x; continue
        out.append((s,p)); s=p=x
    out.append((s,p)); return ','.join('U+%X'%a if a==b else 'U+%X-%X'%(a,b) for a,b in out)
def cmap(p): f=TTFont(p,lazy=True); return set(f.getBestCmap())
def sub(src,chars,dst):
    f=TTFont(src); cm=f.getBestCmap(); have=[c for c in chars if ord(c) in cm]; o=subset.Options(); o.flavor='woff2'; o.layout_features=[]; o.hinting=False; o.notdef_outline=True; o.drop_tables+=['GPOS','GSUB','vhea','vmtx','VORG','BASE']
    s=subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in have]); s.subset(f); subset.save_font(f,dst,o); print(dst.split('/')[-1],len(have),os.path.getsize(dst)//1024,'KB','没有的字',''.join(c for c in chars if ord(c) not in cm)[:60]); return have
R={}
b=cmap(G+'fonts/r201_mashan.woff'); R['ms_base']=len(b); h=sub('package/400Regular/MaShanZheng_400Regular.ttf',sorted(c for c in want if ord(c) not in b),O+'ms_sup.woff2'); R['ms']=ranges(h)
b=cmap(G+'fonts/r201_noto.woff'); m=sorted(c for c in want if ord(c) not in b); h=sub('package/600SemiBold/NotoSerifSC_600SemiBold.ttf',m,O+'ns600_sup.woff2'); R['ns']=ranges(h); sub('package/900Black/NotoSerifSC_900Black.ttf',h,O+'ns900_sup.woff2')
b=cmap(G+'fonts/r201_wenkai.woff'); s=cmap(G+'r504f/r504_wk500_sup.woff2'); R['wk']=ranges([chr(x) for x in s if x not in b]); print('文楷能补',len([x for x in s if x not in b]))
json.dump(R,open('r.json','w')); 
x=open(G+'r139_qz_life.js',encoding='utf8').read(); c=sorted({ch for ch in x if '\u4e00'<=ch<='\u9fff'}); print('r139 的字',len(c))

# ---- 小薇体（传送玉符的地名）----

G='/home/claude/guxing-wendao/game/'; C=set()
for f in ('r146_tp.js','r139_qz_life.js','r479_titles.js'): C|={c for c in open(G+f,encoding='utf8').read() if '\u4e00'<=c<='\u9fff'}
s=open(G+'index.html',encoding='utf8').read()
for p in glob.glob(G+'*.js')+glob.glob(G+'r1*/*.js'):
    try: s+=open(p,encoding='utf8').read()
    except Exception: pass
n=re.findall(r"(?:name|title|label|n)\s*[:=]\s*['\"]([^'\"]{1,16})['\"]",s)+re.findall(r"room\d?\(\s*['\"]([^'\"]{1,14})['\"]",s)
C|={c for x in n for c in x if '\u4e00'<=c<='\u9fff'}; C|=set('0123456789·・，。、：；！？（）「」《》—…+-×/ abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ')
print('小薇体要的字',len(C)); sub('package/400Regular/ZCOOLXiaoWei_400Regular.ttf',sorted(C),O+'zx.woff2')
