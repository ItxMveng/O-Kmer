const aliases={LeftUpLeg:'L Thigh',RightUpLeg:'R Thigh',LeftLeg:'L Calf',RightLeg:'R Calf',LeftArm:'L UpperArm',RightArm:'R UpperArm',LeftForeArm:'L Forearm',RightForeArm:'R Forearm',LeftFoot:'L Foot',RightFoot:'R Foot',Hips:'Pelvis'};
export function canonicalBoneName(name=''){const n=name.replace(/^Bip0[12][ _]*/,'').replace(/_/g,' ');return aliases[n]||n;}
