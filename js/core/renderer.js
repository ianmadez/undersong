'use strict';
/* ───────────── renderer ───────────── */
const NEAR=.3,FAR=60000;
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,/* the world is drawn into its own targets, so the page needs neither of these */depth:false,stencil:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.autoClear=true;
/* the card doing the drawing, shown beside the frame rate */const GPU=(()=>{try{const g=renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info'),s=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));return(s.match(/(?:NVIDIA |AMD |Intel\(R\) |Apple )[^(,]*(?:\(TM\)[^(,]*)?/)||[s])[0].replace(/\((?:R|TM)\)/g,'').replace(/ (Direct3D|OpenGL|Laptop).*/,'').trim().slice(0,40)}catch{return''}})();
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xd88050,.00062);
const camera=new THREE.PerspectiveCamera(52,1,NEAR,FAR);
const hemi=new THREE.HemisphereLight(0x5f8fb0,0x7a3520,.95);scene.add(hemi);
/* the staff's lamp, only lit in caves */
const lamp=new THREE.PointLight(0xffb37a,0,34,1.6);scene.add(lamp);
const sun=new THREE.DirectionalLight(0xffc489,5.6);
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;
sun.shadow.camera.near=10;sun.shadow.camera.far=900;scene.add(sun,sun.target);

/* big rock and hulls at a grazing sun need a wider shadow bias than the player does, or they speckle themselves */
const wideBias=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('directionalLightShadow.shadowBias','min(directionalLightShadow.shadowBias,-.0011)'))},solid=m=>{m.onBeforeCompile=wideBias;return m};
/* every solid object goes through here; layer 1 = casts into the far shadow map */
function mesh(g,m,sh=true){const o=new THREE.Mesh(g,m);o.castShadow=sh;o.receiveShadow=true;if(sh)o.layers.enable(1);return o}
