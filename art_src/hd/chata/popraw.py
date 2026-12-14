"""Izba po podniesieniu gromnicy i po zdjęciu maski, z jednego obrazu izba.png.
Uruchom: python art_src/hd/chata/popraw.py (Pillow, numpy, opencv-python)"""
from pathlib import Path
import numpy as np, cv2
from PIL import Image
here=Path(__file__).parent
out=here.parents[2]/'assets'/'chata'
src=np.asarray(Image.open(here/'izba.png').convert('RGB')).astype(np.float32)
im=src.copy()
low=lambda a,s:cv2.GaussianBlur(a,(0,0),s)

def patch(x0,y0,x1,y1,piece,soft,keep=.0):
    """Wkleja kawałek malarski z miękkim brzegiem (lewo, góra, prawo, dół)."""
    h,w=y1-y0,x1-x0
    a=np.ones((h,w),np.float32)
    l,t,r,b=soft
    X=np.arange(w)[None,:];Y=np.arange(h)[:,None]
    for v,n in ((X,l),(Y,t),(w-1-X,r),(h-1-Y,b)):
        if n:a=a*np.clip((v+.5)/n,0,1)
    a=(a*a*(3-2*a))[...,None]
    im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-a)+piece*a

def level(piece,target,s=18):
    """Przenosi na kawałek jasność otoczenia, zostawia fakturę."""
    return np.clip(piece*(target+6)/(low(piece,s)+6),0,255)

# ---------------------------------------------------------------- gromnica
# ściana na lewo od framugi
rows=np.r_[282:548,548:490:-1]
side=src[rows,1062:1108]
strip=np.concatenate([side[:,::-1],side],1)[:,:86]
patch(1100,282,1186,606,strip,(10,22,8,0))
# framuga w dół
post=src[138:302,1164:1262]
patch(1164,282,1262,446,post,(5,22,0,0))
# deska pod parapetem
below=src[496:604,1284:1452][:,::-1]
patch(1112,496,1292,604,np.concatenate([below,src[496:604,1284:1296]],1),(26,8,8,0))
# parapet, lewy koniec odbity z prawego
end=src[424:504,1530:1664][:,::-1]
glow=low(src,14)[424:504,1290:1300].mean(1,keepdims=True)
end=level(end,np.repeat(glow,end.shape[1],1)*np.linspace(.72,1,end.shape[1])[None,:,None])
patch(1150,424,1284,504,end,(0,0,0,0))
mid=src[424:504,1290:1330]
patch(1262,424,1302,504,level(mid,np.repeat(glow,40,1)),(18,0,12,0))
# blat
table=src[598:676,1300:1486]
edge=low(src,16)[598:676,1300:1312].mean(1,keepdims=True)
table=level(table,np.repeat(edge,186,1),16)
patch(1104,598,1290,676,table,(22,5,10,16))

# bez płomienia stół i ściana nie świecą już same
yy,xx=np.mgrid[0:941,0:1672].astype(np.float32)
hot=np.exp(-(((xx-1200)/300)**2+((yy-560)/190)**2))
lamp=im*(1-.46*hot[...,None])
grey=lamp.mean(2,keepdims=True)
lamp=lamp+(grey-lamp)*(.3*hot[...,None])
bare=np.clip(lamp*.86,0,255)

# ---------------------------------------------------------------- maska
def unmask(a):
    b=a.copy();x0,x1,y0,y1=838,1006,112,352
    fold=lambda a:np.concatenate([a[:,::-1],a,a[:,::-1],a],1)[:,:168]
    left=fold(b[y0:y1,x0-46:x0]);right=fold(b[y0:y1,x1:x1+46][:,::-1])[:,::-1]
    t=np.linspace(0,1,168)[None,:,None]
    s=t*t*(3-2*t);p=left*(1-s)+right*s
    m=np.ones((y1-y0,168),np.float32);m=np.minimum(m,np.clip((np.arange(y1-y0)+.5)/10,0,1)[:,None])
    m=np.minimum(m,np.clip((y1-y0-np.arange(y1-y0)-.5)/30,0,1)[:,None])[...,None]
    b[y0:y1,x0:x1]=b[y0:y1,x0:x1]*(1-m)+p*m
    return b
empty=unmask(bare)
# przez maskę świat traci barwę, zostaje czerwona nić
lum=empty@np.array([.3,.59,.11],np.float32)
r,g_,b_=empty[...,0],empty[...,1],empty[...,2]
red=np.clip((r/(g_+3)-1.55)/.45,0,1)*np.clip((r-30)/30,0,1)
zone=np.zeros_like(lum);zone[312:342,676:726]=1;zone[738:892,676:905]=1
red=low(red*low(zone,6),1.1)
cold=np.stack([lum*.82,lum*.83,lum*.86],-1)
mask_view=cold*(1-red[...,None])+empty*np.array([2.,.75,.8],np.float32)*red[...,None]
def save(a,n):Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(out/n,quality=92)
save(bare,'bez_gromnicy.webp');save(mask_view,'przez_maske.webp')

# ---------------------------------------------------------------- przedmioty do ręki
def cut(x0,y0,x1,y1,poly,name):
    a=np.zeros((y1-y0,x1-x0),np.uint8)
    for p in poly:cv2.fillPoly(a,[np.int32([[x-x0,y-y0] for x,y in p])],255)
    a=cv2.GaussianBlur(a,(0,0),1.1)
    Image.fromarray(np.dstack([src[y0:y1,x0:x1].astype(np.uint8),a]),'RGBA').save(out/name,quality=92)
ring=[(1198+44*np.cos(a),351+44*np.sin(a)) for a in np.radians(np.arange(145,396,5))]
ring+=[(1198+37.5*np.cos(a),352+37.5*np.sin(a)) for a in np.radians(np.arange(395,144,-5))]
cut(1100,296,1296,672,[ring,[(1111,421),(1140,404),(1170,389),(1170,374),(1184,364),(1190,356),(1207,356),(1213,364),(1228,374),(1228,389),(1256,404),(1284,421),(1276,428),(1274,620),(1284,646),(1256,652),(1254,662),(1236,662),(1230,648),(1160,646),(1150,656),(1136,656),(1142,646),(1124,650),(1112,646),(1121,622),(1121,430)]],'gromnica.webp')
cut(836,96,1010,332,[[(851,215),(858,200),(880,188),(905,181),(925,179),(950,182),(975,190),(992,202),(999,222),(998,250),(990,272),(996,310),(984,316),(962,296),(944,292),(934,314),(924,319),(914,312),(904,292),(884,296),(866,308),(856,314),(856,290),(848,262)]],'maska.webp')
