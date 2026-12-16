// Pick a lighter initial render on touch devices without changing map or missions.
export function mobileStartPolicy({touch=false,mode=null,photo=false}={}){
 const light=!photo&&(mode==='leger'||(touch&&mode!=='normal'));
 return {light,lazyStudio:light,materialMaps:light?['Diffuse']:null,environment:!light,antialias:!light&&!touch};
}
export function mobileReloadUrl(source){
 const url=new URL(source);
 url.searchParams.set('mobile','leger');
 url.searchParams.delete('vue');
 return url.href;
}
