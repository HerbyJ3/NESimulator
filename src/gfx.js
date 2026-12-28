/* ===== graphics pass: indoor light, surface grain, contact shading (ambient occlusion), glow (bloom).
   Used in the closet for now. It turns itself off on Low and Medium resolution and on slow machines. ===== */
const FX={ok:false,force:false,off:false,lag:0,areas:{idf:1},get on(){ return this.ok&&!!W.cur&&!!this.areas[W.cur.name]&&(this.force||(!this.off&&!W.lowRes&&store.get('res','high')==='high')); },
  /* ten frames in a row under about 18 a second with the effects on: this machine is better off without them */
  pace(dt){ if(this.force||this.off) return; this.lag=this.on&&dt>.055?this.lag+1:0; if(this.lag>=10){ this.off=true; } }};
let ENV_IN=null;
/* tileable normal map made from smooth random bumps. cx, cy: bump size in pixels (stretch one for a brushed look) */
function nmap(n,cx,cy,str,rep){ const h=new Float32Array(n*n), sm=t=>t*t*(3-2*t);
  for(const [ax,ay,amp] of [[cx,cy,1],[Math.max(1,cx/3),Math.max(1,cy/3),.45]]){ const gw=Math.max(1,Math.round(n/ax)),gh=Math.max(1,Math.round(n/ay)),g=new Float32Array(gw*gh).map(()=>Math.random());
    for(let y=0;y<n;y++){const v=y/n*gh,y0=Math.floor(v),fy=sm(v-y0);for(let x=0;x<n;x++){const u=x/n*gw,x0=Math.floor(u),fx=sm(u-x0),a=g[(y0%gh)*gw+x0%gw],b=g[(y0%gh)*gw+(x0+1)%gw],c=g[((y0+1)%gh)*gw+x0%gw],d=g[((y0+1)%gh)*gw+(x0+1)%gw];h[y*n+x]+=amp*(a+(b-a)*fx+(c-a+(a-b+d-c)*fx)*fy);}} }
  const c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d'),im=q.createImageData(n,n),D=im.data;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*str,dy=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*str,l=Math.hypot(dx,dy,1),i=(y*n+x)*4;D[i]=(-dx/l*.5+.5)*255;D[i+1]=(dy/l*.5+.5)*255;D[i+2]=(1/l*.5+.5)*255;D[i+3]=255;}
  q.putImageData(im,0,0); const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(rep[0],rep[1]);return t; }
const pmat=o=>new THREE.MeshPhysicalMaterial(o);

class ScenePass extends THREE.Pass{
  constructor(){ super();
    this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4)});
    this.ao=new THREE.WebGLRenderTarget(2,2);
    const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.aoMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:vs,uniforms:{tDepth:{value:this.rt.depthTexture},uPI:{value:new THREE.Matrix4()},uP:{value:new THREE.Vector2()},uR:{value:.25},uK:{value:1.5}},fragmentShader:`
      precision highp float; uniform sampler2D tDepth; uniform mat4 uPI; uniform vec2 uP; uniform float uR,uK; varying vec2 vUv;
      vec3 vp(vec2 uv){ float d=texture2D(tDepth,uv).x; vec4 v=uPI*vec4(uv*2.-1.,d*2.-1.,1.); return v.xyz/v.w; }
      void main(){ if(texture2D(tDepth,vUv).x>=.99999){gl_FragColor=vec4(1.);return;}
        vec3 p=vp(vUv), n=normalize(cross(dFdx(p),dFdy(p)));
        float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832, o=0.;
        for(int i=0;i<14;i++){ float f=(float(i)+.5)/14., t=a+float(i)*2.39996; vec2 uv=vUv+vec2(cos(t),sin(t))*uR*sqrt(f)*uP/-p.z;
          vec3 v=vp(uv)-p; float l=length(v)+1e-6; o+=max(dot(n,v)/l-.15,0.)*max(0.,1.-l/(uR*1.7)); }
        gl_FragColor=vec4(vec3(clamp(1.-uK*o/14.,0.,1.)),1.); }`});
    this.mixMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:vs,uniforms:{tColor:{value:this.rt.texture},tAO:{value:this.ao.texture},tDepth:{value:this.rt.depthTexture},uT:{value:new THREE.Vector2()},uNF:{value:new THREE.Vector2(.05,220)}},fragmentShader:`
      precision highp float; uniform sampler2D tColor,tAO,tDepth; uniform vec2 uT,uNF; varying vec2 vUv;
      float lin(float d){ return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
      void main(){ vec4 c=texture2D(tColor,vUv); float z=lin(texture2D(tDepth,vUv).x), s=0., w=0.;
        for(int x=0;x<4;x++)for(int y=0;y<4;y++){ vec2 uv=vUv+(vec2(float(x),float(y))-1.5)*uT; float k=1./(1.+abs(lin(texture2D(tDepth,uv).x)-z)/(z*.01)); s+=texture2D(tAO,uv).r*k; w+=k; }
        gl_FragColor=vec4(c.rgb*(s/w),1.); }`});
    this.quad=new THREE.FullScreenQuad(this.aoMat); }
  setSize(w,h){ this.rt.setSize(w,h); const a=Math.max(1,w>>1),b=Math.max(1,h>>1); this.ao.setSize(a,b); this.mixMat.uniforms.uT.value.set(1/a,1/b); }
  render(r,write){ const u=this.aoMat.uniforms, m=CAM.projectionMatrix.elements;
    r.setRenderTarget(this.rt); r.render(W.cur.sc,CAM);
    u.uPI.value.copy(CAM.projectionMatrixInverse); u.uP.value.set(m[0]*.5,m[5]*.5); u.uR.value=W.view==='rack'&&!W.fly?.03:.3; u.uK.value=W.view==='rack'&&!W.fly?3:3.6;
    this.mixMat.uniforms.uNF.value.set(CAM.near,CAM.far);
    this.quad.material=this.aoMat; r.setRenderTarget(this.ao); this.quad.render(r);
    this.quad.material=this.mixMat; r.setRenderTarget(this.renderToScreen?null:write); this.quad.render(r); }
}
function fxInit(){
  THREE.RectAreaLightUniformsLib.init();
  const pm=new THREE.PMREMGenerator(R); ENV_IN=pm.fromScene(new THREE.RoomEnvironment(),.04).texture; pm.dispose();
  try{ FX.comp=new THREE.EffectComposer(R); FX.scene=new ScenePass(); FX.bloom=new THREE.UnrealBloomPass(new THREE.Vector2(256,256),.42,.3,2.4);
    FX.comp.addPass(FX.scene);FX.comp.addPass(FX.bloom);FX.comp.addPass(new THREE.OutputPass()); FX.ok=true; }catch(e){ console.warn(e); FX.ok=false; }
}
function fxSize(){ if(!FX.ok) return; FX.comp.setPixelRatio(R.getPixelRatio()); FX.comp.setSize(innerWidth,innerHeight); }
/* the room's extra dressing follows whether the effects are running */
function fxSync(){ const on=FX.on; if(FX.was===on) return; FX.was=on; const i=W.areas.idf; if(!i||!i.fx) return;
  const gl=on&&!i.fx.carpet; i.fx.mirror.visible=gl; i.fx.floor.transparent=gl; i.fx.floor.opacity=gl?.84:1; i.fx.floor.needsUpdate=true; i.fx.tube.emissiveIntensity=on?11:1.3; i.fx.screen.emissiveIntensity=on?2.6:.9; for(const m of i.fx.sys) m.emissiveIntensity=on?9:1.1; }
