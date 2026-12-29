/* 歌手ページへの入口: 棚の盤を粒にほどき、歌手ページが最初に置く盤と同じ場所で組み直す。
   w=0で棚の盤、w=1で歌手ページの盤。どちらのカメラで見た位置も計算し、画面の上で混ぜる */
export function makeGrains(T,r,small){
  const N=small?26000:70000,g=new T.BufferGeometry(),a=new Float32Array(N*3),d=new Float32Array(N*3),c=new Float32Array(N*3);
  for(let i=0;i<N;i++){let q=Math.sqrt(.0025+.9975*((i*.5698403)%1));const t=((i*.7548777)%1)*6.28318;a.set([q,t,q>.34?(Math.round(q*64)%2?1:-1):0],i*3);for(let j=0;j<3;j++)d[i*3+j]=Math.random()}
  g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('rnd',new T.BufferAttribute(d,3));const ca=new T.BufferAttribute(c,3);g.setAttribute('c',ca);
  const v=x=>({value:x}),u={A:v(new T.Matrix4()),B:v(new T.Matrix4()),w:v(0),spA:v(0),spB:v(0),s:v(new T.Vector2()),asp:v(1),on:v(0),i0:v(new T.Vector3()),i1:v(new T.Vector3())},fu={o:v(0)};
  const pts=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,
   vertexShader:`attribute vec3 rnd,c;uniform vec3 i0,i1;uniform mat4 A,B;uniform float w,spA,spB,asp,on;uniform vec2 s;varying vec4 vC;
   void main(){float q=position.x,t=position.y,k=clamp(w*1.75-(1.-q)*.4-rnd.x*.35,0.,1.),e=k*k*(3.-2.*k),b=sin(k*3.14159);b*=b;
    float a=t-spA,z=t-spB;vec4 P=A*vec4(vec2(cos(a),sin(a))*q*.4755,.004,1.),Q=B*vec4(q*cos(z),0.,-q*sin(z),1.);
    vec2 p=mix(P.xy/P.w,Q.xy/Q.w,e);float h=t*1.+e*4.5+rnd.y*1.6;p+=vec2(cos(h)/asp,sin(h))*b*(.10+.55*rnd.z*rnd.z*rnd.z);p.y+=b*.10*(rnd.y-.3);
    float th=mix(a,z,e),sh=pow(abs(cos(th-.9)),14.)*.42+pow(abs(cos(th+.5)),30.)*.2;sh*=step(.34,q)*(1.-b*.6);
    vec3 C=mix(c*(.82+.14*position.z),(q>.34?i0*(1.+.3*position.z):i1)*step(.075,q),smoothstep(.15,.8,e));vC=vec4(C+sh*mix(.55,.2,e)+b*.10,on);gl_Position=vec4(p,0.,1.);gl_PointSize=max(1.2,mix(s.x,s.y,e)*(1.-.35*b)*(.85+.3*rnd.z));}`,
   fragmentShader:`varying vec4 vC;void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vC;}`})),
   veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:fu,transparent:true,depthTest:false,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform float o;void main(){gl_FragColor=vec4(.0431,.0431,.051,o);}'}));
  pts.frustumCulled=veil.frustumCulled=false;pts.renderOrder=1;const sc=new T.Scene();sc.add(veil,pts);
  /* 歌手ページ(singers/<slug>/engine.js)の最初の場面と同じカメラと盤の置き方 */
  const cam=new T.PerspectiveCamera(32,1,.1,30),tilt=new T.Matrix4().makeRotationFromEuler(new T.Euler(.95,0,-.18)).scale(new T.Vector3(.82,.82,.82)).setPosition(0,1.02,0);
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  return{
    /* 盤の色と、まん中の紙の色(ジャケットの絵から拾う)をそろえる */
    dress(im,vinyl,ink){u.i0.value.set(...hex(ink[0]));u.i1.value.set(...hex(ink[1]));const x=Object.assign(document.createElement('canvas'),{width:64,height:64}).getContext('2d',{willReadFrequently:true});let px=null;try{x.drawImage(im,0,0,64,64);px=x.getImageData(0,0,64,64).data}catch{}
      const vc=hex(vinyl).map(k=>Math.max(k,.075));for(let i=0;i<N;i++){const q=a[i*3],t=a[i*3+1];if(q>.34||!px)c.set(vc,i*3);else{const X=Math.min(63,Math.floor((q/.34*Math.cos(t)*.5+.5)*64)),Y=Math.min(63,Math.floor((.5-q/.34*Math.sin(t)*.5)*64)),o=(Y*64+X)*4;c.set([px[o]/255,px[o+1]/255,px[o+2]/255],i*3)}}ca.needsUpdate=true},
    draw(w,fade,view,disc,spA,spB){const W=innerWidth,H=innerHeight,wide=W>=760,D=r.getPixelRatio(),ar=W/H,dist=3.95*(wide?Math.min(1.6,Math.max(1,1.62/(ar*.98))):Math.min(1.35,Math.max(1,.62/ar))*1.42);
      cam.aspect=ar;cam.position.set(0,1.45,dist);cam.lookAt(0,1,0);cam.setViewOffset(W,H,wide?-.17*W:0,(wide?.05:.2)*H,W,H);cam.updateMatrixWorld();
      u.A.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse).multiply(disc.matrixWorld);u.B.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(tilt);
      const f=(q,c0)=>q*H*D/(2*Math.tan(c0.fov*Math.PI/360)),e=disc.matrixWorld.elements,R0=f(.4755*Math.hypot(e[0],e[1],e[2])/Math.abs(view.position.z-e[14]),view),R1=f(.82/dist,cam),n=Math.sqrt(N);
      u.s.value.set(2.1*R0/n,2.1*R1/n);u.asp.value=ar;u.w.value=w;u.spA.value=spA;u.spB.value=spB;u.on.value=Math.min(1,w/.05);fu.o.value=fade;r.render(sc,cam)}}}
