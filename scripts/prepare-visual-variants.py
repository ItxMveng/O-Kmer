"""Recolour baked clothing/paint only; never change the source geometry or maps.
Requires Pillow and NumPy. Derived maps retain the source asset's attribution.
"""
import io,json,struct,pathlib
import numpy as np
from PIL import Image,ImageFilter
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'dist/assets/variants';OUT.mkdir(exist_ok=True)
def image(path,name):
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);binary=b[28+n:];im=next(x for x in j['images'] if x.get('name')==name);v=j['bufferViews'][im['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(binary[o:o+v['byteLength']])).convert('RGB')
def make(im,base,colors,kind):
 a=np.asarray(im,dtype=np.float32)/255;hsv=np.asarray(im.convert('HSV'),dtype=np.float32)/255;h,s,v=hsv.transpose(2,0,1);r,g,b=a.transpose(2,0,1)
 if kind=='car':
  # Yellow body paint, not the dark glass, tyres or silver wheel surfaces.
  mask=((h>.085)&(h<.205)&(s>.19)&(r>b*1.14)&(g>b*1.1)&(v>.27)).astype(np.float32)
 else:
  # The source's khaki garments are distinct from its peach skin, white hair and dark shoes.
  mask=((h>.075)&(h<.165)&(s>.075)&(s<.32)&(v>.27)&(v<.87)&((r-g)<.095)&((g-b)>.017)).astype(np.float32)
 mask=np.asarray(Image.fromarray((mask*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.65)),dtype=np.float32)/255
 l=a@np.array([.2126,.7152,.0722]);
 for name,col in colors.items():
  c=np.array(col,dtype=np.float32)/255;c_l=c@np.array([.2126,.7152,.0722]);ref=.66 if kind=='car' else .51
  # Retain wrinkles, lighting and texture variation while changing chroma.
  result=np.clip((l[...,None]/ref)*c[None,None,:],0,1)
  out=np.clip(a*(1-mask[...,None])+result*mask[...,None],0,1)
  Image.fromarray((out*255).astype('uint8')).save(OUT/f'{base}-{name}.webp',quality=90)
make(image(ROOT/'dist/assets/taxi-sedan.glb','diffuse'),'sedan',{'silver':(165,171,174),'white':(216,216,205),'blue':(66,86,111),'red':(128,49,44)},'car')
make(image(ROOT/'data/person-original.glb','baseColor'),'person',{'blue':(68,94,129),'green':(78,100,77),'red':(125,68,61),'cream':(187,177,150),'grey':(102,105,109),'violet':(107,83,115)},'person')
