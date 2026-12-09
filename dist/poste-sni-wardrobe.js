// Everyday silhouettes inspired by the colors in the street photo, not
// likenesses of its subjects. Reuse models shipped with the game.
const outfits=[
 {role:'woman',modelId:'Female_Adult_07',style:'ochre'},
 {role:'man',modelId:'Male_Adult_12',style:'blue'},
 {role:'woman',modelId:'Female_Adult_07',style:'cream'},
 {role:'man',modelId:'Business_Male_05'},
 {role:'woman',modelId:'Female_Adult_07',style:'red'},
];
export const sniOutfit=i=>outfits[i]?{...outfits[i]}:null;

// f007_body: isolate the matte brown jacket/cloth. Keep the face, hair,
// hands, shoe areas, denim and the exposed skin at the neckline unchanged.
export function sniJacketPixel(x,y,r,g,b){
 if(y>=.86||(y<.31&&(x<.21||x>.79))||(x>.435&&x<.565&&y>.39&&y<.55))return false;
 return r>=19&&r<=106&&r>g*1.17&&g>b*1.12&&r-b>=9;
}
