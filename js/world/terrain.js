'use strict';
const HALF=48,LEVELS=13,CELL=.05;
function gridGeo(hole){const p=[],ix=[],N=HALF*2+1;for(let z=-HALF;z<=HALF;z++)for(let x=-HALF;x<=HALF;x++)p.push(x,0,z);
  for(let z=-HALF;z<HALF;z++)for(let x=-HALF;x<HALF;x++){if(hole&&x>=-hole&&x<hole&&z>=-hole&&z<hole)continue;const a=(z+HALF)*N+x+HALF;ix.push(a,a+N,a+1,a+1,a+N,a+N+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setIndex(ix);return g}
const sandMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.93,metalness:0});
sandMat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='varying vec3 vW;varying vec2 vBG;varying float vSh;uniform float uT;uniform vec4 uB['+NB+'];\nuniform vec3 uKey;\n#define SDIR uKey\n'+DUNE+DEF+s.vertexShader.replace('#include <begin_vertex>',`
    vec2 gi=position.xz; float cs=modelMatrix[0][0];
    float mk=smoothstep(.68,.94,max(abs(gi.x),abs(gi.y))/${HALF}.);
    gi-=fract(gi*.5)*2.*mk;
    vec2 wp=gi*cs+modelMatrix[3].xz;
    float hh=dune(wp); vBG=vec2(0.);
    vSh=1.; for(int i=1;i<=5;i++){float t=float(i*i)*9.; vSh=min(vSh,1.-smoothstep(-1.,4.5,dune(wp+SDIR.xz*t)-(hh+SDIR.y*t)));}
    for(int i=0;i<${NB};i++){vec2 q=wp-uB[i].xy; float r2=uB[i].z*uB[i].z; float e=uB[i].w*exp(-dot(q,q)/r2); hh+=e; vBG-=2.*q*e/r2;}
    hh+=defm(wp)+scarH(scar(wp));
    float lq=liq(wp); if(lq>.01){float nr=1.-smoothstep(25.,70.,distance(wp,uDC));
      hh+=lq*nr*(.055*sin(wp.x*3.3+uT*19.)*sin(wp.y*3.9-uT*16.)+.10*sin(wp.x*.7+wp.y*.5-uT*5.)*sin(wp.y*.9-wp.x*.3+uT*4.));}
    vW=vec3(wp.x,hh,wp.y);
    vec3 transformed=vec3(gi.x,hh,gi.y);`);
  s.fragmentShader=LAMPU+'varying vec3 vW;varying vec2 vBG;varying float vSh;uniform float uT;uniform vec4 uRip[4];uniform vec4 uCym;uniform sampler2D uFS,uCv;uniform vec4 uCvM;uniform mat4 uFM;uniform vec3 uGl,uBeam;uniform float uNight;\n'+DUNE+DEF+NOISE+s.fragmentShader
  .replace('#include <color_fragment>',`
    vec2 p=vW.xz; float dist=length(vW-cameraPosition);
    float ee=max(.3,dist*.004), h0=dune(p);
    vec2 gr=vec2(dune(p+vec2(ee,0.))-h0,dune(p+vec2(0.,ee))-h0)/ee+vBG;
    float slope=length(gr), dp=defm(p);
    /* worm furrows and old trails: slope, self-shadow and churned colour from the scar map */
    float lq=liq(p), sh=vSh;
    /* inside a cave the sand loses the sky, except in the pools under the openings */
    vec3 shade=vec3(.20,.24,.36); float cv=0.,pool=0.;
    {vec2 q=p-uCvM.xy;q=vec2(q.x*uCvM.z-q.y*uCvM.w,q.x*uCvM.w+q.y*uCvM.z)/344.+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 c=texture2D(uCv,q).rg;cv=c.r;pool=c.g*smoothstep(.25,.6,cv);shade=mix(shade,vec3(.62,.44,.34),cv);}} vec3 sc=scar(p); float sH=scarH(sc);
    vec3 scx=scar(p+vec2(.7,0.)),scy=scar(p+vec2(0.,.7));
    gr+=vec2(scarH(scx)-sH,scarH(scy)-sH)/.7;
    float churn=clamp(sc.r*.17+sc.g*.2,0.,.75), tread=sc.b*smoothstep(9.,20.,distance(p,uDC));
    gr+=vec2(scx.b-sc.b,scy.b-sc.b)*-.32*smoothstep(9.,20.,distance(p,uDC));
    if(churn>.004)for(int i=1;i<=3;i++){float t=float(i*i)*4.;sh=min(sh,1.-smoothstep(-.4,1.4,scarH(scar(p+SUN.xz*t))-(sH+SUN.y*t)));}
    vec2 dg=vec2(defm(p+vec2(.05,0.))-defm(p-vec2(.05,0.)),defm(p+vec2(0.,.05))-defm(p-vec2(0.,.05)))*10.;
    float det=1.-smoothstep(10.,60.,dist), mid=1.-smoothstep(60.,420.,dist);
    float calm=(1.-smoothstep(.32,.62,slope))*(1.-smoothstep(.006,.035,abs(dp)))*(1.-lq)*(1.-.85*churn);
    /* wind ripples at true size (~22 cm), forking where the warp field shears them */
    float fw=length(fwidth(p)); bool near=det>.001;
    float wob=near?vn(p*.45)*5.+vn(p*1.7)*1.6:0.;
    float ph=dot(p,vec2(.91,.41))*28.+wob*2., ph2=dot(p,vec2(.93,.36))*1.9+vn(p*.11)*9., ph3=dot(p,vec2(.88,.47))*.31+vn(p*.02)*8.;
    float a1=det*calm*(1.-smoothstep(.7,2.4,fw*28.))*(near?.45+.55*vn(p*.23):0.), a2=mid*(1.-smoothstep(.7,2.4,fw*2.4));
    /* a tideway: the ripples lie down, and pale threads of sand run along it */
    float tk=0.,tw=0.; if(dist<900.){float te=wayE(p);if(te<52.){/* TIDE.half is 41 */tk=(1.-smoothstep(24.,46.,te))*(1.-smoothstep(300.,900.,dist))*(1.-churn);
      float ln=vn(vec2(te*.20+vn(p*.012)*1.6,vn(p*.005)*4.)),fi=vn(vec2(te*.62+vn(p*.05)*1.8,vn(p*.014)*6.));tw=tk*(smoothstep(.46,.80,ln)*.75+smoothstep(.52,.88,fi)*.55*mid)*(.75+.25*sin(uT*.5+vn(p*.02)*9.));a1*=1.-.7*tk;a2*=1.-.55*tk;}}
    gr+=vec2(.91,.41)*(cos(ph)+.35*cos(2.*ph+.6))*.135*a1+vec2(.93,.36)*(cos(ph2)+.35*cos(2.*ph2))*.075*a2+vec2(.88,.47)*cos(ph3)*.05;
    if(near)gr+=(vec2(vn(p*31.),vn(p*31.+40.))-.5)*.2*det;
    if(abs(dp)>.0005||dot(dg,dg)>1e-6)gr+=dg*.7+(vec2(vn(p*17.),vn(p*17.+9.))-.5)*smoothstep(.01,.05,abs(dp))*.7;
    for(int i=0;i<4;i++){vec2 q=p-uRip[i].xy; float r=length(q)+.001,w=r-uRip[i].z*13.;
      gr-=.3*q/r*sin(w*3.)*exp(-w*w*.12)*exp(-uRip[i].z*1.5)*uRip[i].w;}
    if(churn>.01)gr+=(vec2(vn(p*.9),vn(p*.9+17.))-.5)*churn*.4+(vec2(vn(p*3.1),vn(p*3.1+5.))-.5)*churn*mid*.3;
    /* liquid sand: standing cells that jump out of phase, glossy like water over them */
    float cell=0.; if(lq>.01){vec2 lp=p+.25*vec2(sin(uT*3.+p.y*.8),cos(uT*2.6+p.x*.7));
      vec2 lw=vec2(cos(lp.x*7.+uT*21.)*sin(lp.y*8.-uT*18.),sin(lp.x*7.+uT*21.)*cos(lp.y*8.-uT*18.));
      gr+=lq*lw*.27*(1.-smoothstep(18.,70.,dist))+lq*.16*vec2(cos(p.x*.7+p.y*.5-uT*5.),sin(p.y*.9-p.x*.3+uT*4.));
      cell=smoothstep(.75,.1,abs(sin(lp.x*3.5)*sin(lp.y*4.)))*lq;}
    /* rust sand, black iron grains caught in ripple troughs and swept in bands, pale salt pans in the hollows */
    float n1=vn(p*.011), n2=vn(p*.06), gn=hs(floor(p*140.));
    vec3 sand=mix(vec3(.36,.125,.062),vec3(.60,.265,.125),n1*.55+n2*.45);
    float iron=smoothstep(.56,.82,vn(vec2(dot(p,vec2(.93,.36))*.16,dot(p,vec2(-.36,.93))*.035)+n2*1.5));
    sand=mix(sand,vec3(.105,.062,.066),iron*(.42+.4*smoothstep(.2,-.9,sin(ph2)))*(1.-.5*smoothstep(.4,.7,slope)));
    sand=mix(sand,vec3(.085,.05,.055),smoothstep(-.45,-1.,sin(ph))*a1*.2);
    float pan=smoothstep(7.,2.,h0+n1*5.)*smoothstep(.2,.06,slope)*(1.-smoothstep(.2,.6,cv));
    float ck=min(abs(vn(p*.55)-.5),abs(vn(p*.55+31.)-.5)); 
    sand=mix(sand,vec3(.66,.52,.42)*(.62+.38*smoothstep(.0,.035,ck)),pan*.8);
    sand=mix(sand,vec3(.68,.33,.16),smoothstep(.36,.6,slope)*.45);
    sand=mix(sand,vec3(.80,.50,.31),tw*.62);
    sand*=1.+(gn-.5)*.26*(1.-smoothstep(4.,22.,dist))+(near?.14*(vn(p*9.)-.5)*det:0.);
    sand*=clamp(1.+dp*11.,.26,1.1);
    sand=mix(sand,vec3(.25,.092,.05)*(.75+.5*vn(p*1.3)),churn*.4*(1.-smoothstep(.0,3.,sc.g)*.6));
    sand*=1.-.6*tread; sand=mix(sand,sand*.62+vec3(.12,.05,.025)*cell,lq*.8);
    vec2 wd=vec2(${f(WIND.x)},${f(WIND.z)});
    float st=vn(vec2(dot(p,wd)*.05-uT*1.3,dot(p,vec2(-wd.y,wd.x))*.75+vn(p*.05)*4.));
    sand=mix(sand,vec3(.74,.42,.24),smoothstep(.62,.98,st)*.42*(1.-smoothstep(90.,420.,dist)));
    /* cymatics: the struck sand gathers along standing-wave lines */
    vec2 cq=p-uCym.xy; float cr=length(cq), ca=atan(cq.y,cq.x);
    float pat=cos(cr*1.5-.6*sin(uCym.w))*cos(ca*8.)+cos(cr*2.6)*cos(ca*4.+1.57)*.8;
    float cym=smoothstep(.2,.02,abs(pat))*uCym.z*exp(-cr*.11)*smoothstep(.5,1.6,cr);
    sand=mix(sand,vec3(.80,.56,.38),cym*.7);
    vec3 nW=normalize(vec3(-gr.x,1.,-gr.y));
    diffuseColor.rgb=sand*mix(shade,vec3(1.),sh);`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.66,lq*.8);')
  /* sand already in a dune's shade has no sun left to lose, so nothing casts a second shadow on it */
  .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('? getShadow( directionalShadowMap','? (1.-sh)+sh*getShadow( directionalShadowMap'))
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>`+LAMPL+`
    {vec3 q=(uFM*vec4(vW,1.)).xyz;vec2 e=abs(q.xy-.5);float m=max(e.x,e.y);
     if(m<.499){float s=0.;for(int i=0;i<4;i++)s+=step(q.z-.0016,texture2D(uFS,q.xy+(vec2(float(i&1),float(i>>1))-.5)*.0009).r);
       float k=mix(s*.25,1.,smoothstep(.44,.498,m));k=mix(1.,k,smoothstep(14.,21.,distance(vW.xz,uDC)));/* close in, the sharp map does this, and the lamp must survive */reflectedLight.directDiffuse*=k;reflectedLight.directSpecular*=k;}}`)
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(nW,0.)).xyz);')
  .replace('#include <emissivemap_fragment>',`
    float gl=step(.996,hs(floor(p*70.)))*(1.-smoothstep(6.,20.,dist))*pow(max(0.,dot(reflect(normalize(vW-cameraPosition),nW),SUN)),5.);
    totalEmissiveRadiance+=vec3(1.,.75,.5)*gl*1.8*sh*(1.-.9*uNight)+vec3(.05,.42,.36)*cym*.12+sand*uBeam*pool*1.5;
    /* the Creditor lays a broken path of light over the crests between you and it */
    if(uNight>.01){vec3 Ve=normalize(cameraPosition-vW);float sp=max(dot(normalize(Ve+SUN),nW),0.);totalEmissiveRadiance+=vec3(.20,.52,.58)*uNight*sh*(1.-cv)*(pow(sp,14.)*.055+pow(sp,90.)*.16)*(.55+.9*hs(floor(p*9.))*smoothstep(90.,20.,dist)+.35);}
    /* at night, crushed skylode in the sand answers a murrow: fresh furrows and the ground above it glow */
    if(uNight>.01){float gd=distance(p,uGl.xy),wv=.5+.5*sin(gd*.16-uT*2.6),sp=pow(vn(p*2.3+uT*.15),3.)*2.2+.25;totalEmissiveRadiance+=vec3(.03,.42,.36)*sp*(uGl.z*exp(-gd*gd/5200.)*(.35+.65*wv)*.55+uNight*churn*.30);}`)};
const levels=[];{const g0=gridGeo(0),g1=gridGeo(HALF/2-3);
  for(let i=0;i<LEVELS;i++){const m=new THREE.Mesh(i?g1:g0,sandMat);m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=10+i;m.scale.set(CELL*2**i,1,CELL*2**i);scene.add(m);levels.push(m)}}
function centreTerrain(p){for(const m of levels){const s=m.scale.x*2;m.position.set(Math.round(p.x/s)*s,0,Math.round(p.z/s)*s)}}

