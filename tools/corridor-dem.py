"""Read numeric Terrarium elevation samples from cached AWS terrain tiles."""
import math,sys,json
from pathlib import Path
from PIL import Image
cache=Path(sys.argv[1])
lon,lat=map(float,sys.argv[2:])
tiles={}
def sample(x,y):
    key=x//256,y//256
    if key not in tiles:
        tiles[key]=Image.open(cache/f'axis-dem-{key[0]}-{key[1]}.png')
    r,g,b=tiles[key].getpixel((x%256,y%256))[:3]
    return r*256+g+b/256-32768
def height(i,j):
    a=lon+(i-12)*650/12/111320/math.cos(math.radians(lat))
    b=lat-(j-12)*650/12/111320
    u=(a+180)/360*4096*256-.5
    v=(1-math.asinh(math.tan(math.radians(b)))/math.pi)*2048*256-.5
    x,y=math.floor(u),math.floor(v)
    return round(sum(sample(x+k,y+l)*abs(1-k-(u-x))*abs(1-l-(v-y)) for k in (0,1) for l in (0,1)),2)
grid=[[height(i,j) for i in range(25)] for j in range(25)]
print(json.dumps(dict(origin=[lon,lat],extent=650,size=25,grid=grid,minElevation=min(map(min,grid)),maxElevation=max(map(max,grid)),source='AWS Terrain Tiles / Mapzen',sourceUrl='https://registry.opendata.aws/terrain-tiles/',dataset='terrarium-z12')))
