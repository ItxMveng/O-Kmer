// Round-robin spatial allocation: a global budget must not be consumed by
// the first streets in an OSM file or by the initial spawn neighborhood.
export function spatialOrder(items, point, {cell=200, score=()=>0}={}){
 const groups=new Map();
 for(const item of items){const [x,z]=point(item);if(!Number.isFinite(x)||!Number.isFinite(z))continue;const ix=Math.floor(x/cell),iz=Math.floor(z/cell),key=`${ix},${iz}`;if(!groups.has(key))groups.set(key,{ix,iz,items:[]});groups.get(key).items.push(item);}
 const cells=[...groups.values()].sort((a,b)=>a.ix-b.ix||a.iz-b.iz);
 for(const c of cells)c.items.sort((a,b)=>score(a)-score(b));
 const result=[];for(let i=0;;i++){let count=0;for(const c of cells)if(i<c.items.length){result.push(c.items[i]);count++;}if(!count)break;}
 return result;
}
export function sectorKey(x,z,cell=200){return `${Math.floor(x/cell)},${Math.floor(z/cell)}`;}
