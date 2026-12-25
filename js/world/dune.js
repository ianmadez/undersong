'use strict';
/* The dune height function (JS and GLSL twins), the shared atmosphere, shader noise. */
/* The dune field exists twice, once per side of the bus. Keep both in step. */
function dune(x,z){
  const wx=x+38*sin(z*.0061+1.3)+14*sin(z*.017+x*.004), wz=z+30*sin(x*.0053);
  const a=1-abs(sin(wx*.0062+.7*sin(wz*.0031))), b=1-abs(sin(wx*.021+wz*.009+2*sin(wz*.006)));
  return 46*Math.pow(a,1.7)*(.58+.42*sin(wz*.0049+wx*.002))+6.5*Math.pow(b,1.5)+.9*sin(wx*.05+wz*.033);
}
const DUNE=`
float dune(vec2 p){
  float wx=p.x+38.*sin(p.y*.0061+1.3)+14.*sin(p.y*.017+p.x*.004), wz=p.y+30.*sin(p.x*.0053);
  float a=1.-abs(sin(wx*.0062+.7*sin(wz*.0031))), b=1.-abs(sin(wx*.021+wz*.009+2.*sin(wz*.006)));
  return 46.*pow(max(a,0.),1.7)*(.58+.42*sin(wz*.0049+wx*.002))+6.5*pow(max(b,0.),1.5)+.9*sin(wx*.05+wz*.033);
}
`;
const AIR=`
const vec3 CRED=vec3(${f(CRED.x)},${f(CRED.y)},${f(CRED.z)});
#define SUNT fogColor
#define SUN (fogColor.y>-.05?fogColor:CRED)
vec3 skyBase(vec3 d){
  float y=max(d.y,0.), s=max(dot(d,SUNT),0.), h=SUNT.y, noon=smoothstep(.27,.72,h), n=smoothstep(.02,-.17,h), low=smoothstep(.17,.0,h)*(1.-n);
  float a=smoothstep(0.,.26,y), b=smoothstep(.12,.7,y);
  vec3 c=mix(vec3(.60,.27,.17),vec3(.17,.185,.235),smoothstep(0.,.26,y));
  c=mix(c,vec3(.012,.042,.075),smoothstep(.12,.7,y));
  c=mix(c,mix(mix(vec3(.55,.43,.35),vec3(.24,.32,.42),a),vec3(.04,.115,.21),b),noon*.85);
  /* sunset: a red band all round, deepest on the sun's side */
  c=mix(c,mix(mix(vec3(.62,.15,.075),vec3(.17,.075,.13),a),vec3(.012,.02,.055),b)*(.45+.75*pow(s,1.5)),low*.85);
  c=mix(c,mix(mix(vec3(.030,.052,.066),vec3(.010,.020,.036),a),vec3(.002,.005,.013),b)+vec3(.014,.036,.042)*pow(max(dot(d,CRED),0.),3.),n);
  return c+mix(vec3(1.,.52,.22),vec3(1.,.30,.10),low)*(pow(s,4.)*.30+pow(s,28.)*.55)*smoothstep(-.16,.02,h)*(1.-.45*noon);
}
vec3 airMix(vec3 col,vec3 rel,float camY,float dens){
  float L=length(rel); vec3 d=rel/max(L,.001);
  float hf=exp(-max(camY+rel.y*.6-15.,0.)*.0075);
  float a=1.-exp(-L*dens*hf);
  return mix(col,skyBase(normalize(vec3(d.x,max(d.y,.012),d.z))),a);
}`;
const AIRU='uniform vec3 fogColor;\n'+AIR;/* for hand-written shaders: also give them fogColor:{value:scene.fog.color} */
const NOISE=`
float hs(vec2 p){p=mod(p,8192.);/* keeps its grain far from the start */vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),g=fract(p);g*=g*(3.-2.*g);return mix(mix(hs(i),hs(i+vec2(1,0)),g.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),g.x),g.y);}
`;

/* every built-in material picks up this atmosphere through the fog chunks */
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFogP;\n#endif';
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFogP=mvPosition.xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nvarying vec3 vFogP;\nuniform vec3 fogColor;\nuniform float fogDensity;\n'+AIR+'\n#endif';
THREE.ShaderChunk.fog_fragment='#ifdef USE_FOG\ngl_FragColor.rgb=airMix(gl_FragColor.rgb,(vec4(vFogP,0.)*viewMatrix).xyz,cameraPosition.y,fogDensity);\n#endif';
