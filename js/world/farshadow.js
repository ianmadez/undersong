'use strict';
/* A second, 1.3 km wide sun shadow map for the sand only. The normal shadow map stays tight around the
   player for crisp contact shadows; this one lets spires, ribs and the worm throw shadows across dunes.
   It only removes direct light, so where both maps overlap nothing is darkened twice. */
const FarShadow=(()=>{const N=2048,E=640,rt=new THREE.WebGLRenderTarget(N,N,{depthBuffer:true});rt.depthTexture=new THREE.DepthTexture(N,N);rt.depthTexture.type=THREE.UnsignedIntType;
  const cam=new THREE.OrthographicCamera(-E,E,E,-E,10,2600);cam.layers.set(1);const mat=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide});
  const M=new THREE.Matrix4(),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);let n=0;const last=V(1e9,0,0);
  return{tex:rt.depthTexture,M,render(r,p){if(n++%(Worm.active?3:20)&&last.distanceToSquared(p)<900)return;last.copy(p);const s=E*2/N*8;cam.position.set(Math.round(p.x/s)*s,0,Math.round(p.z/s)*s);const t=cam.position.clone();cam.position.addScaledVector(SUN,1300);cam.lookAt(t);cam.updateMatrixWorld();
    M.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    const a=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;scene.overrideMaterial=mat;r.setRenderTarget(rt);r.clear();r.render(scene,cam);scene.overrideMaterial=null;r.shadowMap.autoUpdate=a}}})();
U.uFS={value:FarShadow.tex};U.uFM={value:FarShadow.M};
