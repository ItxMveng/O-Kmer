import fs from 'node:fs/promises';
import {fromUrl} from 'geotiff';
import proj4 from 'proj4';
import sharp from 'sharp';
const root=new URL('../',import.meta.url);
const read=async p=>JSON.parse((await fs.readFile(new URL(p,root),'utf8')).replace(/^\uFEFF/,''));
const world=await read('dist/data/yaounde-world.json');
const catalog=await read('data/satellite-clear.json');
const candidates=catalog.features.slice(0,2);const report=[];
for(const item of candidates){
 const bbox=world.bounds,projection='+proj=utm +zone=32 +datum=WGS84 +units=m +no_defs';
 const corners=[[bbox[0],bbox[1]],[bbox[0],bbox[3]],[bbox[2],bbox[1]],[bbox[2],bbox[3]]].map(p=>proj4('EPSG:4326',projection,p));
 const projected=[Math.min(...corners.map(p=>p[0])),Math.min(...corners.map(p=>p[1])),Math.max(...corners.map(p=>p[0])),Math.max(...corners.map(p=>p[1]))];
 const width=Math.ceil((projected[2]-projected[0])/10),height=Math.ceil((projected[3]-projected[1])/10);
 const tif=await fromUrl(item.assets.visual.href);const raster=await tif.readRasters({bbox:projected,width,height,interleave:true});
 const filename=`satellite-${item.id}.png`;await sharp(Buffer.from(raster),{raw:{width,height,channels:3}}).png().toFile(new URL('dist/data/'+filename,root).pathname.replace(/^\/([A-Z]:)/,'$1'));
 // SCL class proportions are local to the same crop, not the entire Sentinel tile.
 const sclTiff=await fromUrl(item.assets.scl.href);const scl=await sclTiff.readRasters({bbox:projected,width:Math.ceil(width/2),height:Math.ceil(height/2),interleave:true});
 const classes={};for(const v of scl)classes[v]=(classes[v]||0)+1;
 const cloudy=[3,8,9,10].reduce((n,k)=>n+(classes[k]||0),0)/scl.length;
 report.push({id:item.id,acquired:item.properties.datetime,tileCloudPercent:item.properties['eo:cloud_cover'],localCloudAndShadowPercent:Math.round(cloudy*10000)/100,filename,bounds:bbox,projectedBounds:projected,projection:'EPSG:32632',resolutionMeters:10,width,height,source:item.assets.visual.href,sclClasses:classes,usage:'Reference only; not automatically applied to the game geometry.'});console.log(JSON.stringify(report.at(-1)));
}
await fs.writeFile(new URL('dist/data/satellite-audit.json',root),JSON.stringify({provider:'Copernicus Sentinel-2 via Element 84 Earth Search',retrievedDate:'2026-12-03',candidates:report},null,2));
