// Draws the bed, the light and every sheet of photo paper. One unit is one pixel on the page.
const LIGHT=`
uniform float uT,uNight;uniform vec2 uRes;uniform float uScroll;uniform vec4 uStops;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float phase(float y){return smoothstep(uStops.x,uStops.y,y)+smoothstep(uStops.y,uStops.z,y)+smoothstep(uNight,uStops.w,y);}
vec3 ramp(float d,vec3 a,vec3 b,vec3 c,vec3 e){return d<1.?mix(a,b,d):d<2.?mix(b,c,d-1.):mix(c,e,d-2.);}
// sunlight through a window with a tree outside; at night, one lamp
float sun(vec2 P,float d){
 float S=max(uRes.x,uRes.y)*.62;float a=-.42-.22*d;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*P/S;q.x+=q.y*.35;q.x+=.2;
 float cy=floor(q.y/1.7);vec2 c=vec2(q.x-.55-.35*sin(cy*2.3),mod(q.y,1.7)-.85);
 float e=.018+.03*d;vec2 g=abs(c)-vec2(.52,.66);float w=smoothstep(e,-e,max(g.x,g.y));
 w*=smoothstep(.0,e*1.6,abs(c.x)-.012)*smoothstep(.0,e*1.6,abs(c.y+.16)-.012);
 vec2 s=vec2(sin(uT*.5),cos(uT*.37))*.05;
 float l=ns(q*5.+s*3.)*.6+ns(q*11.+s*9.+4.)*.4;w*=mix(1.,smoothstep(.34,.56,l),.75);
 return w*(1.-smoothstep(2.1,2.8,d));}
vec3 lit(vec3 col,vec2 P,float d,float amt){
 vec3 warm=ramp(d,vec3(1.1,1.07,1.0),vec3(1.14,1.06,.92),vec3(1.24,1.0,.74),vec3(1.));
 vec3 sh=ramp(d,vec3(.84,.84,.95),vec3(.87,.83,.9),vec3(.84,.72,.8),vec3(1.));
 vec3 o=col*mix(vec3(1.),mix(sh,warm,sun(P,d)),amt);
 return o;}
`;
const DEFORM=`
uniform vec2 uSize,uDir,uTilt;uniform vec3 uPos;uniform float uTurn,uK,uPivot,uRz,uScale,uFold,uR,uD;
vec3 bend(vec2 p){
 vec3 q=vec3(p,0.);vec2 d=normalize(vec2(1.,-.8));float s=dot(p,d)-uFold;
 if(s>0.){float t=s/uR;float a=t<3.14159?uR*sin(t):-(s-3.14159*uR);q=vec3(p+d*(a-s),t<3.14159?uR*(1.-cos(t)):2.*uR);}
 float l0=dot(q.xy,uDir),l=l0+uPivot;vec2 side=q.xy-uDir*l0;float a=uTurn,A,Z,t2=a+uK*l;
 if(abs(uK)<1e-5){A=l*cos(a);Z=l*sin(a);}else{A=(sin(t2)-sin(a))/uK;Z=(cos(a)-cos(t2))/uK;}
 A-=q.z*sin(t2);Z+=q.z*cos(t2);
 vec3 r=vec3(side+uDir*A,Z);
 float cx=cos(uTilt.x),sx=sin(uTilt.x),cy=cos(uTilt.y),sy=sin(uTilt.y);
 r.yz=mat2(cx,sx,-sx,cx)*r.yz;r.xz=mat2(cy,sy,-sy,cy)*r.xz;
 float c=cos(uRz),n=sin(uRz);r.xy=mat2(c,n,-n,c)*r.xy;return r*uScale;}
vec4 cam(vec3 P){float w=uD-P.z;return vec4(P.xy*2./uRes*uD,1.002*w-20.02,w);}
`;
const V3='#version 300 es\nprecision highp float;\n';
const SH={
bed:[V3+`in vec2 a;void main(){gl_Position=vec4(a*2.,0.,1.);}`,V3+LIGHT+`uniform float uPx,uDim;out vec4 o;
float crease(vec2 p,float a,float w){float c=cos(a),n=sin(a);p=mat2(c,n,-n,c)*p;p.x+=(ns(p*vec2(.0032,.0011))-.5)*210.;float id=floor(p.x/w);float f=(fract(p.x/w)-.5)*w+(h21(vec2(id,a))-.5)*w*.5;float len=smoothstep(.38,.8,ns(vec2(p.y*.0019+id*7.3,id*3.1+a)));return len*exp(-f*f/(f>0.?900.:190.));}
float cloth(vec2 p){return crease(p,.55,330.)*11.+crease(p,-.9,470.)*9.+crease(p,1.35,390.)*7.+ns(p*.0042)*16.;}
void main(){vec2 P=vec2(gl_FragCoord.x/uPx,uRes.y-gl_FragCoord.y/uPx+uScroll);float d=phase(P.y);
 float h=cloth(P),hx=cloth(P+vec2(5,0))-h,hy=cloth(P+vec2(0,5))-h;
 vec3 base=ramp(d,vec3(.815,.765,.925),vec3(.985,.80,.765),vec3(.98,.67,.45),vec3(.125,.125,.33));
 vec3 dot1=ramp(d,vec3(.56,.44,.80),vec3(.89,.40,.47),vec3(.80,.27,.28),vec3(.27,.27,.56));
 vec3 dot2=ramp(d,vec3(.98,.93,.72),vec3(1.,.95,.80),vec3(1.,.86,.50),vec3(.44,.42,.70));
 // block printed flowers that follow the folds
 vec2 q=P+vec2(hx,hy)*3.5;float G=uRes.x<700.?92.:128.;vec2 id=floor(q/vec2(G));q.x+=mod(id.y,2.)*G*.5;id=floor(q/G);vec2 c=mod(q,G)-G*.5;
 float j=h21(id)*6.28;c=mat2(cos(j),-sin(j),sin(j),cos(j))*c*(128./G);float r=length(c),t=atan(c.y,c.x);
 float pet=smoothstep(1.2,-1.2,r-(9.5+4.5*cos(t*5.)));float mid=smoothstep(1.,-1.,r-3.2);float bad=.72+.28*ns(P*.35);
 base=mix(base,dot1,pet*bad*(d<1.?.6:d<2.?.5:.3));base=mix(base,dot2,mid*(d<1.?.9:.55));
 float sh=clamp(1.+(-hx*.06-hy*.085),.74,1.16);vec3 col=lit(base*sh,P,d,1.);
 float n=smoothstep(2.1,2.9,d);vec2 L=(gl_FragCoord.xy/uPx-uRes*vec2(.5,.52))/max(uRes.x,uRes.y);
 col+=n*vec3(.34,.20,.10)*exp(-dot(L,L)*7.)*(1.+.3*(sh-1.)*6.);
 col*=.985+.03*h21(floor(gl_FragCoord.xy));o=vec4(mix(col,vec3(.07,.03,.12),uDim),1.);}`],
sheet:[V3+`in vec2 a;`+LIGHT+DEFORM+`out vec2 vP,vW;out vec3 vN;out float vZ;
void main(){vec2 p=a*uSize;vec3 P=bend(p);vec3 X=bend(p+vec2(1.,0.))-P,Y=bend(p+vec2(0.,1.))-P;vN=normalize(cross(X,Y));P+=uPos;vZ=P.z;vP=p;
 vW=vec2(P.x+uRes.x*.5,uRes.y*.5-P.y+uScroll);gl_Position=cam(P);}`,
V3+LIGHT+`in vec2 vP,vW;in vec3 vN;in float vZ;uniform vec2 uSize,uDir,uFocus;uniform sampler2D tA,tB,tW;uniform float uHasA,uAspA,uAspB,uMode,uInk,uDim,uHeld,uBorder;uniform vec4 uLines;out vec4 o;
vec3 pic(sampler2D t,vec2 uv,float asp){vec2 f=uSize;float s=f.x/f.y;vec2 k=s>asp?vec2(1.,asp/s):vec2(s/asp,1.);uv=uv*k+(1.-k)*uFocus;return texture(t,uv).rgb;}
void main(){vec2 uv=vP/uSize+.5;uv.y=1.-uv.y;vec3 N=normalize(vN);bool front=gl_FrontFacing;if(!front)N=-N;
 vec2 b=uSize*.5-abs(vP);float ed=min(b.x,b.y);float d=phase(vW.y);vec3 col;
 vec2 bu=abs(uDir.x)>.5?vec2(1.-uv.x,uv.y):vec2(uv.x,1.-uv.y);
 if(front||uMode>.5){vec2 u=front?uv:bu;vec2 iu=(u-.5)*uSize/(uSize-2.*uBorder)+.5;
  col=front?pic(tA,iu,uAspA):pic(tB,iu,uAspB);if(uHasA<.5)col=vec3(.90,.87,.84);
  if(uBorder>.1)col=mix(vec3(.985,.975,.955),col,smoothstep(-.6,.6,(ed-uBorder)/max(fwidth(ed),.001)));
  float g=pow(max(dot(reflect(normalize(vec3(.25,-.55,-1.)),N),vec3(0,0,1)),0.),26.);col+=g*.22*smoothstep(.02,.2,1.-N.z);
 }else{col=vec3(.985,.962,.91);col-=.016*ns(vP*.9);vec2 q=mat2(.94,-.34,.34,.94)*(bu*uSize);col=mix(col,vec3(.63,.60,.66),texture(tW,q/vec2(230.,104.)).a*.27);
  if(uHasA>.5){float th=.10+.5*smoothstep(.15,1.,1.-N.z);vec2 iu=(uv-.5)*uSize/(uSize-2.*uBorder)+.5;if(ed>uBorder)col*=mix(vec3(1.),pic(tA,iu,uAspA)*.75+.42,th);}
  vec4 k=texture(tB,bu);float ln=(bu.y-uLines.x)/uLines.y;float ord=(floor(clamp(ln,0.,uLines.z-.01))+bu.x)/uLines.z;
  col=mix(col,k.rgb/max(k.a,.001),k.a*smoothstep(ord-.01,ord+.02,uInk*1.06-.02));}
 float di=dot(N,normalize(vec3(-.35,.55,1.)))/.83;col*=clamp((front?.5:.66)+(front?.5:.34)*di,.45,1.1);
 col=lit(col,vW,d,(1.-uHeld)*(front?.55:.62)*smoothstep(500.,0.,vZ));
 float n=smoothstep(2.1,2.9,d);col*=1.-.15*n;
 o=vec4(mix(col,vec3(.07,.03,.12),uDim*(1.-uHeld)),1.);}`],
shade:[V3+`in vec2 a;`+LIGHT+DEFORM+`out vec2 vP;out float vZ;void main(){vec2 p=a*(uSize+160.);vec3 P=bend(p);float z=max(P.z+uPos.z,0.);vZ=z;vP=p;P.xy+=uPos.xy+vec2(.30,-.42)*(z+5.);P.z=uPos.z>40.?1.:uPos.z-.4;gl_Position=cam(P);}`,
V3+LIGHT+`in vec2 vP;in float vZ;uniform vec2 uSize;uniform float uShade;out vec4 o;void main(){float s=7.+min(vZ,400.)*.17;vec2 g=abs(vP)-uSize*.5+s*.45;float e=length(max(g,0.))+min(max(g.x,g.y),0.);float al=smoothstep(s,-s,e)*mix(.42,.16,clamp(vZ/420.,0.,1.));o=vec4(.13,.04,.20,al*uShade);}`]};
export function start(cv){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
 const prog={};
 for(const k in SH){const p=gl.createProgram();SH[k].forEach((s,i)=>{const o=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(k+i+gl.getShaderInfoLog(o));gl.attachShader(p,o)});gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=[gl.getUniformLocation(p,a.name),a.type]}prog[k]={p,u}}
 const N=36,v=[],ix=[];for(let y=0;y<=N;y++)for(let x=0;x<=N;x++)v.push(x/N-.5,y/N-.5);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*(N+1)+x;ix.push(i,i+1,i+N+1,i+1,i+N+2,i+N+1)}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 const texture=(src,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);return t};
 const none=texture(new ImageData(1,1));
 const set=(pr,o)=>{for(const k in o){const u=pr.u[k];if(!u)continue;const x=o[k];if(u[1]===gl.FLOAT)gl.uniform1f(u[0],x);else if(u[1]===gl.FLOAT_VEC2)gl.uniform2f(u[0],x[0],x[1]);else if(u[1]===gl.FLOAT_VEC3)gl.uniform3f(u[0],...x);else if(u[1]===gl.FLOAT_VEC4)gl.uniform4f(u[0],...x)}};
 const draw=()=>gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
 gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);
 return{gl,texture,drop:t=>gl.deleteTexture(t),
 frame(world,list,mark){gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(prog.bed.p);set(prog.bed,world);draw();
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  for(const s of list){
   if(s.uShade>0){gl.useProgram(prog.shade.p);set(prog.shade,world);set(prog.shade,s);gl.enable(gl.BLEND);gl.depthMask(false);draw();gl.depthMask(true);gl.disable(gl.BLEND)}
   const p=prog.sheet;gl.useProgram(p.p);set(p,world);set(p,s);[['tA',s.tA],['tB',s.tB],['tW',mark]].forEach(([n,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t||none);if(p.u[n])gl.uniform1i(p.u[n][0],i)});gl.activeTexture(gl.TEXTURE0);draw()}}}}
