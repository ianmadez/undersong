'use strict';
/* ───────────── sky, ringed giant, moons ───────────── */
const sky=new THREE.Mesh(new THREE.SphereGeometry(7000,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uT:U.uT,fogColor:{value:scene.fog.color}},
vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;}',
fragmentShader:AIRU+NOISE+`
varying vec3 vD;uniform float uT;
void main(){
  vec3 d=normalize(vD), c=skyBase(d);
  /* what the Creditor and its rings cover: no star shows through them */
  vec3 G=normalize(vec3(.62,.27,-.74)), Ux=normalize(cross(vec3(0,1,0),G)), Vy=cross(G,Ux); float k=dot(d,G),occ=0.;
  if(k>.1){vec2 q=vec2(dot(d,Ux),dot(d,Vy))/k/.36,r=mat2(cos(-.42),sin(-.42),-sin(-.42),cos(-.42))*q;float er=length(vec2(r.x,r.y/.2));occ=max(1.-smoothstep(.985,1.,length(q)),smoothstep(1.32,1.42,er)*(1.-smoothstep(2.25,2.4,er))*.85);}
  float stars=step(.9975,hs(floor(d.xz/(abs(d.y)+.25)*170.)))*smoothstep(.35,.8,d.y); c+=stars*.5*(1.-occ)*(1.-smoothstep(.2,.6,SUNT.y));
  float nt=smoothstep(.02,-.17,SUNT.y);
  if(nt>.01&&d.y>0.){vec2 g=d.xz/(d.y+.35);vec3 band=normalize(vec3(.5,.62,.6));float lane=smoothstep(.62,.30,vn(g*4.3+7.)),mw=exp(-pow(dot(d,band)*3.2,2.))*(.35+.65*vn(g*5.))*(.35+.65*vn(g*13.+4.))*(1.-.75*lane*exp(-pow(dot(d,band)*7.,2.)));
    /* the Creditor washes out the faint ones near it */float wash=1.-.8*pow(max(k,0.),5.),vis=nt*(1.-occ)*smoothstep(0.,.22,d.y);
    /* three layers, a few bright stars and very many faint ones, from ember red through white to blue */
    for(int i=0;i<3;i++){float sc=i==0?62.:i==1?135.:270.;vec2 q=g*sc+float(i)*17.,id=floor(q),fr=fract(q)-.5;float r=hs(id+float(i)*31.);
      if(r>(i==0?.975:i==1?.950:.90)-mw*.16){float m=hs(id+11.),mag=pow(m,i==0?5.:9.),tc=hs(id+5.),tw=1.-.35*(1.-smoothstep(.1,.6,d.y))*(.5+.5*sin(uT*(2.+m*5.)+r*900.));vec3 tint=tc<.22?vec3(1.,.62,.40):tc<.55?vec3(1.,.90,.78):vec3(.68,.82,1.);
        float dd=length(fr-(vec2(hs(id+2.),hs(id+3.))-.5)*.5),core=smoothstep(.12+.20*mag,.0,dd);c+=tint*core*tw*vis*(i==0?.35+3.2*mag:i==1?.20+1.4*mag:.13+.35*mag)*mix(wash,1.,mag);}}
    c+=mix(vec3(.034,.040,.060),vec3(.085,.055,.048),vn(g*3.))*mw*vis*wash*1.7;}
  c+=vec3(.040,.125,.140)*nt*(1.-occ)*(pow(max(k,0.),7.)*.55+pow(max(k,0.),30.)*.6);
  if(k>.1){
    vec2 q=vec2(dot(d,Ux),dot(d,Vy))/k; float R=.36, ct=cos(-.42), sn=sin(-.42);
    vec2 r=mat2(ct,sn,-sn,ct)*q; float rr=length(q)/R;
    /* the giant is lit from far outside this sky, so its own light never changes */const vec3 SG=vec3(-.7260,.2437,.6430);vec3 L=vec3(dot(SG,Ux),dot(SG,Vy),-dot(SG,G));
    float haze=smoothstep(-.02,.34,d.y);
    vec2 e=vec2(r.x,r.y/.2)/R; float er=length(e);
    float bands=.35+.65*vn(vec2(er*34.,3.)); bands*=smoothstep(1.32,1.42,er)*(1.-smoothstep(2.25,2.4,er))*(1.-.85*smoothstep(.03,.0,abs(er-1.88)));
    float front=step(r.y,0.);
    if(rr<1.){
      vec3 n=vec3(q/R,sqrt(max(0.,1.-rr*rr))); float lat=r.y/R;
      float b=vn(vec2(lat*11.+vn(vec2(r.x*9.,lat*16.))*.7,1.7));
      vec3 pc=mix(vec3(.17,.34,.37),vec3(.82,.58,.44),b); pc=mix(pc,vec3(.40,.17,.18),smoothstep(.6,.9,vn(vec2(lat*24.,8.))));
      float li=smoothstep(-.12,.75,dot(n,L)); float shade=1.-.5*smoothstep(.1,.0,abs(lat-.13));
      float edge=1.-smoothstep(.985,1.,rr);
      float rim=pow(max(n.z,0.),.55); c=mix(c,c*.22+pc*pc*li*shade*rim*mix(.62,.54,nt),edge*haze*.94);
      c+=vec3(.12,.42,.5)*pow(rr,7.)*li*.22*haze*edge;
    }
    c=mix(c,vec3(.55,.40,.31)*(1.-.45*nt),bands*.55*haze*(rr<1.?front:1.));
  }
  vec3 M=normalize(vec3(-.82,.52,-.25)); float m=length(d-M);
  if(m<.03){float s=vn(d.xy*160.);vec3 mn=normalize((d-M)*32.-M*.4);c=mix(c,vec3(.8,.74,.7)*(.6+.4*s)*max(.08,dot(mn,normalize(vec3(-.3,.3,.9))))*(1.-.5*nt),1.-smoothstep(.028,.03,m));}
  float s=dot(d,SUNT); c+=vec3(1.,.82,.58)*(smoothstep(.99945,.9997,s)*22.+pow(max(s,0.),700.)*2.);
  c+=vec3(.5,.3,.2)*pow(vn(vec2(atan(d.z,d.x)*5.+uT*.006,d.y*34.)),3.)*smoothstep(.0,.08,d.y)*(1.-smoothstep(.16,.42,d.y))*.35*mix(1.,.05,nt);
  gl_FragColor=vec4(c,1.);
}`}));sky.frustumCulled=false;sky.renderOrder=90;scene.add(sky);

