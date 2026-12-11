# légendes façon TikTok : texte blanc contour noir, ou bloc blanc/jaune, emoji couleur
from PIL import Image, ImageDraw, ImageFont
import re, sys, json
INTER='/usr/share/fonts/truetype/inter/Inter-Black.ttf'
EMO='/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'
import glob
def ff(pat):
    g=glob.glob('/usr/share/fonts/**/'+pat,recursive=True); return g[0] if g else None
INTER='/usr/share/fonts/opentype/inter/Inter-Black.otf'; EMO=ff('NotoColorEmoji.ttf')
EMO_RE=re.compile('([\U0001F000-\U0001FAFF☀-➿⭐⭕✀-➿️‍\U0001F1E6-\U0001F1FF]+)')
_ef=ImageFont.truetype(EMO,109)
def emoji_img(s,size):
    im=Image.new('RGBA',(int(109*1.3*len(s))+20,140),(0,0,0,0)); d=ImageDraw.Draw(im); d.text((0,0),s,font=_ef,embedded_color=True)
    bb=im.getbbox() or (0,0,1,1); im=im.crop(bb); h=int(size*1.05); return im.resize((max(1,int(im.width*h/im.height)),h),Image.LANCZOS)
def segs(line):
    return [p for p in EMO_RE.split(line) if p]
def measure(line,font,size):
    w=0
    for p in segs(line):
        if EMO_RE.fullmatch(p): w+=emoji_img(p,size).width+int(size*.08)
        else: w+=font.getlength(p)
    return int(w)
def wrap(text,font,size,maxw):
    out=[]
    for para in text.split('\n'):
        cur=''
        for wd in para.split(' '):
            t=(cur+' '+wd).strip()
            if measure(t,font,size)<=maxw or not cur: cur=t
            else: out.append(cur); cur=wd
        out.append(cur)
    return out
def render(text,style='outline',size=74,maxw=900,hl=None):
    """style: outline (blanc contour noir) | box (fond blanc texte noir) | yellow (fond jaune) | red"""
    font=ImageFont.truetype(INTER,size)
    if style=='outline': text=text.replace(' ',' \u2009')
    lines=wrap(text,font,size,maxw); lh=int(size*1.22)
    W=1080; H=lh*len(lines)+80; im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    y=40
    for ln in lines:
        w=measure(ln,font,size); x=(W-w)//2
        if style in('box','yellow','red','black'):
            bg={'box':(255,255,255,255),'yellow':(255,214,10,255),'red':(254,44,85,255),'black':(0,0,0,235)}[style]
            d.rounded_rectangle((x-26,y-8,x+w+26,y+lh-2),radius=22,fill=bg)
        fg=(255,255,255,255) if style in('outline','red','black') else (10,10,10,255)
        cx=x
        for p in segs(ln):
            if EMO_RE.fullmatch(p):
                e=emoji_img(p,size); im.alpha_composite(e,(int(cx),int(y+size*.08))); cx+=e.width+int(size*.08)
            else:
                col=fg
                if hl and any(h in p for h in hl): pass
                if style=='outline': d.text((cx,y),p,font=font,fill=fg,stroke_width=max(6,size//9),stroke_fill=(0,0,0,255))
                else: d.text((cx,y),p,font=font,fill=col)
                cx+=font.getlength(p)
        y+=lh
    return im.crop((0,0,W,y+40))
if __name__=='__main__':
    a=json.loads(sys.argv[1]); render(**a).save(sys.argv[2])
