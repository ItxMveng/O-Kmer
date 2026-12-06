"""Extract mapped open space from the same OSM snapshot as the game."""
import json, math, pathlib, xml.etree.ElementTree as ET
root = pathlib.Path(__file__).resolve().parents[1]
osm = ET.parse(root / 'data/yaounde.osm').getroot()
nodes = {n.get('id'): n for n in osm.findall('node')}
ways = {w.get('id'): w for w in osm.findall('way')}
def tags(e): return {t.get('k'): t.get('v') for t in e.findall('tag')}
def point(n): return [round((float(n.get('lon'))-11.520)*111320*math.cos(math.radians(3.851)),2), round((3.851-float(n.get('lat')))*111320,2)]
def points(w): return [point(nodes[n.get('ref')]) for n in w.findall('nd') if n.get('ref') in nodes]
def local(p): return any(abs(x)<668 and abs(z)<668 for x,z in p)
def protected(t): return t.get('natural') in ('water','wetland','wood') or t.get('landuse') in ('forest','grass','farmland','military') or t.get('leisure') in ('pitch','garden','sports_centre','swimming_pool','playground','village_green')
areas=[]; water=[]; trees=[]
for n in nodes.values():
    p=point(n)
    if tags(n).get('natural')=='tree' and local([p]): trees.append(p)
for w in ways.values():
    t=tags(w);p=points(w)
    if not local(p): continue
    if protected(t) and len(p)>3 and p[0]==p[-1]: areas.append({'id':w.get('id'),'points':p,'tags':t})
    if t.get('waterway') in ('river','stream','ditch','canal') and len(p)>1: water.append({'id':w.get('id'),'points':p,'tags':t})
for rel in osm.findall('relation'):
    t=tags(rel)
    if not protected(t): continue
    pieces=[points(ways[m.get('ref')]) for m in rel.findall('member') if m.get('type')=='way' and m.get('role') in ('outer','') and m.get('ref') in ways]
    while pieces:
        ring=pieces.pop(0)
        if not ring: continue
        while ring[0]!=ring[-1]:
            found=False
            for i,p in enumerate(pieces):
                if p and p[0]==ring[-1]: ring+=p[1:];pieces.pop(i);found=True;break
                if p and p[-1]==ring[-1]: ring+=list(reversed(p))[1:];pieces.pop(i);found=True;break
            if not found: break
        if len(ring)>3 and ring[0]==ring[-1] and local(ring): areas.append({'id':rel.get('id'),'points':ring,'tags':t})
out={'source':'OpenStreetMap contributors','license':'ODbL-1.0','snapshot':'2026-12-03','areas':areas,'waterways':water,'trees':trees}
(root/'dist/data/landscape.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print(f'{len(areas)} mapped open areas, {len(water)} waterways, {len(trees)} trees')
