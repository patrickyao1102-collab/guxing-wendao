import glob,re,json,sys
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
G='/home/claude/guxing-wendao/game/'
txt=''.join(open(f,encoding='utf8').read() for f in glob.glob(G+'*.js')+[G+'index.html'])
used=set(ch for ch in txt if ord(ch)>0x2000)
gb=set()
for a in range(0xB0,0xF8):
  for b in range(0xA1,0xFF):
    try: gb.add(bytes([a,b]).decode('gb2312'))
    except: pass
want=used|gb|set('「」『』《》〈〉·—…，。！？：；、（）【】“”‘’～')
def need(base):
  cm=TTFont(G+'fonts/'+base).getBestCmap(); return sorted(c for c in want if ord(c) not in cm)
def ranges(chars):
  cps=sorted(ord(c) for c in chars); out=[]; s=p=cps[0]
  for c in cps[1:]:
    if c==p+1: p=c; continue
    out.append((s,p)); s=p=c
  out.append((s,p)); return ','.join(f'U+{a:X}' if a==b else f'U+{a:X}-{b:X}' for a,b in out)
def sub(src,chars,dst):
  f=TTFont(src); cm=f.getBestCmap(); have=[c for c in chars if ord(c) in cm]
  if not have: return []
  o=subset.Options(); o.flavor=None; o.layout_features=['*']; o.name_IDs=['*']; o.notdef_outline=True
  s=subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in have]); s.subset(f); f.flavor=None; f.save(dst); return have
mode=sys.argv[1]
if mode=='wk':
  miss=need('wenkai_bd.woff'); print('wk missing',len(miss))
  parts=[]; got=[]
  for fn in sorted(glob.glob('ff/package/fonts/LXGWWenKai-500-*.woff2')):
    d='build/'+fn.split('/')[-1].replace('.woff2','.ttf'); h=sub(fn,[c for c in miss if c not in got],d)
    if h: parts.append(d); got+=h
  print('parts',len(parts),'got',len(got))
  m=Merger(); font=m.merge(parts); font.flavor='woff2'; font.save(G+'fonts/r504_wk500_sup.woff2')
  json.dump({'range':ranges(got),'n':len(got)},open('build/wk.json','w'))
else:
  miss=need('dongfangdakai.woff'); print('df missing',len(miss))
  got=sub('AlimamaDongFangDaKai-Regular.ttf',miss,'build/df.ttf'); f=TTFont('build/df.ttf'); f.flavor='woff2'; f.save(G+'fonts/r504_df_sup.woff2')
  json.dump({'range':ranges(got),'n':len(got)},open('build/df.json','w')); print('got',len(got))
