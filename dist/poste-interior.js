import * as T from 'three';

// Fictional interior: boutique -> side passage -> open courtyard.
export function createPosteInterior(gasStage=false,home=false) {
  const scene = new T.Scene();
  scene.background = new T.Color('#b5c5ce');
  scene.add(new T.HemisphereLight('#fff1dc', '#84664f', 2));
  const sun = new T.DirectionalLight('#fff2d6', 2.4);
  sun.position.set(-5, 10, 4);
  scene.add(sun);
  const geometry = new T.BoxGeometry(1, 1, 1), materials = new Map(), obstacles = [];
  function box(x, y, z, w, h, d, color, solid = false) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({color, roughness: .88}));
    const mesh = new T.Mesh(geometry, materials.get(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    scene.add(mesh);
    if (solid) obstacles.push({x, z, w, d});
  }
  const wall = (x, z, w, d, color = '#d7bf9c') => box(x, 1.33, z, w, 2.66, d, color, true);
  box(0, -.13, 1.5, 8, .26, 7, '#c6b8a6');
  box(1.7, -.13, -3.2, 2.3, .26, 2.4, '#a98b71');
  box(.4, -.13, -6.7, 7.2, .26, 4.8, '#b48f72');
  box(0, 3, 1.5, 8, .21, 7, '#a8a397');
  box(1.7, 2.83, -3.2, 2.3, .15, 2.4, '#8a8c82');
  wall(-4, 1.5, .15, 7);
  wall(4, 1.5, .15, 7);
  wall(-2.6, 5, 2.8, .16);
  wall(2.6, 5, 2.8, .16);
  wall(-1.72, -2, 4.55, .16);
  wall(3.43, -2, 1.14, .16);
  wall(.55, -3.2, .15, 2.4);
  wall(2.85, -3.2, .15, 2.4);
  wall(-1.28, -4.4, 3.65, .15);
  wall(3.43, -4.4, 1.14, .15);
  wall(-3.2, -6.7, .15, 4.8, '#b89478');
  wall(4, -6.7, .15, 4.8, '#b89478');
  wall(.4, -9.1, 7.2, .16, '#b89478');
  if(home){
    box(-2.42,.39,.65,1.58,.78,2.1,'#615450',true);
    box(-2.42,.66,-.42,1.6,.47,.25,'#776661');
    box(-2.58,.68,2.58,1.22,.095,1.11,'#8e624a',true);
    for(const x of [-3.02,-2.14])for(const z of [2.2,2.93])box(x,.32,z,.1,.64,.1,'#5c5446',true);
    box(-2.58,.74,2.58,.52,.025,.42,'#e6d9bb');
    for(let i=0;i<3;i++)box(-2.74+i*.15,.8,2.58,.1,.075,.16,'#ba8144');
    box(1.7,.015,2.96,1.54,.03,1.16,'#88765a');
  }else{
    box(-2.15, .55, .65, 1.12, 1.1, 2.7, '#735844', true);
    box(-2.15, 1.12, .65, 1.25, .1, 2.8, '#86735e');
  }
  box(-3.46, 1, -1.08, .68, 2, 1.5, '#8b7666', true);
  for (const [i, color] of ['#ad5835', '#e3b543', '#46704c', '#56899a'].entries()) {
    for (let j = 0; j < 3; j++) box(-3.19, .45 + i * .42, -1.53 + j * .34, .18, .24, .24, color);
  }
  box(3.35, .35, -7.5, .7, .7, 1.7, '#78634a', true);
  box(-2.5, .28, -6.9, .8, .56, .8, '#566b67', true);
  const stations = [
    {id: 'exit', name: 'Retour à la rue', x: 0, z: 4.35},
    {id: 'counter', name: home?'Parler à tante Flo':'Parler au comptoir', x: -1.12, z: .65},
    {id: 'courtyard', name: 'Découvrir la cour', x: 1.7, z: -6.5}
  ];
  if(gasStage){
    box(3.57,.41,1.3,.55,.82,.87,'#75664f',true);
    box(3.57,.85,1.3,.46,.075,.68,'#454648');
    for(const z of [1.12,1.49])box(3.57,.899,z,.17,.025,.17,'#29292a');
    stations.push({id:'gas-dropoff',name:'Déposer la bouteille',x:2.55,z:1.55});
  }
  const halo = new T.TorusGeometry(.23, .028, 6, 24), green = new T.MeshBasicMaterial({color: '#5ac889'});
  for (const p of stations) {
    const mesh = new T.Mesh(halo, green);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(p.x, .035, p.z);
    scene.add(mesh);
    p.marker=mesh;
  }
  const zones = [[-4,-2,4,5], [.55,-4.55,2.85,-1.85], [-3.2,-9.1,4,-4.3]];
  return {
    finishGasDropoff(){
      const i=stations.findIndex(s=>s.id==='gas-dropoff');
      if(i>=0){scene.remove(stations[i].marker);stations.splice(i,1);}
    },
    scene, kind: 'poste-shop', stations, position: new T.Vector3(0,0,3.8),
    blocked(x,z,r=.22) {
      return !zones.some(([left, top, right, bottom]) => x >= left && x <= right && z >= top && z <= bottom)
        || obstacles.some(o => Math.abs(x-o.x)<o.w/2+r && Math.abs(z-o.z)<o.d/2+r);
    },
    nearest() {
      return stations.map(s => ({...s,d:Math.hypot(s.x-this.position.x,s.z-this.position.z)}))
        .filter(s => s.d<1.35).sort((a,b) => a.d-b.d)[0];
    },
    dispose() {
      geometry.dispose(); halo.dispose(); green.dispose();
      materials.forEach(m => m.dispose());
    }
  };
}
