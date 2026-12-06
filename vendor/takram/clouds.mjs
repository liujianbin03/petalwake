import{DepthStencilFormat as gd,DepthTexture as vd,FloatType as Ad,LinearFilter as Td,SRGBColorSpace as Sd,UnsignedByteType as xd,UnsignedInt248Type as Ed,Vector2 as wd,WebGLRenderTarget as yd}from"three";import{BasicDepthPacking as zo,BufferAttribute as ca,BufferGeometry as ko,Material as Wo,Mesh as Vo,OrthographicCamera as Yo,Scene as la,Texture as Xo,WebGLRenderTarget as Qo}from"three";import{LinearFilter as Rd,SRGBColorSpace as Id,UnsignedByteType as _d,WebGLRenderTarget as Md}from"three";import{AlwaysDepth as Nd,NoBlending as bd,ShaderMaterial as Od,Uniform as Ud}from"three";import{Color as Bd}from"three";import{LinearSRGBColorSpace as Gd}from"three";import{BackSide as kd,DoubleSide as Wd,FrontSide as Vd,ShaderMaterial as Yd}from"three";import{EventDispatcher as Ko,Vector2 as Yi}from"three";import{EventDispatcher as jo,Uniform as qo}from"three";import{Color as Kd,Uniform as jd,Vector2 as qd,Vector4 as Jd}from"three";import{CanvasTexture as ef,RepeatWrapping as tf}from"three";import{BasicDepthPacking as Nc,EventDispatcher as bc,LinearSRGBColorSpace as Oc,Material as Uc,NoColorSpace as Lc,Texture as Bc,WebGLRenderTarget as Fc}from"three";import{SRGBColorSpace as af,Uniform as sf,WebGLRenderTarget as of}from"three";import{SRGBColorSpace as lf,UnsignedByteType as uf,WebGLRenderTarget as hf}from"three";import{NoBlending as ff,ShaderMaterial as mf,Uniform as pf,Vector4 as gf}from"three";import{UnsignedByteType as Tf,WebGLRenderTarget as Sf}from"three";import{NoBlending as Ef,REVISION as wf,ShaderMaterial as yf,Uniform as Cf}from"three";import{SRGBColorSpace as Rf,UnsignedByteType as If,Vector2 as _f,WebGLRenderTarget as Mf}from"three";import{NoBlending as Nf,ShaderMaterial as bf,Uniform as Of,Vector2 as Uf}from"three";import{NoBlending as Bf,ShaderMaterial as Ff,Uniform as Hf,Vector2 as Gf}from"three";import{Uniform as kf}from"three";import{SRGBColorSpace as Vf,Uniform as Yf}from"three";import{Uniform as Qf}from"three";import{Uniform as Kf,Vector2 as jf}from"three";import{BasicDepthPacking as Jf,SRGBColorSpace as $f,Uniform as e0,UnsignedByteType as t0,Vector3 as r0,WebGLRenderTarget as i0}from"three";import{NoBlending as a0,ShaderMaterial as s0,Uniform as o0,Vector2 as c0}from"three";import{BasicDepthPacking as u0,NoBlending as h0,PerspectiveCamera as d0,ShaderMaterial as f0,Uniform as m0}from"three";import{NoBlending as g0,ShaderMaterial as v0,Uniform as A0,UnsignedByteType as T0}from"three";import{UnsignedByteType as Hc}from"three";import{Uniform as E0,Vector2 as w0}from"three";import{Uniform as C0}from"three";import{NearestFilter as R0,RepeatWrapping as I0,RGBAFormat as _0,Uniform as M0,Vector2 as P0}from"three";import{DataTexture as b0,RedFormat as O0,RGFormat as U0,RGBAFormat as L0,UnsignedByteType as B0}from"three";import{BasicDepthPacking as H0,DepthTexture as G0,Matrix4 as z0,Scene as k0,SRGBColorSpace as W0,Uniform as V0,Vector2 as Y0,Vector3 as X0,Vector4 as Q0,WebGLRenderTarget as Z0}from"three";import{NoBlending as j0,ShaderMaterial as q0,Uniform as J0}from"three";import{Uniform as em,Vector2 as tm}from"three";import{Uniform as im,Vector3 as nm}from"three";import{Uniform as sm,Vector2 as om}from"three";import{FloatType as lm,HalfFloatType as um,Uniform as hm}from"three";import{Data3DTexture as fm,FloatType as mm,HalfFloatType as pm,LinearFilter as gm,NearestFilter as vm,SRGBColorSpace as Am,Uniform as Tm,Vector3 as Sm}from"three";import{Color as Em,ClampToEdgeWrapping as wm,DataTexture as ym,Data3DTexture as Cm,FloatType as Dm,LinearFilter as Rm,LinearSRGBColorSpace as Im,RGBAFormat as _m,SRGBColorSpace as Mm,UnsignedByteType as Pm,Vector3 as Nm}from"three";import{Color as Om,RepeatWrapping as Um,Uniform as Lm,UnsignedByteType as Bm,WebGLRenderTarget as Fm}from"three";import{NoBlending as Gm,PerspectiveCamera as zm,RGBADepthPacking as km,ShaderMaterial as Wm,Uniform as Vm}from"three";import{NoBlending as Xm,ShaderMaterial as Qm,Uniform as Zm,Vector2 as Km}from"three";import{Color as qm,MeshDepthMaterial as Jm,NearestFilter as $m,RGBADepthPacking as ep,WebGLRenderTarget as tp}from"three";import{Uniform as ip,Vector2 as np,Vector4 as ap}from"three";import{Uniform as op,Vector4 as cp}from"three";import{Uniform as up,Vector2 as hp}from"three";import{Uniform as fp,Vector2 as mp,Vector3 as pp}from"three";import{BasicDepthPacking as Ap,Color as Tp,NotEqualDepth as Sp,EqualDepth as xp,RGBADepthPacking as Ep,SRGBColorSpace as wp,WebGLRenderTarget as yp}from"three";import{AlwaysDepth as Dp,BasicDepthPacking as Rp,EqualDepth as Ip,GreaterDepth as _p,GreaterEqualDepth as Mp,LessDepth as Pp,LessEqualDepth as Np,NeverDepth as bp,NoBlending as Op,NotEqualDepth as Up,PerspectiveCamera as Lp,ShaderMaterial as Bp,Uniform as Fp,Vector2 as Hp}from"three";import{Uniform as zp,Vector3 as kp}from"three";import{BasicDepthPacking as Vp,Color as Yp,LinearFilter as Xp,LoadingManager as Qp,NearestFilter as Zp,Texture as Kp,Uniform as jp,WebGLRenderTarget as qp}from"three";import{BasicDepthPacking as $p,NoBlending as e1,REVISION as t1,ShaderMaterial as r1,Uniform as i1,Vector2 as n1}from"three";import{NoBlending as s1,ShaderMaterial as o1,Uniform as c1,Vector2 as l1}from"three";import{BasicDepthPacking as h1,Color as d1,RepeatWrapping as f1,RGBAFormat as m1,Uniform as p1,WebGLRenderTarget as g1}from"three";import{BasicDepthPacking as A1,Matrix4 as T1,NoBlending as S1,PerspectiveCamera as x1,ShaderMaterial as E1,Uniform as w1,Vector2 as y1}from"three";import{BasicDepthPacking as D1,FloatType as R1,NearestFilter as I1,WebGLRenderTarget as _1}from"three";import{BasicDepthPacking as P1,NoBlending as N1,ShaderMaterial as b1,Uniform as O1,Vector2 as U1}from"three";import{Uniform as B1,UnsignedByteType as F1}from"three";import{SRGBColorSpace as G1,Uniform as z1,Vector2 as k1,WebGLRenderTarget as W1}from"three";import{Uniform as Y1,Vector2 as X1,Vector4 as Q1}from"three";import{LinearMipmapLinearFilter as K1,REVISION as j1,Uniform as q1,WebGLRenderTarget as J1}from"three";import{NearestFilter as eg,WebGLRenderTarget as tg}from"three";import{NoBlending as ig,ShaderMaterial as ng,Uniform as ag}from"three";import{Uniform as og}from"three";import{FileLoader as lg,Loader as ug,LoadingManager as hg}from"three";import{FileLoader as fg,Loader as mg,LoadingManager as pg,Vector3 as gg}from"three";import{Loader as Ag,LoadingManager as Tg}from"three";import{NoBlending as xg,PerspectiveCamera as Eg,ShaderMaterial as wg,Uniform as yg,Vector2 as Cg}from"three";import{BasicDepthPacking as Rg,NoBlending as Ig,ShaderMaterial as _g,Uniform as Mg,Vector2 as Pg}from"three";import{BasicDepthPacking as bg,NoBlending as Og,PerspectiveCamera as Ug,REVISION as Lg,ShaderMaterial as Bg,Uniform as Fg,Vector2 as Hg}from"three";import{NoBlending as zg,ShaderMaterial as kg,Uniform as Wg,Vector2 as Vg}from"three";import{BasicDepthPacking as Xg,SRGBColorSpace as Qg,UnsignedByteType as Zg,WebGLRenderTarget as Kg}from"three";import{BasicDepthPacking as qg,FloatType as Jg,REVISION as Gc,RGBADepthPacking as $g}from"three";import{BasicDepthPacking as tv,FloatType as rv,NearestFilter as iv,RGBADepthPacking as nv,UnsignedByteType as av,WebGLRenderTarget as sv}from"three";import{BasicDepthPacking as hv,NoColorSpace as dv,SRGBColorSpace as fv,UnsignedByteType as mv}from"three";import{SRGBColorSpace as gv,UnsignedByteType as vv,WebGLRenderTarget as Av}from"three";import{Color as Sv,MeshNormalMaterial as xv,NearestFilter as Ev,WebGLRenderTarget as wv}from"three";import{LoadingManager as bv}from"three";var Zo=(()=>{let r=new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),e=new Float32Array([0,0,2,0,0,2]),t=new ko;return t.setAttribute("position",new ca(r,3)),t.setAttribute("uv",new ca(e,2)),t})(),dr=class Qi{static get fullscreenGeometry(){return Zo}constructor(e="Pass",t=new la,n=new Yo){this.name=e,this.renderer=null,this.scene=t,this.camera=n,this.screen=null,this.rtt=!0,this.needsSwap=!0,this.needsDepthBlit=!1,this.needsDepthTexture=!1,this.enabled=!0}get renderToScreen(){return!this.rtt}set renderToScreen(e){if(this.rtt===e){let t=this.fullscreenMaterial;t!==null&&(t.needsUpdate=!0),this.rtt=!e}}set mainScene(e){}set mainCamera(e){}setRenderer(e){this.renderer=e}isEnabled(){return this.enabled}setEnabled(e){this.enabled=e}get fullscreenMaterial(){return this.screen!==null?this.screen.material:null}set fullscreenMaterial(e){let t=this.screen;t!==null?t.material=e:(t=new Vo(Qi.fullscreenGeometry,e),t.frustumCulled=!1,this.scene===null&&(this.scene=new la),this.scene.add(t),this.screen=t)}getFullscreenMaterial(){return this.fullscreenMaterial}setFullscreenMaterial(e){this.fullscreenMaterial=e}getDepthTexture(){return null}setDepthTexture(e,t=zo){}render(e,t,n,a,s){throw new Error("Render method not implemented!")}setSize(e,t){}initialize(e,t,n){}dispose(){for(let e of Object.keys(this)){let t=this[e];(t instanceof Qo||t instanceof Wo||t instanceof Xo||t instanceof Qi)&&this[e].dispose()}this.fullscreenMaterial!==null&&this.fullscreenMaterial.dispose()}};var Fd=1/1e3;var fr={NONE:0,DEPTH:1,CONVOLUTION:2};var xt=-1,ai=class extends Ko{constructor(r=null,e=xt,t=xt,n=1){super(),r!==null&&this.addEventListener("change",()=>r.setSize(this.baseSize.width,this.baseSize.height)),this.baseSize=new Yi(1,1),this.preferredSize=new Yi(e,t),this.target=this.preferredSize,this.s=n,this.effectiveSize=new Yi,this.addEventListener("change",()=>this.updateEffectiveSize()),this.updateEffectiveSize()}updateEffectiveSize(){let r=this.baseSize,e=this.preferredSize,t=this.effectiveSize,n=this.scale;e.width!==xt?t.width=e.width:e.height!==xt?t.width=Math.round(e.height*(r.width/Math.max(r.height,1))):t.width=Math.round(r.width*n),e.height!==xt?t.height=e.height:e.width!==xt?t.height=Math.round(e.width/Math.max(r.width/Math.max(r.height,1),1)):t.height=Math.round(r.height*n)}get width(){return this.effectiveSize.width}set width(r){this.preferredWidth=r}get height(){return this.effectiveSize.height}set height(r){this.preferredHeight=r}getWidth(){return this.width}getHeight(){return this.height}get scale(){return this.s}set scale(r){this.s!==r&&(this.s=r,this.preferredSize.setScalar(xt),this.dispatchEvent({type:"change"}))}getScale(){return this.scale}setScale(r){this.scale=r}get baseWidth(){return this.baseSize.width}set baseWidth(r){this.baseSize.width!==r&&(this.baseSize.width=r,this.dispatchEvent({type:"change"}))}getBaseWidth(){return this.baseWidth}setBaseWidth(r){this.baseWidth=r}get baseHeight(){return this.baseSize.height}set baseHeight(r){this.baseSize.height!==r&&(this.baseSize.height=r,this.dispatchEvent({type:"change"}))}getBaseHeight(){return this.baseHeight}setBaseHeight(r){this.baseHeight=r}setBaseSize(r,e){(this.baseSize.width!==r||this.baseSize.height!==e)&&(this.baseSize.set(r,e),this.dispatchEvent({type:"change"}))}get preferredWidth(){return this.preferredSize.width}set preferredWidth(r){this.preferredSize.width!==r&&(this.preferredSize.width=r,this.dispatchEvent({type:"change"}))}getPreferredWidth(){return this.preferredWidth}setPreferredWidth(r){this.preferredWidth=r}get preferredHeight(){return this.preferredSize.height}set preferredHeight(r){this.preferredSize.height!==r&&(this.preferredSize.height=r,this.dispatchEvent({type:"change"}))}getPreferredHeight(){return this.preferredHeight}setPreferredHeight(r){this.preferredHeight=r}setPreferredSize(r,e){(this.preferredSize.width!==r||this.preferredSize.height!==e)&&(this.preferredSize.set(r,e),this.dispatchEvent({type:"change"}))}copy(r){this.s=r.scale,this.baseSize.set(r.baseWidth,r.baseHeight),this.preferredSize.set(r.preferredWidth,r.preferredHeight),this.dispatchEvent({type:"change"})}static get AUTO_SIZE(){return xt}};var W={SKIP:9,SET:30,ADD:0,ALPHA:1,AVERAGE:2,COLOR:3,COLOR_BURN:4,COLOR_DODGE:5,DARKEN:6,DIFFERENCE:7,DIVIDE:8,DST:9,EXCLUSION:10,HARD_LIGHT:11,HARD_MIX:12,HUE:13,INVERT:14,INVERT_RGB:15,LIGHTEN:16,LINEAR_BURN:17,LINEAR_DODGE:18,LINEAR_LIGHT:19,LUMINOSITY:20,MULTIPLY:21,NEGATION:22,NORMAL:23,OVERLAY:24,PIN_LIGHT:25,REFLECT:26,SATURATION:27,SCREEN:28,SOFT_LIGHT:29,SRC:30,SUBTRACT:31,VIVID_LIGHT:32},Jo="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",$o="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return mix(dst,src,src.a*opacity);}",ec="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=(dst.rgb+src.rgb)*0.5;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",tc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(b.xy,a.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",rc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=dst.rgb,b=src.rgb;vec3 c=mix(step(0.0,b)*(1.0-min(vec3(1.0),(1.0-a)/max(b,1e-9))),vec3(1.0),step(1.0,a));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",ic="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=dst.rgb,b=src.rgb;vec3 c=step(0.0,a)*mix(min(vec3(1.0),a/max(1.0-b,1e-9)),vec3(1.0),step(1.0,b));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",nc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=min(dst.rgb,src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",ac="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=abs(dst.rgb-src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",sc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb/max(src.rgb,1e-9);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",oc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb-2.0*dst.rgb*src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",cc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=min(dst.rgb,1.0);vec3 b=min(src.rgb,1.0);vec3 c=mix(2.0*a*b,1.0-2.0*(1.0-a)*(1.0-b),step(0.5,b));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",lc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=step(1.0,dst.rgb+src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",uc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(b.x,a.yz));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",hc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(1.0-src.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",dc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=src.rgb*max(1.0-dst.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",fc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(dst.rgb,src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",mc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=clamp(src.rgb+dst.rgb-1.0,0.0,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",pc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=min(dst.rgb+src.rgb,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",gc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=clamp(2.0*src.rgb+dst.rgb-1.0,0.0,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",vc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(a.xy,b.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",Ac="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb*src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",Tc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(1.0-abs(1.0-dst.rgb-src.rgb),0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",Sc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return mix(dst,src,opacity);}",xc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=2.0*src.rgb*dst.rgb;vec3 b=1.0-2.0*(1.0-src.rgb)*(1.0-dst.rgb);vec3 c=mix(a,b,step(0.5,dst.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",Ec="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 src2=2.0*src.rgb;vec3 c=mix(mix(src2,dst.rgb,step(0.5*dst.rgb,src.rgb)),max(src2-1.0,vec3(0.0)),step(dst.rgb,src2-1.0));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",wc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=min(dst.rgb*dst.rgb/max(1.0-src.rgb,1e-9),1.0);vec3 c=mix(a,src.rgb,step(1.0,src.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",yc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(a.x,b.y,a.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",Cc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb-min(dst.rgb*src.rgb,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",Dc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 src2=2.0*src.rgb;vec3 d=dst.rgb+(src2-1.0);vec3 w=step(0.5,src.rgb);vec3 a=dst.rgb-(1.0-src2)*dst.rgb*(1.0-dst.rgb);vec3 b=mix(d*(sqrt(dst.rgb)-dst.rgb),d*dst.rgb*((16.0*dst.rgb-12.0)*dst.rgb+3.0),w*(1.0-step(0.25,dst.rgb)));vec3 c=mix(a,b,w);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",Rc="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return src;}",Ic="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(dst.rgb-src.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",_c="vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=mix(max(1.0-min((1.0-dst.rgb)/(2.0*src.rgb),1.0),0.0),min(dst.rgb/(2.0*(1.0-src.rgb)),1.0),step(0.5,src.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}",Mc=new Map([[W.ADD,Jo],[W.ALPHA,$o],[W.AVERAGE,ec],[W.COLOR,tc],[W.COLOR_BURN,rc],[W.COLOR_DODGE,ic],[W.DARKEN,nc],[W.DIFFERENCE,ac],[W.DIVIDE,sc],[W.DST,null],[W.EXCLUSION,oc],[W.HARD_LIGHT,cc],[W.HARD_MIX,lc],[W.HUE,uc],[W.INVERT,hc],[W.INVERT_RGB,dc],[W.LIGHTEN,fc],[W.LINEAR_BURN,mc],[W.LINEAR_DODGE,pc],[W.LINEAR_LIGHT,gc],[W.LUMINOSITY,vc],[W.MULTIPLY,Ac],[W.NEGATION,Tc],[W.NORMAL,Sc],[W.OVERLAY,xc],[W.PIN_LIGHT,Ec],[W.REFLECT,wc],[W.SATURATION,yc],[W.SCREEN,Cc],[W.SOFT_LIGHT,Dc],[W.SRC,Rc],[W.SUBTRACT,Ic],[W.VIVID_LIGHT,_c]]),Pc=class extends jo{constructor(r,e=1){super(),this._blendFunction=r,this.opacity=new qo(e)}getOpacity(){return this.opacity.value}setOpacity(r){this.opacity.value=r}get blendFunction(){return this._blendFunction}set blendFunction(r){this._blendFunction=r,this.dispatchEvent({type:"change"})}getBlendFunction(){return this.blendFunction}setBlendFunction(r){this.blendFunction=r}getShaderCode(){return Mc.get(this.blendFunction)}};var si=class extends bc{constructor(r,e,{attributes:t=fr.NONE,blendFunction:n=W.NORMAL,defines:a=new Map,uniforms:s=new Map,extensions:c=null,vertexShader:d=null}={}){super(),this.name=r,this.renderer=null,this.attributes=t,this.fragmentShader=e,this.vertexShader=d,this.defines=a,this.uniforms=s,this.extensions=c,this.blendMode=new Pc(n),this.blendMode.addEventListener("change",f=>this.setChanged()),this._inputColorSpace=Oc,this._outputColorSpace=Lc}get inputColorSpace(){return this._inputColorSpace}set inputColorSpace(r){this._inputColorSpace=r,this.setChanged()}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(r){this._outputColorSpace=r,this.setChanged()}set mainScene(r){}set mainCamera(r){}getName(){return this.name}setRenderer(r){this.renderer=r}getDefines(){return this.defines}getUniforms(){return this.uniforms}getExtensions(){return this.extensions}getBlendMode(){return this.blendMode}getAttributes(){return this.attributes}setAttributes(r){this.attributes=r,this.setChanged()}getFragmentShader(){return this.fragmentShader}setFragmentShader(r){this.fragmentShader=r,this.setChanged()}getVertexShader(){return this.vertexShader}setVertexShader(r){this.vertexShader=r,this.setChanged()}setChanged(){this.dispatchEvent({type:"change"})}setDepthTexture(r,e=Nc){}update(r,e,t){}setSize(r,e){}initialize(r,e,t){}dispose(){for(let r of Object.keys(this)){let e=this[r];(e instanceof Fc||e instanceof Uc||e instanceof Bc||e instanceof dr)&&this[r].dispose()}}};var vf=[new Float32Array([0,0]),new Float32Array([0,1,1]),new Float32Array([0,1,1,2]),new Float32Array([0,1,2,2,3]),new Float32Array([0,1,2,3,4,4,5]),new Float32Array([0,1,2,3,4,5,7,8,9,10])];var mr=class extends dr{constructor(r,e="inputBuffer"){super("ShaderPass"),this.fullscreenMaterial=r,this.input=e}setInput(r){this.input=r}render(r,e,t,n,a){let s=this.fullscreenMaterial.uniforms;e!==null&&s!==void 0&&s[this.input]!==void 0&&(s[this.input].value=e.texture),r.setRenderTarget(this.renderToScreen?null:t),r.render(this.scene,this.camera)}initialize(r,e,t){t!==void 0&&t!==Hc&&(this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1")}};var gp=Math.PI*.5;var ov=Number(Gc.replace(/\D+/g,"")),It=255/256,cv=new Float32Array([It/256**3,It/256**2,It/256,It]),lv=new Float32Array([It,It/256,It/256**2,1/256**3]);var yv=[new Float32Array(3),new Float32Array(3)],Cv=[new Float32Array(3),new Float32Array(3),new Float32Array(3),new Float32Array(3)],Dv=[[new Float32Array([0,0,0]),new Float32Array([1,0,0]),new Float32Array([1,1,0]),new Float32Array([1,1,1])],[new Float32Array([0,0,0]),new Float32Array([1,0,0]),new Float32Array([1,0,1]),new Float32Array([1,1,1])],[new Float32Array([0,0,0]),new Float32Array([0,0,1]),new Float32Array([1,0,1]),new Float32Array([1,1,1])],[new Float32Array([0,0,0]),new Float32Array([0,1,0]),new Float32Array([1,1,0]),new Float32Array([1,1,1])],[new Float32Array([0,0,0]),new Float32Array([0,1,0]),new Float32Array([0,1,1]),new Float32Array([1,1,1])],[new Float32Array([0,0,0]),new Float32Array([0,0,1]),new Float32Array([0,1,1]),new Float32Array([1,1,1])]];var Rv=[new Float32Array(2),new Float32Array(2)];var Iv=new Float32Array([0,-.25,.25,-.125,.125,-.375,.375]),_v=[new Float32Array([0,0]),new Float32Array([.25,-.25]),new Float32Array([-.25,.25]),new Float32Array([.125,-.125]),new Float32Array([-.125,.125])],Mv=[new Uint8Array([0,0]),new Uint8Array([3,0]),new Uint8Array([0,3]),new Uint8Array([3,3]),new Uint8Array([1,0]),new Uint8Array([4,0]),new Uint8Array([1,3]),new Uint8Array([4,3]),new Uint8Array([0,1]),new Uint8Array([3,1]),new Uint8Array([0,4]),new Uint8Array([3,4]),new Uint8Array([1,1]),new Uint8Array([4,1]),new Uint8Array([1,4]),new Uint8Array([4,4])],Pv=[new Uint8Array([0,0]),new Uint8Array([1,0]),new Uint8Array([0,2]),new Uint8Array([1,2]),new Uint8Array([2,0]),new Uint8Array([3,0]),new Uint8Array([2,2]),new Uint8Array([3,2]),new Uint8Array([0,1]),new Uint8Array([1,1]),new Uint8Array([0,3]),new Uint8Array([1,3]),new Uint8Array([2,1]),new Uint8Array([3,1]),new Uint8Array([2,3]),new Uint8Array([3,3])];var Ov=new Map([[ye(0,0,0,0),new Float32Array([0,0,0,0])],[ye(0,0,0,1),new Float32Array([0,0,0,1])],[ye(0,0,1,0),new Float32Array([0,0,1,0])],[ye(0,0,1,1),new Float32Array([0,0,1,1])],[ye(0,1,0,0),new Float32Array([0,1,0,0])],[ye(0,1,0,1),new Float32Array([0,1,0,1])],[ye(0,1,1,0),new Float32Array([0,1,1,0])],[ye(0,1,1,1),new Float32Array([0,1,1,1])],[ye(1,0,0,0),new Float32Array([1,0,0,0])],[ye(1,0,0,1),new Float32Array([1,0,0,1])],[ye(1,0,1,0),new Float32Array([1,0,1,0])],[ye(1,0,1,1),new Float32Array([1,0,1,1])],[ye(1,1,0,0),new Float32Array([1,1,0,0])],[ye(1,1,0,1),new Float32Array([1,1,0,1])],[ye(1,1,1,0),new Float32Array([1,1,1,0])],[ye(1,1,1,1),new Float32Array([1,1,1,1])]]);function Xi(r,e,t){return r+(e-r)*t}function ye(r,e,t,n){let a=Xi(r,e,.75),s=Xi(t,n,1-.25);return Xi(a,s,1-.125)}import{Vector3 as ae,Vector2 as se,Matrix4 as de,Object3D as Ws,Box3 as mh,Uniform as x,GLSL3 as Fi,Vector4 as _e,RawShaderMaterial as Kn,Camera as qs,WebGLRenderTarget as ph,HalfFloatType as Js,LinearFilter as bi,RedFormat as gh,WebGLArrayRenderTarget as vh,EventDispatcher as Ah,Matrix3 as Th,Texture as Vs,Data3DTexture as Ys}from"three";import{Vector3 as ne,Color as bs,Uniform as N,Camera as zu,Vector2 as Os,Matrix4 as ke,RawShaderMaterial as ku,Quaternion as Y2,HalfFloatType as ws,MeshBasicMaterial as X2,DepthTexture as Q2,UnsignedIntType as Z2,WebGLRenderTarget as K2,RedFormat as j2,RGBADepthPacking as q2,LessEqualDepth as J2,BasicDepthPacking as $2,Matrix3 as eA,Mesh as tA,PlaneGeometry as rA,Scene as iA,FloatType as ys,GLSL3 as Us,CustomBlending as nA,NoBlending as aA,AddEquation as sA,OneFactor as oA,RGBAFormat as cA,LinearFilter as Cs,ClampToEdgeWrapping as lA,NoColorSpace as uA,WebGL3DRenderTarget as hA,Loader as Wu,Data3DTexture as On,DataTexture as Ds,LightProbe as dA,BufferGeometry as fA,InterleavedBuffer as mA,InterleavedBufferAttribute as pA,Sphere as gA,DirectionalLight as vA}from"three";import{Loader as Ir,FileLoader as hl,BufferGeometry as c2,BufferAttribute as l2,Box3 as u2,Vector3 as h2,Sphere as d2,WebGLRenderer as dl,LinearFilter as Ca,RGBAFormat as fl,ByteType as ml,UnsignedByteType as Da,ShortType as pl,UnsignedShortType as gl,IntType as vl,UnsignedIntType as Al,HalfFloatType as Tl,FloatType as Ra,MathUtils as $e,Material as Si,Data3DTexture as Sl,DataTexture as xl,Quaternion as f2,Matrix4 as m2,Ray as p2,Vector2 as g2}from"three";var zc=!0,Zi="Invariant failed";function Et(r,e){if(!r){if(zc)throw new Error(Zi);var t=typeof e=="function"?e():e,n=t?"".concat(Zi,": ").concat(t):Zi;throw new Error(n)}}import{BufferGeometry as kv,Sphere as Wv,Vector3 as Vv,Float32BufferAttribute as Yv,Loader as kc,Data3DTexture as Wc,FileLoader as Vc,UnsignedByteType as Yc,RedFormat as Xc,NearestFilter as ua,RepeatWrapping as Ki}from"three";var ha=128,da=128,fa=64,Qc="9627216cc50057994c98a2118f3c4a23765d43b9",Zc=`https://media.githubusercontent.com/media/takram-design-engineering/three-geospatial/${Qc}/packages/core/assets/stbn.bin`;var oi=class extends kc{load(e,t,n,a){let s=new Wc,c=new Vc(this.manager);return c.setPath(this.path),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.setResponseType("arraybuffer"),c.load(e,d=>{Et(d instanceof ArrayBuffer),s.image.data=new Uint8Array(d),s.image.width=ha,s.image.height=da,s.image.depth=fa,s.type=Yc,s.format=Xc,s.minFilter=ua,s.magFilter=ua,s.wrapS=Ki,s.wrapT=Ki,s.wrapR=Ki,s.needsUpdate=!0,t?.(s)},n,a),s}};import{Vector3 as fe,Matrix4 as ma,BufferGeometry as Kv,BufferAttribute as jv}from"three";var Kc=new fe;function ga(r,e,t=new fe,n){let{x:a,y:s,z:c}=r,d=e.x,f=e.y,E=e.z,w=a*a*d,y=s*s*f,L=c*c*E,Q=w+y+L,ie=Math.sqrt(1/Q);if(!Number.isFinite(ie))return;let ue=Kc.copy(r).multiplyScalar(ie);if(Q<(n?.centerTolerance??.1))return t.copy(ue);let Ae=ue.multiply(e).multiplyScalar(2),De=(1-ie)*r.length()/(Ae.length()/2),We=0,oe,Te,ce,Pe;do{De-=We,oe=1/(1+De*d),Te=1/(1+De*f),ce=1/(1+De*E);let Ve=oe*oe,Ye=Te*Te,Se=ce*ce,Ne=Ve*oe,le=Ye*Te,At=Se*ce;Pe=w*Ve+y*Ye+L*Se-1,We=Pe/((w*Ne*d+y*le*f+L*At*E)*-2)}while(Math.abs(Pe)>1e-12);return t.set(a*oe,s*Te,c*ce)}var Ht=new fe,ji=new fe,qi=new fe,Ji=class{constructor(e,t,n){this.radii=new fe(e,t,n)}get minimumRadius(){return Math.min(this.radii.x,this.radii.y,this.radii.z)}get maximumRadius(){return Math.max(this.radii.x,this.radii.y,this.radii.z)}get flattening(){return 1-this.minimumRadius/this.maximumRadius}get eccentricity(){return Math.sqrt(this.eccentricitySquared)}get eccentricitySquared(){let e=this.maximumRadius**2,t=this.minimumRadius**2;return(e-t)/e}reciprocalRadii(e=new fe){let{x:t,y:n,z:a}=this.radii;return e.set(1/t,1/n,1/a)}reciprocalRadiiSquared(e=new fe){let{x:t,y:n,z:a}=this.radii;return e.set(1/t**2,1/n**2,1/a**2)}projectOnSurface(e,t=new fe,n){return ga(e,this.reciprocalRadiiSquared(),t,n)}getSurfaceNormal(e,t=new fe){return t.multiplyVectors(this.reciprocalRadiiSquared(Ht),e).normalize()}getEastNorthUpVectors(e,t=new fe,n=new fe,a=new fe){this.getSurfaceNormal(e,a),t.set(-e.y,e.x,0).normalize(),n.crossVectors(a,t).normalize()}getEastNorthUpFrame(e,t=new ma){let n=Ht,a=ji,s=qi;return this.getEastNorthUpVectors(e,n,a,s),t.makeBasis(n,a,s).setPosition(e)}getNorthUpEastFrame(e,t=new ma){let n=Ht,a=ji,s=qi;return this.getEastNorthUpVectors(e,n,a,s),t.makeBasis(a,s,n).setPosition(e)}getIntersection(e,t=new fe){let n=this.reciprocalRadii(Ht),a=ji.copy(n).multiply(e.origin),s=qi.copy(n).multiply(e.direction),c=a.lengthSq(),d=s.lengthSq(),f=a.dot(s),E=f**2-d*(c-1);if(c===1)return t.copy(e.origin);if(c>1){if(f>=0||E<0)return;let w=Math.sqrt(E),y=(-f-w)/d,L=(-f+w)/d;return e.at(Math.min(y,L),t)}if(c<1){let w=f**2-d*(c-1),y=Math.sqrt(w),L=(-f+y)/d;return e.at(L,t)}if(f<0)return e.at(-f/d,t)}getOsculatingSphereCenter(e,t,n=new fe){Et(this.radii.x===this.radii.y);let a=this.radii.x**2,s=this.radii.z**2,c=Ht.set(e.x/a,e.y/a,e.z/s).normalize();return n.copy(c.multiplyScalar(-t).add(e))}getNormalAtHorizon(e,t,n=new fe){Et(this.radii.x===this.radii.y);let a=this.radii.x**2,s=this.radii.z**2,c=e,d=t,f=(c.x*d.x+c.y*d.y)/a+c.z*d.z/s;f/=(c.x**2+c.y**2)/a+c.z**2/s;let E=Ht.copy(d).multiplyScalar(-f).add(e);return n.set(E.x/a,E.y/a,E.z/s).normalize()}};Ji.WGS84=new Ji(6378137,6378137,6356752314245179e-9);var wt=Ji;var ci=new fe,pa=new fe,pr=class $i{constructor(e=0,t=0,n=0){this.longitude=e,this.latitude=t,this.height=n}set(e,t,n){return this.longitude=e,this.latitude=t,n!=null&&(this.height=n),this}clone(){return new $i(this.longitude,this.latitude,this.height)}copy(e){return this.longitude=e.longitude,this.latitude=e.latitude,this.height=e.height,this}equals(e){return e.longitude===this.longitude&&e.latitude===this.latitude&&e.height===this.height}setLongitude(e){return this.longitude=e,this}setLatitude(e){return this.latitude=e,this}setHeight(e){return this.height=e,this}normalize(){return this.longitude<$i.MIN_LONGITUDE&&(this.longitude+=Math.PI*2),this}setFromECEF(e,t){let n=(t?.ellipsoid??wt.WGS84).reciprocalRadiiSquared(ci),a=ga(e,n,pa,t);if(a==null)throw new Error(`Could not project position to ellipsoid surface: ${e.toArray()}`);let s=ci.multiplyVectors(a,n).normalize();this.longitude=Math.atan2(s.y,s.x),this.latitude=Math.asin(s.z);let c=ci.subVectors(e,a);return this.height=Math.sign(c.dot(e))*c.length(),this}toECEF(e=new fe,t){let n=t?.ellipsoid??wt.WGS84,a=ci.multiplyVectors(n.radii,n.radii),s=Math.cos(this.latitude),c=pa.set(s*Math.cos(this.longitude),s*Math.sin(this.longitude),Math.sin(this.latitude)).normalize();return e.multiplyVectors(a,c),e.divideScalar(Math.sqrt(c.dot(e))).add(c.multiplyScalar(this.height))}fromArray(e,t=0){return this.longitude=e[t],this.latitude=e[t+1],this.height=e[t+2],this}toArray(e=[],t=0){return e[t]=this.longitude,e[t+1]=this.latitude,e[t+2]=this.height,e}*[Symbol.iterator](){yield this.longitude,yield this.latitude,yield this.height}};pr.MIN_LONGITUDE=-Math.PI,pr.MAX_LONGITUDE=Math.PI,pr.MIN_LATITUDE=-Math.PI/2,pr.MAX_LATITUDE=Math.PI/2;var it=pr;import{DataTextureLoader as ul,DataUtils as I,FloatType as nn,HalfFloatType as Ar,LinearFilter as ya,LinearSRGBColorSpace as _t,RedFormat as li,RGFormat as Tr,RGBAFormat as Mt}from"three";var He=Uint8Array,Gt=Uint16Array,jc=Int32Array,va=new He([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Aa=new He([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),qc=new He([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Ta=function(r,e){for(var t=new Gt(31),n=0;n<31;++n)t[n]=e+=1<<r[n-1];for(var a=new jc(t[30]),n=1;n<30;++n)for(var s=t[n];s<t[n+1];++s)a[s]=s-t[n]<<5|n;return{b:t,r:a}},Sa=Ta(va,2),xa=Sa.b,Jc=Sa.r;xa[28]=258,Jc[258]=28;var Ea=Ta(Aa,0),$c=Ea.b,e2=Ea.r,rn=new Gt(32768);for(Z=0;Z<32768;++Z)lt=(Z&43690)>>1|(Z&21845)<<1,lt=(lt&52428)>>2|(lt&13107)<<2,lt=(lt&61680)>>4|(lt&3855)<<4,rn[Z]=((lt&65280)>>8|(lt&255)<<8)>>1;var lt,Z,gr=(function(r,e,t){for(var n=r.length,a=0,s=new Gt(e);a<n;++a)r[a]&&++s[r[a]-1];var c=new Gt(e);for(a=1;a<e;++a)c[a]=c[a-1]+s[a-1]<<1;var d;if(t){d=new Gt(1<<e);var f=15-e;for(a=0;a<n;++a)if(r[a])for(var E=a<<4|r[a],w=e-r[a],y=c[r[a]-1]++<<w,L=y|(1<<w)-1;y<=L;++y)d[rn[y]>>f]=E}else for(d=new Gt(n),a=0;a<n;++a)r[a]&&(d[a]=rn[c[r[a]-1]++]>>15-r[a]);return d}),vr=new He(288);for(Z=0;Z<144;++Z)vr[Z]=8;var Z;for(Z=144;Z<256;++Z)vr[Z]=9;var Z;for(Z=256;Z<280;++Z)vr[Z]=7;var Z;for(Z=280;Z<288;++Z)vr[Z]=8;var Z,wa=new He(32);for(Z=0;Z<32;++Z)wa[Z]=5;var Z;var el=gr(vr,9,1);var tl=gr(wa,5,1),en=function(r){for(var e=r[0],t=1;t<r.length;++t)r[t]>e&&(e=r[t]);return e},Ke=function(r,e,t){var n=e/8|0;return(r[n]|r[n+1]<<8)>>(e&7)&t},tn=function(r,e){var t=e/8|0;return(r[t]|r[t+1]<<8|r[t+2]<<16)>>(e&7)},rl=function(r){return(r+7)/8|0},il=function(r,e,t){return(e==null||e<0)&&(e=0),(t==null||t>r.length)&&(t=r.length),new He(r.subarray(e,t))};var nl=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],je=function(r,e,t){var n=new Error(e||nl[r]);if(n.code=r,Error.captureStackTrace&&Error.captureStackTrace(n,je),!t)throw n;return n},al=function(r,e,t,n){var a=r.length,s=n?n.length:0;if(!a||e.f&&!e.l)return t||new He(0);var c=!t,d=c||e.i!=2,f=e.i;c&&(t=new He(a*3));var E=function(Qr){var Zr=t.length;if(Qr>Zr){var cr=new He(Math.max(Zr*2,Qr));cr.set(t),t=cr}},w=e.f||0,y=e.p||0,L=e.b||0,Q=e.l,ie=e.d,ue=e.m,Ae=e.n,De=a*8;do{if(!Q){w=Ke(r,y,1);var We=Ke(r,y+1,3);if(y+=3,We)if(We==1)Q=el,ie=tl,ue=9,Ae=5;else if(We==2){var Pe=Ke(r,y,31)+257,Ve=Ke(r,y+10,15)+4,Ye=Pe+Ke(r,y+5,31)+1;y+=14;for(var Se=new He(Ye),Ne=new He(19),le=0;le<Ve;++le)Ne[qc[le]]=Ke(r,y+le*3,7);y+=Ve*3;for(var At=en(Ne),Gi=(1<<At)-1,Xe=gr(Ne,At,1),le=0;le<Ye;){var or=Xe[Ke(r,y,Gi)];y+=or&15;var oe=or>>4;if(oe<16)Se[le++]=oe;else{var Le=0,Ut=0;for(oe==16?(Ut=3+Ke(r,y,3),y+=2,Le=Se[le-1]):oe==17?(Ut=3+Ke(r,y,7),y+=3):oe==18&&(Ut=11+Ke(r,y,127),y+=7);Ut--;)Se[le++]=Le}}var Yr=Se.subarray(0,Pe),Qe=Se.subarray(Pe);ue=en(Yr),Ae=en(Qe),Q=gr(Yr,ue,1),ie=gr(Qe,Ae,1)}else je(1);else{var oe=rl(y)+4,Te=r[oe-4]|r[oe-3]<<8,ce=oe+Te;if(ce>a){f&&je(0);break}d&&E(L+Te),t.set(r.subarray(oe,ce),L),e.b=L+=Te,e.p=y=ce*8,e.f=w;continue}if(y>De){f&&je(0);break}}d&&E(L+131072);for(var Xr=(1<<ue)-1,zi=(1<<Ae)-1,Be=y;;Be=y){var Le=Q[tn(r,y)&Xr],et=Le>>4;if(y+=Le&15,y>De){f&&je(0);break}if(Le||je(2),et<256)t[L++]=et;else if(et==256){Be=y,Q=null;break}else{var Ze=et-254;if(et>264){var le=et-257,ot=va[le];Ze=Ke(r,y,(1<<ot)-1)+xa[le],y+=ot}var Dt=ie[tn(r,y)&zi],Lt=Dt>>4;Dt||je(3),y+=Dt&15;var Qe=$c[Lt];if(Lt>3){var ot=Aa[Lt];Qe+=tn(r,y)&(1<<ot)-1,y+=ot}if(y>De){f&&je(0);break}d&&E(L+131072);var $=L+Ze;if(L<Qe){var ct=s-Qe,Tt=Math.min(Qe,$);for(ct+L<0&&je(3);L<Tt;++L)t[L]=n[ct+L]}for(;L<$;++L)t[L]=t[L-Qe]}}e.l=Q,e.p=Be,e.b=L,e.f=w,Q&&(w=1,e.m=ue,e.d=ie,e.n=Ae)}while(!w);return L!=t.length&&c?il(t,0,L):t.subarray(0,L)};var sl=new He(0);var ol=function(r,e){return((r[0]&15)!=8||r[0]>>4>7||(r[0]<<8|r[1])%31)&&je(6,"invalid zlib data"),(r[1]>>5&1)==+!e&&je(6,"invalid zlib data: "+(r[1]&32?"need":"unexpected")+" dictionary"),(r[1]>>3&4)+2};function zt(r,e){return al(r.subarray(ol(r,e&&e.dictionary),-4),{i:2},e&&e.out,e&&e.dictionary)}var cl=typeof TextDecoder<"u"&&new TextDecoder,ll=0;try{cl.decode(sl,{stream:!0}),ll=1}catch{}var Sr=class extends ul{constructor(e){super(e),this.type=Ar,this.outputFormat=Mt,this.part=0}parse(e){let Se=Math.pow(2.7182818,2.2),Ne=null,le=null;function At(i,o){let l=0;for(let m=0;m<65536;++m)(m==0||i[m>>3]&1<<(m&7))&&(o[l++]=m);let h=l-1;for(;l<65536;)o[l++]=0;return h}function Gi(i){for(let o=0;o<16384;o++)i[o]={},i[o].len=0,i[o].lit=0,i[o].p=null}let Xe={l:0,c:0,lc:0};function or(i,o,l,h,m){for(;l<i;)o=o<<8|ia(h,m),l+=8;l-=i,Xe.l=o>>l&(1<<i)-1,Xe.c=o,Xe.lc=l}let Le=new Array(59);function Ut(i){for(let l=0;l<=58;++l)Le[l]=0;for(let l=0;l<65537;++l)Le[i[l]]+=1;let o=0;for(let l=58;l>0;--l){let h=o+Le[l]>>1;Le[l]=o,o=h}for(let l=0;l<65537;++l){let h=i[l];h>0&&(i[l]=h|Le[h]++<<6)}}function Yr(i,o,l,h,m,g){let u=o,A=0,p=0;for(;h<=m;h++){if(u.value-o.value>l)return!1;or(6,A,p,i,u);let v=Xe.l;if(A=Xe.c,p=Xe.lc,g[h]=v,v==63){if(u.value-o.value>l)throw new Error("THREE.EXRLoader: Something wrong with hufUnpackEncTable");or(8,A,p,i,u);let T=Xe.l+6;if(A=Xe.c,p=Xe.lc,h+T>m+1)throw new Error("THREE.EXRLoader: Something wrong with hufUnpackEncTable");for(;T--;)g[h++]=0;h--}else if(v>=59){let T=v-59+2;if(h+T>m+1)throw new Error("THREE.EXRLoader: Something wrong with hufUnpackEncTable");for(;T--;)g[h++]=0;h--}}Ut(g)}function Qe(i){return i&63}function Xr(i){return i>>6}function zi(i,o,l,h){for(;o<=l;o++){let m=Xr(i[o]),g=Qe(i[o]);if(m>>g)throw new Error("THREE.EXRLoader: Invalid table entry");if(g>14){let u=h[m>>g-14];if(u.len)throw new Error("THREE.EXRLoader: Invalid table entry");if(u.lit++,u.p){let A=u.p;u.p=new Array(u.lit);for(let p=0;p<u.lit-1;++p)u.p[p]=A[p]}else u.p=new Array(1);u.p[u.lit-1]=o}else if(g){let u=0;for(let A=1<<14-g;A>0;A--){let p=h[(m<<14-g)+u];if(p.len||p.p)throw new Error("THREE.EXRLoader: Invalid table entry");p.len=g,p.lit=o,u++}}}return!0}let Be={c:0,lc:0};function et(i,o,l,h){i=i<<8|ia(l,h),o+=8,Be.c=i,Be.lc=o}let Ze={c:0,lc:0};function ot(i,o,l,h,m,g,u,A,p){if(i==o){h<8&&(et(l,h,m,g),l=Be.c,h=Be.lc),h-=8;let v=l>>h;if(v=new Uint8Array([v])[0],A.value+v>p)return!1;let T=u[A.value-1];for(;v-- >0;)u[A.value++]=T}else if(A.value<p)u[A.value++]=i;else return!1;Ze.c=l,Ze.lc=h}function Dt(i){return i&65535}function Lt(i){let o=Dt(i);return o>32767?o-65536:o}let $={a:0,b:0};function ct(i,o){let l=Lt(i),m=Lt(o),g=l+(m&1)+(m>>1),u=g,A=g-m;$.a=u,$.b=A}function Tt(i,o){let l=Dt(i),h=Dt(o),m=l-(h>>1)&65535,g=h+m-32768&65535;$.a=g,$.b=m}function Qr(i,o,l,h,m,g,u){let A=u<16384,p=l>m?m:l,v=1,T,C;for(;v<=p;)v<<=1;for(v>>=1,T=v,v>>=1;v>=1;){C=0;let S=C+g*(m-T),R=g*v,M=g*T,D=h*v,_=h*T,U,z,F,Y;for(;C<=S;C+=M){let b=C,P=C+h*(l-T);for(;b<=P;b+=_){let O=b+D,J=b+R,X=J+D;A?(ct(i[b+o],i[J+o]),U=$.a,F=$.b,ct(i[O+o],i[X+o]),z=$.a,Y=$.b,ct(U,z),i[b+o]=$.a,i[O+o]=$.b,ct(F,Y),i[J+o]=$.a,i[X+o]=$.b):(Tt(i[b+o],i[J+o]),U=$.a,F=$.b,Tt(i[O+o],i[X+o]),z=$.a,Y=$.b,Tt(U,z),i[b+o]=$.a,i[O+o]=$.b,Tt(F,Y),i[J+o]=$.a,i[X+o]=$.b)}if(l&v){let O=b+R;A?ct(i[b+o],i[O+o]):Tt(i[b+o],i[O+o]),U=$.a,i[O+o]=$.b,i[b+o]=U}}if(m&v){let b=C,P=C+h*(l-T);for(;b<=P;b+=_){let O=b+D;A?ct(i[b+o],i[O+o]):Tt(i[b+o],i[O+o]),U=$.a,i[O+o]=$.b,i[b+o]=U}}T=v,v>>=1}return C}function Zr(i,o,l,h,m,g,u,A,p){let v=0,T=0,C=u,S=Math.trunc(h.value+(m+7)/8);for(;h.value<S;)for(et(v,T,l,h),v=Be.c,T=Be.lc;T>=14;){let M=v>>T-14&16383,D=o[M];if(D.len)T-=D.len,ot(D.lit,g,v,T,l,h,A,p,C),v=Ze.c,T=Ze.lc;else{if(!D.p)throw new Error("THREE.EXRLoader: hufDecode issues");let _;for(_=0;_<D.lit;_++){let U=Qe(i[D.p[_]]);for(;T<U&&h.value<S;)et(v,T,l,h),v=Be.c,T=Be.lc;if(T>=U&&Xr(i[D.p[_]])==(v>>T-U&(1<<U)-1)){T-=U,ot(D.p[_],g,v,T,l,h,A,p,C),v=Ze.c,T=Ze.lc;break}}if(_==D.lit)throw new Error("THREE.EXRLoader: hufDecode issues")}}let R=8-m&7;for(v>>=R,T-=R;T>0;){let M=o[v<<14-T&16383];if(M.len)T-=M.len,ot(M.lit,g,v,T,l,h,A,p,C),v=Ze.c,T=Ze.lc;else throw new Error("THREE.EXRLoader: hufDecode issues")}return!0}function cr(i,o,l,h,m,g){let u={value:0},A=l.value,p=be(o,l),v=be(o,l);l.value+=4;let T=be(o,l);if(l.value+=4,p<0||p>=65537||v<0||v>=65537)throw new Error("THREE.EXRLoader: Something wrong with HUF_ENCSIZE");let C=new Array(65537),S=new Array(16384);Gi(S);let R=h-(l.value-A);if(Yr(i,l,R,p,v,C),T>8*(h-(l.value-A)))throw new Error("THREE.EXRLoader: Something wrong with hufUncompress");zi(C,p,v,S),Zr(C,S,i,l,T,v,g,m,u)}function co(i,o,l){for(let h=0;h<l;++h)o[h]=i[o[h]]}function Kr(i){for(let o=1;o<i.length;o++){let l=i[o-1]+i[o]-128;i[o]=l}}function jr(i,o){let l=0,h=Math.floor((i.length+1)/2),m=0,g=i.length-1;for(;!(m>g||(o[m++]=i[l++],m>g));)o[m++]=i[h++]}function ki(i){let o=i.byteLength,l=new Array,h=0,m=new DataView(i);for(;o>0;){let g=m.getInt8(h++);if(g<0){let u=-g;o-=u+1;for(let A=0;A<u;A++)l.push(m.getUint8(h++))}else{let u=g;o-=2;let A=m.getUint8(h++);for(let p=0;p<u+1;p++)l.push(A)}}return l}function lo(i,o,l,h,m,g){let u=new DataView(g.buffer),A=l[i.idx[0]].width,p=l[i.idx[0]].height,v=3,T=Math.floor(A/8),C=Math.ceil(A/8),S=Math.ceil(p/8),R=A-(C-1)*8,M=p-(S-1)*8,D={value:0},_=new Array(v),U=new Array(v),z=new Array(v),F=new Array(v),Y=new Array(v);for(let P=0;P<v;++P)Y[P]=o[i.idx[P]],_[P]=P<1?0:_[P-1]+C*S,U[P]=new Float32Array(64),z[P]=new Uint16Array(64),F[P]=new Uint16Array(C*64);for(let P=0;P<S;++P){let O=8;P==S-1&&(O=M);let J=8;for(let H=0;H<C;++H){H==C-1&&(J=R);for(let k=0;k<v;++k)z[k].fill(0),z[k][0]=m[_[k]++],jn(D,h,z[k]),qn(z[k],U[k]),Jn(U[k]);v==3&&ho(U);for(let k=0;k<v;++k)ta(U[k],F[k],H*64)}let X=0;for(let H=0;H<v;++H){let k=l[i.idx[H]].type;for(let he=8*P;he<8*P+O;++he){X=Y[H][he];for(let Oe=0;Oe<T;++Oe){let ee=Oe*64+(he&7)*8;u.setUint16(X+0*k,F[H][ee+0],!0),u.setUint16(X+2*k,F[H][ee+1],!0),u.setUint16(X+4*k,F[H][ee+2],!0),u.setUint16(X+6*k,F[H][ee+3],!0),u.setUint16(X+8*k,F[H][ee+4],!0),u.setUint16(X+10*k,F[H][ee+5],!0),u.setUint16(X+12*k,F[H][ee+6],!0),u.setUint16(X+14*k,F[H][ee+7],!0),X+=16*k}}if(T!=C)for(let he=8*P;he<8*P+O;++he){let Oe=Y[H][he]+8*T*2*k,ee=T*64+(he&7)*8;for(let tt=0;tt<J;++tt)u.setUint16(Oe+tt*2*k,F[H][ee+tt],!0)}}}let b=new Uint16Array(A);u=new DataView(g.buffer);for(let P=0;P<v;++P){l[i.idx[P]].decoded=!0;let O=l[i.idx[P]].type;if(l[P].type==2)for(let J=0;J<p;++J){let X=Y[P][J];for(let H=0;H<A;++H)b[H]=u.getUint16(X+H*2*O,!0);for(let H=0;H<A;++H)u.setFloat32(X+H*2*O,I.fromHalfFloat(b[H]),!0)}}}function uo(i,o,l,h,m,g){let u=new DataView(g.buffer),A=l[i],p=A.width,v=A.height,T=Math.ceil(p/8),C=Math.ceil(v/8),S=Math.floor(p/8),R=p-(T-1)*8,M=v-(C-1)*8,D={value:0},_=0,U=new Float32Array(64),z=new Uint16Array(64),F=new Uint16Array(T*64);for(let Y=0;Y<C;++Y){let b=8;Y==C-1&&(b=M);for(let P=0;P<T;++P)z.fill(0),z[0]=m[_++],jn(D,h,z),qn(z,U),Jn(U),ta(U,F,P*64);for(let P=8*Y;P<8*Y+b;++P){let O=o[i][P];for(let J=0;J<S;++J){let X=J*64+(P&7)*8;for(let H=0;H<8;++H)u.setUint16(O+H*2*A.type,F[X+H],!0);O+=16*A.type}if(T!=S){let J=S*64+(P&7)*8;for(let X=0;X<R;++X)u.setUint16(O+X*2*A.type,F[J+X],!0)}}}A.decoded=!0}function jn(i,o,l){let h,m=1;for(;m<64;)h=o[i.value],h==65280?m=64:h>>8==255?m+=h&255:(l[m]=h,m++),i.value++}function qn(i,o){o[0]=I.fromHalfFloat(i[0]),o[1]=I.fromHalfFloat(i[1]),o[2]=I.fromHalfFloat(i[5]),o[3]=I.fromHalfFloat(i[6]),o[4]=I.fromHalfFloat(i[14]),o[5]=I.fromHalfFloat(i[15]),o[6]=I.fromHalfFloat(i[27]),o[7]=I.fromHalfFloat(i[28]),o[8]=I.fromHalfFloat(i[2]),o[9]=I.fromHalfFloat(i[4]),o[10]=I.fromHalfFloat(i[7]),o[11]=I.fromHalfFloat(i[13]),o[12]=I.fromHalfFloat(i[16]),o[13]=I.fromHalfFloat(i[26]),o[14]=I.fromHalfFloat(i[29]),o[15]=I.fromHalfFloat(i[42]),o[16]=I.fromHalfFloat(i[3]),o[17]=I.fromHalfFloat(i[8]),o[18]=I.fromHalfFloat(i[12]),o[19]=I.fromHalfFloat(i[17]),o[20]=I.fromHalfFloat(i[25]),o[21]=I.fromHalfFloat(i[30]),o[22]=I.fromHalfFloat(i[41]),o[23]=I.fromHalfFloat(i[43]),o[24]=I.fromHalfFloat(i[9]),o[25]=I.fromHalfFloat(i[11]),o[26]=I.fromHalfFloat(i[18]),o[27]=I.fromHalfFloat(i[24]),o[28]=I.fromHalfFloat(i[31]),o[29]=I.fromHalfFloat(i[40]),o[30]=I.fromHalfFloat(i[44]),o[31]=I.fromHalfFloat(i[53]),o[32]=I.fromHalfFloat(i[10]),o[33]=I.fromHalfFloat(i[19]),o[34]=I.fromHalfFloat(i[23]),o[35]=I.fromHalfFloat(i[32]),o[36]=I.fromHalfFloat(i[39]),o[37]=I.fromHalfFloat(i[45]),o[38]=I.fromHalfFloat(i[52]),o[39]=I.fromHalfFloat(i[54]),o[40]=I.fromHalfFloat(i[20]),o[41]=I.fromHalfFloat(i[22]),o[42]=I.fromHalfFloat(i[33]),o[43]=I.fromHalfFloat(i[38]),o[44]=I.fromHalfFloat(i[46]),o[45]=I.fromHalfFloat(i[51]),o[46]=I.fromHalfFloat(i[55]),o[47]=I.fromHalfFloat(i[60]),o[48]=I.fromHalfFloat(i[21]),o[49]=I.fromHalfFloat(i[34]),o[50]=I.fromHalfFloat(i[37]),o[51]=I.fromHalfFloat(i[47]),o[52]=I.fromHalfFloat(i[50]),o[53]=I.fromHalfFloat(i[56]),o[54]=I.fromHalfFloat(i[59]),o[55]=I.fromHalfFloat(i[61]),o[56]=I.fromHalfFloat(i[35]),o[57]=I.fromHalfFloat(i[36]),o[58]=I.fromHalfFloat(i[48]),o[59]=I.fromHalfFloat(i[49]),o[60]=I.fromHalfFloat(i[57]),o[61]=I.fromHalfFloat(i[58]),o[62]=I.fromHalfFloat(i[62]),o[63]=I.fromHalfFloat(i[63])}function Jn(i){let o=.5*Math.cos(.7853975),l=.5*Math.cos(3.14159/16),h=.5*Math.cos(3.14159/8),m=.5*Math.cos(3*3.14159/16),g=.5*Math.cos(5*3.14159/16),u=.5*Math.cos(3*3.14159/8),A=.5*Math.cos(7*3.14159/16),p=new Array(4),v=new Array(4),T=new Array(4),C=new Array(4);for(let S=0;S<8;++S){let R=S*8;p[0]=h*i[R+2],p[1]=u*i[R+2],p[2]=h*i[R+6],p[3]=u*i[R+6],v[0]=l*i[R+1]+m*i[R+3]+g*i[R+5]+A*i[R+7],v[1]=m*i[R+1]-A*i[R+3]-l*i[R+5]-g*i[R+7],v[2]=g*i[R+1]-l*i[R+3]+A*i[R+5]+m*i[R+7],v[3]=A*i[R+1]-g*i[R+3]+m*i[R+5]-l*i[R+7],T[0]=o*(i[R+0]+i[R+4]),T[3]=o*(i[R+0]-i[R+4]),T[1]=p[0]+p[3],T[2]=p[1]-p[2],C[0]=T[0]+T[1],C[1]=T[3]+T[2],C[2]=T[3]-T[2],C[3]=T[0]-T[1],i[R+0]=C[0]+v[0],i[R+1]=C[1]+v[1],i[R+2]=C[2]+v[2],i[R+3]=C[3]+v[3],i[R+4]=C[3]-v[3],i[R+5]=C[2]-v[2],i[R+6]=C[1]-v[1],i[R+7]=C[0]-v[0]}for(let S=0;S<8;++S)p[0]=h*i[16+S],p[1]=u*i[16+S],p[2]=h*i[48+S],p[3]=u*i[48+S],v[0]=l*i[8+S]+m*i[24+S]+g*i[40+S]+A*i[56+S],v[1]=m*i[8+S]-A*i[24+S]-l*i[40+S]-g*i[56+S],v[2]=g*i[8+S]-l*i[24+S]+A*i[40+S]+m*i[56+S],v[3]=A*i[8+S]-g*i[24+S]+m*i[40+S]-l*i[56+S],T[0]=o*(i[S]+i[32+S]),T[3]=o*(i[S]-i[32+S]),T[1]=p[0]+p[3],T[2]=p[1]-p[2],C[0]=T[0]+T[1],C[1]=T[3]+T[2],C[2]=T[3]-T[2],C[3]=T[0]-T[1],i[0+S]=C[0]+v[0],i[8+S]=C[1]+v[1],i[16+S]=C[2]+v[2],i[24+S]=C[3]+v[3],i[32+S]=C[3]-v[3],i[40+S]=C[2]-v[2],i[48+S]=C[1]-v[1],i[56+S]=C[0]-v[0]}function ho(i){for(let o=0;o<64;++o){let l=i[0][o],h=i[1][o],m=i[2][o];i[0][o]=l+1.5747*m,i[1][o]=l-.1873*h-.4682*m,i[2][o]=l+1.8556*h}}let Wi=new Float32Array(1),$n=new Uint32Array(Wi.buffer);function ea(i){Wi[0]=i;let o=$n[0],l=o>>>16&32768,h=o&2147483647;if(h>=1199570944)return l|(h>2139095040?32256:31744);if(h<947912704)return Wi[0]=Math.abs(i)+.5,l|$n[0]-1056964608;let m=h+4095+(h>>>13&1);return l|m-939524096>>>13}function ta(i,o,l){if(le===null){le=new Uint16Array(65536);for(let h=1;h<65536;++h){if((h&31744)===31744)continue;let m=I.fromHalfFloat(h),g=Math.abs(m),u=g<=1?Math.pow(g,2.2):Math.pow(Se,g-1);le[h]=ea(m<0?-u:u)}}for(let h=0;h<64;++h)o[l+h]=le[ea(i[h])]}function qr(i){return new DataView(i.array.buffer,i.offset.value,i.size)}function fo(i){let o=i.viewer.buffer.slice(i.offset.value,i.offset.value+i.size),l=new Uint8Array(ki(o)),h=new Uint8Array(l.length);return Kr(l),jr(l,h),new DataView(h.buffer)}function Vi(i){let o=i.array.slice(i.offset.value,i.offset.value+i.size),l=zt(o),h=new Uint8Array(l.length);return Kr(l),jr(l,h),new DataView(h.buffer)}function mo(i){let o=i.viewer,l={value:i.offset.value},h=new Uint16Array(i.columns*i.lines*(i.inputChannels.length*i.type)),m=new Uint8Array(8192),g=0,u=new Array(i.inputChannels.length);for(let M=0,D=i.inputChannels.length;M<D;M++)u[M]={},u[M].start=g,u[M].end=u[M].start,u[M].nx=i.columns,u[M].ny=i.lines,u[M].size=i.type,g+=u[M].nx*u[M].ny*u[M].size;let A=lr(o,l),p=lr(o,l);if(p>=8192)throw new Error("THREE.EXRLoader: Something is wrong with PIZ_COMPRESSION BITMAP_SIZE");if(A<=p)for(let M=0;M<p-A+1;M++)m[M+A]=St(o,l);let v=new Uint16Array(65536),T=At(m,v),C=be(o,l);cr(i.array,o,l,C,h,g);for(let M=0;M<i.inputChannels.length;++M){let D=u[M];for(let _=0;_<u[M].size;++_)Qr(h,D.start+_,D.nx,D.size,D.ny,D.nx*D.size,T)}co(v,h,g);let S=0,R=new Uint8Array(h.buffer.byteLength);for(let M=0;M<i.lines;M++)for(let D=0;D<i.inputChannels.length;D++){let _=u[D],U=_.nx*_.size,z=new Uint8Array(h.buffer,_.end*2,U*2);R.set(z,S),S+=U*2,_.end+=U}return new DataView(R.buffer)}function po(i){let o=i.array.slice(i.offset.value,i.offset.value+i.size),l=zt(o),h=i.inputChannels.length*i.lines*i.columns*i.totalBytes,m=new ArrayBuffer(h),g=new DataView(m),u=0,A=0,p=new Array(4);for(let v=0;v<i.lines;v++)for(let T=0;T<i.inputChannels.length;T++){let C=0;switch(i.inputChannels[T].pixelType){case 1:p[0]=u,p[1]=p[0]+i.columns,u=p[1]+i.columns;for(let R=0;R<i.columns;++R){let M=l[p[0]++]<<8|l[p[1]++];C+=M,g.setUint16(A,C,!0),A+=2}break;case 2:p[0]=u,p[1]=p[0]+i.columns,p[2]=p[1]+i.columns,u=p[2]+i.columns;for(let R=0;R<i.columns;++R){let M=l[p[0]++]<<24|l[p[1]++]<<16|l[p[2]++]<<8;C+=M,g.setUint32(A,C,!0),A+=4}break}}return g}function go(i){let o=i.array,l=i.offset.value,h=i.columns,m=i.lines,g=i.inputChannels,u=i.totalBytes,A=we.compression==="B44A_COMPRESSION",p=new Uint8Array(m*h*u),v=new Uint16Array(16),T=0;for(let C=0;C<g.length;C++){let S=g[C],R=S.pixelType*2,M=Math.ceil(h/S.xSampling),D=Math.ceil(m/S.ySampling),_=S.xSampling===1&&S.ySampling===1;if(S.pixelType!==1){for(let F=0;F<D;F++)if(_){let Y=F*h*u+T*h;for(let b=0;b<M*R;b++)p[Y+b]=o[l++]}else l+=M*R;T+=R;continue}let U=Math.ceil(M/4),z=Math.ceil(D/4);for(let F=0;F<z;F++)for(let Y=0;Y<U;Y++){if(A&&o[l+2]>=52){let b=o[l]<<8|o[l+1],P=b&32768?b&32767:~b&65535;v.fill(P),l+=3}else{let b=o[l]<<8|o[l+1],P=o[l+2]>>2,O=32<<P,J=b+((o[l+2]<<4|o[l+3]>>4)&63)*(1<<P)-O&65535,X=J+((o[l+3]<<2|o[l+4]>>6)&63)*(1<<P)-O&65535,H=X+(o[l+4]&63)*(1<<P)-O&65535,k=b+(o[l+5]>>2&63)*(1<<P)-O&65535,he=J+((o[l+5]<<4|o[l+6]>>4)&63)*(1<<P)-O&65535,Oe=X+((o[l+6]<<2|o[l+7]>>6)&63)*(1<<P)-O&65535,ee=H+(o[l+7]&63)*(1<<P)-O&65535,tt=k+(o[l+8]>>2&63)*(1<<P)-O&65535,Bt=he+((o[l+8]<<4|o[l+9]>>4)&63)*(1<<P)-O&65535,ur=Oe+((o[l+9]<<2|o[l+10]>>6)&63)*(1<<P)-O&65535,rt=ee+(o[l+10]&63)*(1<<P)-O&65535,Rt=tt+(o[l+11]>>2&63)*(1<<P)-O&65535,ri=Bt+((o[l+11]<<4|o[l+12]>>4)&63)*(1<<P)-O&65535,ii=ur+((o[l+12]<<2|o[l+13]>>6)&63)*(1<<P)-O&65535,ni=rt+(o[l+13]&63)*(1<<P)-O&65535,hr=[b,k,tt,Rt,J,he,Bt,ri,X,Oe,ur,ii,H,ee,rt,ni];for(let Ft=0;Ft<16;Ft++)v[Ft]=hr[Ft]&32768?hr[Ft]&32767:~hr[Ft]&65535;l+=14}if(S.pLinear){if(Ne===null){Ne=new Uint16Array(65536);for(let b=0;b<65536;b++)if((b&31744)===31744||b>32768)Ne[b]=0;else{let P=I.fromHalfFloat(b);Ne[b]=P<=0?0:I.toHalfFloat(8*Math.log(P))}}for(let b=0;b<16;b++)v[b]=Ne[v[b]]}for(let b=0;b<4;b++){let P=F*4+b;if(!(P>=D))for(let O=0;O<4;O++){let J=Y*4+O;if(J>=M)continue;let X=v[b*4+O];for(let H=0;H<S.ySampling;H++){let k=P*S.ySampling+H;if(!(k>=m))for(let he=0;he<S.xSampling;he++){let Oe=J*S.xSampling+he;if(Oe>=h)continue;let ee=k*h*u+T*h+Oe*2;p[ee]=X&255,p[ee+1]=X>>8&255}}}}}T+=2}return new DataView(p.buffer)}function ra(i){let o=i.viewer,l={value:i.offset.value},h=new Uint8Array(i.columns*i.lines*(i.inputChannels.length*i.type*2)),m={version:me(o,l),unknownUncompressedSize:me(o,l),unknownCompressedSize:me(o,l),acCompressedSize:me(o,l),dcCompressedSize:me(o,l),rleCompressedSize:me(o,l),rleUncompressedSize:me(o,l),rleRawSize:me(o,l),totalAcUncompressedCount:me(o,l),totalDcUncompressedCount:me(o,l),acCompression:me(o,l)};if(m.version<2)throw new Error("THREE.EXRLoader: "+we.compression+" version "+m.version+" is unsupported");let g=new Array,u=lr(o,l)-2;for(;u>0;){let D=Jr(o.buffer,l),_=St(o,l),U=_>>2&3,z=(_>>4)-1,F=new Int8Array([z])[0],Y=St(o,l);g.push({name:D,index:F,type:Y,compression:U}),u-=D.length+3}let A=we.channels,p=new Array(i.inputChannels.length);for(let D=0;D<i.inputChannels.length;++D){let _=p[D]={},U=A[D];_.name=U.name,_.compression=0,_.decoded=!1,_.type=U.pixelType,_.pLinear=U.pLinear,_.width=i.columns,_.height=i.lines}let v={idx:new Array(3)};for(let D=0;D<i.inputChannels.length;++D){let _=p[D],U=_.name.lastIndexOf("."),z=U>=0?_.name.substring(U+1):_.name;for(let F=0;F<g.length;++F){let Y=g[F];z===Y.name&&_.type===Y.type&&(_.compression=Y.compression,Y.index>=0&&(v.idx[Y.index]=D),_.offset=D)}}let T,C,S;if(m.acCompressedSize>0)switch(m.acCompression){case 0:T=new Uint16Array(m.totalAcUncompressedCount),cr(i.array,o,l,m.acCompressedSize,T,m.totalAcUncompressedCount);break;case 1:let D=i.array.slice(l.value,l.value+m.totalAcUncompressedCount),_=zt(D);T=new Uint16Array(_.buffer),l.value+=m.totalAcUncompressedCount;break}if(m.dcCompressedSize>0){let D={array:i.array,offset:l,size:m.dcCompressedSize};C=new Uint16Array(Vi(D).buffer),l.value+=m.dcCompressedSize}if(m.rleRawSize>0){let D=i.array.slice(l.value,l.value+m.rleCompressedSize),_=zt(D);S=ki(_.buffer),l.value+=m.rleCompressedSize}let R=0,M=new Array(p.length);for(let D=0;D<M.length;++D)M[D]=new Array;for(let D=0;D<i.lines;++D)for(let _=0;_<p.length;++_)M[_].push(R),R+=p[_].width*i.type*2;v.idx[0]!==void 0&&p[v.idx[0]]&&lo(v,M,p,T,C,h);for(let D=0;D<p.length;++D){let _=p[D];if(!_.decoded)switch(_.compression){case 2:let U=0,z=0;for(let F=0;F<i.lines;++F){let Y=M[D][U];for(let b=0;b<_.width;++b){for(let P=0;P<2*_.type;++P)h[Y++]=S[z+P*_.width*_.height];z++}U++}break;case 1:uo(D,M,p,T,C,h);break;default:throw new Error("THREE.EXRLoader: unsupported channel compression")}}return new DataView(h.buffer)}function Jr(i,o){let l=new Uint8Array(i),h=0;for(;l[o.value+h]!=0;)h+=1;let m=new TextDecoder().decode(l.slice(o.value,o.value+h));return o.value=o.value+h+1,m}function vo(i,o,l){let h=new TextDecoder().decode(new Uint8Array(i).slice(o.value,o.value+l));return o.value=o.value+l,h}function Ao(i,o){let l=Re(i,o),h=be(i,o);return[l,h]}function To(i,o){let l=be(i,o),h=be(i,o);return[l,h]}function Re(i,o){let l=i.getInt32(o.value,!0);return o.value=o.value+4,l}function be(i,o){let l=i.getUint32(o.value,!0);return o.value=o.value+4,l}function ia(i,o){let l=i[o.value];return o.value=o.value+1,l}function St(i,o){let l=i.getUint8(o.value);return o.value=o.value+1,l}let me=function(i,o){let l=Number(i.getBigInt64(o.value,!0));return o.value+=8,l};function Ee(i,o){let l=i.getFloat32(o.value,!0);return o.value+=4,l}function So(i,o){return I.toHalfFloat(Ee(i,o))}function lr(i,o){let l=i.getUint16(o.value,!0);return o.value+=2,l}function xo(i,o){return I.fromHalfFloat(lr(i,o))}function Eo(i,o,l,h){let m=l.value,g=[];for(;l.value<m+h-1;){let u=Jr(o,l),A=Re(i,l),p=St(i,l);l.value+=3;let v=Re(i,l),T=Re(i,l);g.push({name:u,pixelType:A,pLinear:p,xSampling:v,ySampling:T})}return l.value+=1,g}function wo(i,o){let l=Ee(i,o),h=Ee(i,o),m=Ee(i,o),g=Ee(i,o),u=Ee(i,o),A=Ee(i,o),p=Ee(i,o),v=Ee(i,o);return{redX:l,redY:h,greenX:m,greenY:g,blueX:u,blueY:A,whiteX:p,whiteY:v}}function yo(i,o){let l=["NO_COMPRESSION","RLE_COMPRESSION","ZIPS_COMPRESSION","ZIP_COMPRESSION","PIZ_COMPRESSION","PXR24_COMPRESSION","B44_COMPRESSION","B44A_COMPRESSION","DWAA_COMPRESSION","DWAB_COMPRESSION"],h=St(i,o);return l[h]}function Co(i,o){let l=Re(i,o),h=Re(i,o),m=Re(i,o),g=Re(i,o);return{xMin:l,yMin:h,xMax:m,yMax:g}}function Do(i,o){let l=["INCREASING_Y","DECREASING_Y","RANDOM_Y"],h=St(i,o);return l[h]}function Ro(i,o){let l=["ENVMAP_LATLONG","ENVMAP_CUBE"],h=St(i,o);return l[h]}function Io(i,o){let l=["ONE_LEVEL","MIPMAP_LEVELS","RIPMAP_LEVELS"],h=["ROUND_DOWN","ROUND_UP"],m=be(i,o),g=be(i,o),u=St(i,o);return{xSize:m,ySize:g,levelMode:l[u&15],roundingMode:h[u>>4]}}function _o(i,o){let l=Ee(i,o),h=Ee(i,o);return[l,h]}function Mo(i,o){let l=Ee(i,o),h=Ee(i,o),m=Ee(i,o);return[l,h,m]}function Po(i,o,l,h,m){if(h==="string"||h==="stringvector"||h==="iccProfile")return vo(o,l,m);if(h==="chlist")return Eo(i,o,l,m);if(h==="chromaticities")return wo(i,l);if(h==="compression")return yo(i,l);if(h==="box2i")return Co(i,l);if(h==="envmap")return Ro(i,l);if(h==="tiledesc")return Io(i,l);if(h==="lineOrder")return Do(i,l);if(h==="float")return Ee(i,l);if(h==="v2f")return _o(i,l);if(h==="v3f")return Mo(i,l);if(h==="int")return Re(i,l);if(h==="rational")return Ao(i,l);if(h==="timecode")return To(i,l);if(h==="preview"||h==="deepImageState"||h==="idmanifest")return l.value+=m,"skipped";l.value+=m}function No(i,o){let l=Math.log2(i);return o=="ROUND_DOWN"?Math.floor(l):Math.ceil(l)}function bo(i,o,l){let h=0;switch(i.levelMode){case"ONE_LEVEL":h=1;break;case"MIPMAP_LEVELS":h=No(Math.max(o,l),i.roundingMode)+1;break;case"RIPMAP_LEVELS":throw new Error("THREE.EXRLoader: RIPMAP_LEVELS tiles currently unsupported.")}return h}function na(i,o,l,h){let m=new Array(i);for(let g=0;g<i;g++){let u=1<<g,A=o/u|0;h=="ROUND_UP"&&A*u<o&&(A+=1);let p=Math.max(A,1);m[g]=(p+l-1)/l|0}return m}function Oo(){let i=this,o=i.offset,l={value:0};for(let h=0;h<i.tileCount;h++){let m=Re(i.viewer,o),g=Re(i.viewer,o);o.value+=8,i.size=be(i.viewer,o);let u=m*i.blockWidth,A=g*i.blockHeight;i.columns=u+i.blockWidth>i.width?i.width-u:i.blockWidth,i.lines=A+i.blockHeight>i.height?i.height-A:i.blockHeight;let p=i.columns*i.totalBytes,T=i.size<i.lines*p?i.uncompress(i):qr(i);o.value+=i.size;for(let C=0;C<i.lines;C++){let S=C*i.columns*i.totalBytes;for(let R=0;R<i.inputChannels.length;R++){let M=we.channels[R].name,D=i.channelByteOffsets[M]*i.columns,_=i.decodeChannels[M];if(_===void 0)continue;l.value=S+D;let U=(i.height-(1+A+C))*i.outLineWidth;for(let z=0;z<i.columns;z++){let F=U+(z+u)*i.outputChannels+_;i.byteArray[F]=i.getter(T,l)}}}}}function Uo(){let i=this,o=i.offset,l={value:0};for(let h=0;h<i.height/i.blockHeight;h++){let m=Re(i.viewer,o)-we.dataWindow.yMin;i.size=be(i.viewer,o),i.lines=m+i.blockHeight>i.height?i.height-m:i.blockHeight;let g=i.columns*i.totalBytes,A=i.size<i.lines*g?i.uncompress(i):qr(i);o.value+=i.size;for(let p=0;p<i.lines;p++){let v=m+p,T=p*g,C=(i.height-1-v)*i.outLineWidth;for(let S=0;S<i.inputChannels.length;S++){let R=we.channels[S].name,M=i.channelByteOffsets[R]*i.columns,D=i.decodeChannels[R];if(D!==void 0){l.value=T+M;for(let _=0;_<i.columns;_++){let U=C+_*i.outputChannels+D;i.byteArray[U]=i.getter(A,l)}}}}}}function Lo(){let i=this,o=i.chunkOffsets,l={value:0};for(let h=0;h<o.length;h++){let m={value:o[h]};m.value+=4;let g=Re(i.viewer,m)-we.dataWindow.yMin;i.size=be(i.viewer,m),i.lines=g+i.blockHeight>i.height?i.height-g:i.blockHeight;let u=i.columns*i.totalBytes,A=i.size<i.lines*u,p=i.offset;i.offset=m;let v=A?i.uncompress(i):qr(i);i.offset=p;for(let T=0;T<i.lines;T++){let C=g+T,S=T*u,R=(i.height-1-C)*i.outLineWidth;for(let M=0;M<i.inputChannels.length;M++){let D=we.channels[M].name,_=i.channelByteOffsets[D]*i.columns,U=i.decodeChannels[D];if(U!==void 0){l.value=S+_;for(let z=0;z<i.columns;z++){let F=R+z*i.outputChannels+U;i.byteArray[F]=i.getter(v,l)}}}}}}function aa(i,o,l,h){if(l===0)return null;let m=i.slice(o,o+l);switch(h){case"NO_COMPRESSION":return new DataView(m.buffer,m.byteOffset,m.byteLength);case"RLE_COMPRESSION":{let g=new Uint8Array(ki(m.buffer.slice(m.byteOffset,m.byteOffset+m.byteLength))),u=new Uint8Array(g.length);return Kr(g),jr(g,u),new DataView(u.buffer)}case"ZIPS_COMPRESSION":{let g=zt(m),u=new Uint8Array(g.length);return Kr(g),jr(g,u),new DataView(u.buffer)}default:throw new Error("THREE.EXRLoader: "+h+" is unsupported for deep data")}}function Bo(){let i=this,o=i.chunkOffsets,l=i.width,h=i.height,m=i.deepChannels,g=we.compression,u=i.multiPart,A=i.decodeChannels,p=i.outputChannels,v=i.byteArray instanceof Uint16Array,T=-1;for(let C=0;C<m.length;C++)if(m[C].name==="A"){T=C;break}for(let C=0;C<o.length;C++){let S={value:o[C]};u&&(S.value+=4);let R=Re(i.viewer,S)-we.dataWindow.yMin,M=me(i.viewer,S),D=me(i.viewer,S);me(i.viewer,S);let _=aa(i.array,S.value,M,g);if(S.value+=M,_===null)continue;let U=new Uint32Array(l);for(let O=0;O<l;O++)U[O]=_.getUint32(O*4,!0);let z=U[l-1];if(z===0){S.value+=D;continue}let F=aa(i.array,S.value,D,g),Y=[],b=0;for(let O=0;O<m.length;O++)Y.push(b),b+=z*m[O].bytesPerSample;let P=(h-1-R)*i.outLineWidth;for(let O=0;O<l;O++){let J=O===0?0:U[O-1],H=U[O]-J;if(H===0)continue;let k=new Float32Array(p),he=0;for(let ee=0;ee<H;ee++){let tt=J+ee,Bt=1-he;if(Bt<=0)break;let ur=1;if(T>=0){let rt=m[T].bytesPerSample,Rt=Y[T]+tt*rt;ur=rt===2?I.fromHalfFloat(F.getUint16(Rt,!0)):F.getFloat32(Rt,!0)}for(let rt=0;rt<m.length;rt++){let Rt=m[rt],ri=A[Rt.name];if(ri===void 0)continue;let ii=Rt.bytesPerSample,ni=Y[rt]+tt*ii,hr=ii===2?I.fromHalfFloat(F.getUint16(ni,!0)):F.getFloat32(ni,!0);k[ri]+=hr*Bt}he+=ur*Bt}A.A!==void 0&&(k[A.A]=he);let Oe=P+O*p;for(let ee=0;ee<p;ee++)i.byteArray[Oe+ee]=v?I.toHalfFloat(k[ee]):k[ee]}}}function sa(i,o,l){let h={},m=!1;for(;;){let g=Jr(o,l);if(g==="")break;m=!0;let u=Jr(o,l),A=be(i,l),p=Po(i,o,l,u,A);p===void 0?console.warn(`THREE.EXRLoader: Skipped unknown header attribute type '${u}'.`):h[g]=p}return m?h:null}function Fo(i,o,l){if(i.getUint32(0,!0)!=20000630)throw new Error("THREE.EXRLoader: Provided file doesn't appear to be in OpenEXR format.");let h=i.getUint8(4),m=i.getUint8(5),g={singleTile:!!(m&2),longName:!!(m&4),deepFormat:!!(m&8),multiPart:!!(m&16)};l.value=8;let u=[];if(g.multiPart){for(;;){let A=sa(i,o,l);if(A===null)break;A.version=h,A.spec=g,u.push(A)}if(u.length===0)throw new Error("THREE.EXRLoader: No valid part headers found.")}else{let A=sa(i,o,l);A.version=h,A.spec=g,u.push(A)}return u}function Ho(i,o,l,h,m,g){let u={size:0,viewer:o,array:l,offset:h,width:i.dataWindow.xMax-i.dataWindow.xMin+1,height:i.dataWindow.yMax-i.dataWindow.yMin+1,inputChannels:i.channels,channelByteOffsets:{},shouldExpand:!1,yCbCr:!1,totalBytes:null,columns:null,lines:null,type:null,uncompress:null,getter:null,format:null,colorSpace:_t};switch(i.compression){case"NO_COMPRESSION":u.blockHeight=1,u.uncompress=qr;break;case"RLE_COMPRESSION":u.blockHeight=1,u.uncompress=fo;break;case"ZIPS_COMPRESSION":u.blockHeight=1,u.uncompress=Vi;break;case"ZIP_COMPRESSION":u.blockHeight=16,u.uncompress=Vi;break;case"PIZ_COMPRESSION":u.blockHeight=32,u.uncompress=mo;break;case"PXR24_COMPRESSION":u.blockHeight=16,u.uncompress=po;break;case"B44_COMPRESSION":case"B44A_COMPRESSION":u.blockHeight=32,u.uncompress=go;break;case"DWAA_COMPRESSION":u.blockHeight=32,u.uncompress=ra;break;case"DWAB_COMPRESSION":u.blockHeight=256,u.uncompress=ra;break;default:throw new Error("THREE.EXRLoader: "+i.compression+" is unsupported")}let A={};for(let S of i.channels)switch(S.name){case"BY":case"RY":case"Y":case"R":case"G":case"B":case"A":A[S.name]=!0,u.type=S.pixelType}let p=!1,v=!1;if(A.Y&&A.RY&&A.BY)u.outputChannels=4,u.yCbCr=!0;else if(A.R&&A.G&&A.B)u.outputChannels=4;else if(A.Y)u.outputChannels=1;else throw new Error("THREE.EXRLoader: file contains unsupported data channels.");switch(u.outputChannels){case 4:g==Mt?(p=!A.A,u.format=Mt,u.colorSpace=_t,u.outputChannels=4,u.decodeChannels={R:0,G:1,B:2,A:3}):g==Tr?(u.format=Tr,u.colorSpace=_t,u.outputChannels=2,u.decodeChannels={R:0,G:1}):g==li?(u.format=li,u.colorSpace=_t,u.outputChannels=1,u.decodeChannels={R:0}):v=!0;break;case 1:g==Mt?(p=!0,u.format=Mt,u.colorSpace=_t,u.outputChannels=4,u.shouldExpand=!0,u.decodeChannels={Y:0}):g==Tr?(u.format=Tr,u.colorSpace=_t,u.outputChannels=2,u.shouldExpand=!0,u.decodeChannels={Y:0}):g==li?(u.format=li,u.colorSpace=_t,u.outputChannels=1,u.decodeChannels={Y:0}):v=!0;break;default:v=!0}if(v)throw new Error("THREE.EXRLoader: invalid output format for specified file.");if(u.yCbCr&&(u.format=Mt,u.outputChannels=4,u.decodeChannels={Y:0,RY:1,BY:2},p=!0),u.type==1)switch(m){case nn:u.getter=xo;break;case Ar:u.getter=lr;break}else if(u.type==2)switch(m){case nn:u.getter=Ee;break;case Ar:u.getter=So}else throw new Error("THREE.EXRLoader: unsupported pixelType "+u.type+" for "+i.compression+".");u.columns=u.width;let T=u.width*u.height*u.outputChannels;switch(m){case nn:u.byteArray=new Float32Array(T),p&&u.byteArray.fill(1,0,T);break;case Ar:u.byteArray=new Uint16Array(T),p&&u.byteArray.fill(15360,0,T);break;default:console.error("THREE.EXRLoader: unsupported type: ",m);break}let C=0;for(let S of i.channels)u.decodeChannels[S.name]!==void 0&&(u.channelByteOffsets[S.name]=C),C+=S.pixelType*2;if(u.totalBytes=C,u.outLineWidth=u.width*u.outputChannels,i.spec.deepFormat){u.deepChannels=[];let S=0;for(let R of i.channels){let M=R.pixelType===0?4:R.pixelType*2;u.deepChannels.push({name:R.name,pixelType:R.pixelType,bytesPerSample:M}),S+=M}u.deepBytesPerSample=S,u.chunkOffsets=i._chunkOffsets,u.multiPart=i.spec.multiPart,u.decode=Bo.bind(u)}else if(i.spec.singleTile){u.blockHeight=i.tiles.ySize,u.blockWidth=i.tiles.xSize;let S=bo(i.tiles,u.width,u.height),R=na(S,u.width,i.tiles.xSize,i.tiles.roundingMode),M=na(S,u.height,i.tiles.ySize,i.tiles.roundingMode);u.tileCount=R[0]*M[0];for(let D=0;D<S;D++)for(let _=0;_<M[D];_++)for(let U=0;U<R[D];U++)me(o,h);u.decode=Oo.bind(u)}else if(i.spec.multiPart)u.blockWidth=u.width,u.chunkOffsets=i._chunkOffsets,u.decode=Lo.bind(u);else{u.blockWidth=u.width;let S=Math.ceil(u.height/u.blockHeight);for(let R=0;R<S;R++)me(o,h);u.decode=Uo.bind(u)}return u}let $r={value:0},ei=new DataView(e),Go=new Uint8Array(e),ti=Fo(ei,e,$r),oa=Math.max(0,Math.min(this.part,ti.length-1)),we=ti[oa];if(we.spec.multiPart||we.spec.deepFormat)for(let i=0;i<ti.length;i++){let o=ti[i].chunkCount;if(i===oa){we._chunkOffsets=[];for(let l=0;l<o;l++)we._chunkOffsets.push(me(ei,$r))}else for(let l=0;l<o;l++)me(ei,$r)}let Fe=Ho(we,ei,Go,$r,this.type,this.outputFormat);if(Fe.decode(),Fe.shouldExpand){let i=Fe.byteArray;if(this.outputFormat==Mt)for(let o=0;o<i.length;o+=4)i[o+2]=i[o+1]=i[o];else if(this.outputFormat==Tr)for(let o=0;o<i.length;o+=2)i[o+1]=i[o]}if(Fe.yCbCr){let i=Fe.byteArray,o=Fe.width*Fe.height;if(this.type===Ar)for(let l=0;l<o;l++){let h=l*4,m=I.fromHalfFloat(i[h]),g=I.fromHalfFloat(i[h+1]),u=I.fromHalfFloat(i[h+2]),A=(1+g)*m,p=(1+u)*m,v=(m-A*.2126-p*.0722)/.7152;i[h]=I.toHalfFloat(Math.max(0,A)),i[h+1]=I.toHalfFloat(Math.max(0,v)),i[h+2]=I.toHalfFloat(Math.max(0,p))}else for(let l=0;l<o;l++){let h=l*4,m=i[h],g=i[h+1],u=i[h+2],A=(1+g)*m,p=(1+u)*m;i[h]=Math.max(0,A),i[h+1]=Math.max(0,(m-A*.2126-p*.0722)/.7152),i[h+2]=Math.max(0,p)}}return{header:we,width:Fe.width,height:Fe.height,data:Fe.byteArray,format:Fe.format,colorSpace:Fe.colorSpace,type:this.type,minFilter:ya,magFilter:ya,generateMipmaps:!1,flipY:!1}}setDataType(e){return this.type=e,this}setOutputFormat(e){return this.outputFormat=e,this}setPart(e){return this.part=e,this}};var ln=class extends Ir{load(e,t,n,a){let s=new hl(this.manager);s.setResponseType("arraybuffer"),s.setRequestHeader(this.requestHeader),s.setPath(this.path),s.setWithCredentials(this.withCredentials),s.load(e,c=>{Et(c instanceof ArrayBuffer);try{t(c)}catch(d){a!=null?a(d):console.error(d),this.manager.itemError(e)}},n,a)}};function Xa(r){return r instanceof dl?r.getContext().getExtension("OES_texture_float_linear")!=null:r.backend.hasFeature?.("float32-filterable")??!1}var El="This is not an object",wl="This is not a Float16Array object",Ia="This constructor is not a subclass of Float16Array",Qa="The constructor property value is not an object",yl="Species constructor didn't return TypedArray object",Cl="Derived constructor created TypedArray object which was too small length",yr="Attempting to access detached ArrayBuffer",un="Cannot convert undefined or null to object",hn="Cannot mix BigInt and other types, use explicit conversions",_a="@@iterator property is not callable",Ma="Reduce of empty array with no initial value",Dl="The comparison function must be either a function or undefined",an="Offset is out of bounds";function te(r){return(e,...t)=>Ie(r,e,t)}function Qt(r,e){return te(Wt(r,e).get)}var{apply:Ie,construct:Er,defineProperty:Rl,get:sn,getOwnPropertyDescriptor:Wt,getPrototypeOf:_r,has:dn,ownKeys:Za,set:Pa,setPrototypeOf:Ka}=Reflect,Il=Proxy,{EPSILON:_l,MAX_SAFE_INTEGER:Na,isFinite:ja,isNaN:Vt}=Number,{iterator:at,species:Ml,toStringTag:An,for:Pl}=Symbol,Yt=Object,{create:xi,defineProperty:Mr,freeze:Nl,is:ba}=Yt,fn=Yt.prototype,bl=fn.__lookupGetter__?te(fn.__lookupGetter__):(r,e)=>{if(r==null)throw re(un);let t=Yt(r);do{let n=Wt(t,e);if(n!==void 0)return ht(n,"get")?n.get:void 0}while((t=_r(t))!==null)},ht=Yt.hasOwn||te(fn.hasOwnProperty),qa=Array,Ja=qa.isArray,Ei=qa.prototype,Ol=te(Ei.join),Ul=te(Ei.push),Ll=te(Ei.toLocaleString),Tn=Ei[at],Bl=te(Tn),{abs:Fl,trunc:$a}=Math,wi=ArrayBuffer,Hl=wi.isView,es=wi.prototype,Gl=te(es.slice),zl=Qt(es,"byteLength"),mn=typeof SharedArrayBuffer<"u"?SharedArrayBuffer:null,kl=mn&&Qt(mn.prototype,"byteLength"),Sn=_r(Uint8Array),Wl=Sn.from,ge=Sn.prototype,Vl=ge[at],Yl=te(ge.keys),Xl=te(ge.values),Ql=te(ge.entries),Zl=te(ge.set),Oa=te(ge.reverse),Kl=te(ge.fill),jl=te(ge.copyWithin),Ua=te(ge.sort),xr=te(ge.slice),ql=te(ge.subarray),pe=Qt(ge,"buffer"),Pt=Qt(ge,"byteOffset"),j=Qt(ge,"length"),ts=Qt(ge,An),Jl=Uint8Array,Ue=Uint16Array,La=(...r)=>Ie(Wl,Ue,r),xn=Uint32Array,$l=Float32Array,Nt=_r([][at]()),yi=te(Nt.next),eu=te((function*(){})().next),tu=_r(Nt),ru=DataView.prototype,iu=te(ru.getUint16),re=TypeError,on=RangeError,rs=WeakSet,is=rs.prototype,nu=te(is.add),au=te(is.has),Ci=WeakMap,En=Ci.prototype,mi=te(En.get),su=te(En.has),wn=te(En.set),ns=new Ci,ou=xi(null,{next:{value:function(){let r=mi(ns,this);return yi(r)}},[at]:{value:function(){return this}}});function wr(r){if(r[at]===Tn&&Nt.next===yi)return r;let e=xi(ou);return wn(ns,e,Bl(r)),e}var as=new Ci,ss=xi(tu,{next:{value:function(){let r=mi(as,this);return eu(r)},writable:!0,configurable:!0}});for(let r of Za(Nt))r!=="next"&&Mr(ss,r,Wt(Nt,r));function Ba(r){let e=xi(ss);return wn(as,e,r),e}function pi(r){return r!==null&&typeof r=="object"||typeof r=="function"}function Fa(r){return r!==null&&typeof r=="object"}function gi(r){return ts(r)!==void 0}function pn(r){let e=ts(r);return e==="BigInt64Array"||e==="BigUint64Array"}function cu(r){try{return Ja(r)?!1:(zl(r),!0)}catch{return!1}}function os(r){if(mn===null)return!1;try{return kl(r),!0}catch{return!1}}function lu(r){return cu(r)||os(r)}function Ha(r){return Ja(r)?r[at]===Tn&&Nt.next===yi:!1}function uu(r){return gi(r)?r[at]===Vl&&Nt.next===yi:!1}function ui(r){if(typeof r!="string")return!1;let e=+r;return r!==e+""||!ja(e)?!1:e===$a(e)}var vi=Pl("__Float16Array__");function hu(r){if(!Fa(r))return!1;let e=_r(r);if(!Fa(e))return!1;let t=e.constructor;if(t===void 0)return!1;if(!pi(t))throw re(Qa);return dn(t,vi)}var gn=1/_l;function du(r){return r+gn-gn}var cs=6103515625e-14,fu=65504,ls=.0009765625,Ga=ls*cs,mu=ls*gn;function pu(r){let e=+r;if(!ja(e)||e===0)return e;let t=e>0?1:-1,n=Fl(e);if(n<cs)return t*du(n/Ga)*Ga;let a=(1+mu)*n,s=a-(a-n);return s>fu||Vt(s)?t*(1/0):t*s}var us=new wi(4),hs=new $l(us),ds=new xn(us),qe=new Ue(512),Je=new Jl(512);for(let r=0;r<256;++r){let e=r-127;e<-24?(qe[r]=0,qe[r|256]=32768,Je[r]=24,Je[r|256]=24):e<-14?(qe[r]=1024>>-e-14,qe[r|256]=1024>>-e-14|32768,Je[r]=-e-1,Je[r|256]=-e-1):e<=15?(qe[r]=e+15<<10,qe[r|256]=e+15<<10|32768,Je[r]=13,Je[r|256]=13):e<128?(qe[r]=31744,qe[r|256]=64512,Je[r]=24,Je[r|256]=24):(qe[r]=31744,qe[r|256]=64512,Je[r]=13,Je[r|256]=13)}function nt(r){hs[0]=pu(r);let e=ds[0],t=e>>23&511;return qe[t]+((e&8388607)>>Je[t])}var yn=new xn(2048);for(let r=1;r<1024;++r){let e=r<<13,t=0;for(;(e&8388608)===0;)e<<=1,t-=8388608;e&=-8388609,t+=947912704,yn[r]=e|t}for(let r=1024;r<2048;++r)yn[r]=939524096+(r-1024<<13);var Zt=new xn(64);for(let r=1;r<31;++r)Zt[r]=r<<23;Zt[31]=1199570944;Zt[32]=2147483648;for(let r=33;r<63;++r)Zt[r]=2147483648+(r-32<<23);Zt[63]=3347054592;var fs=new Ue(64);for(let r=1;r<64;++r)r!==32&&(fs[r]=1024);function q(r){let e=r>>10;return ds[0]=yn[fs[e]+(r&1023)]+Zt[e],hs[0]}function ut(r){let e=+r;return Vt(e)||e===0?0:$a(e)}function cn(r){let e=ut(r);return e<0?0:e<Na?e:Na}function hi(r,e){if(!pi(r))throw re(El);let t=r.constructor;if(t===void 0)return e;if(!pi(t))throw re(Qa);return t[Ml]??e}function Cr(r){if(os(r))return!1;try{return Gl(r,0,0),!1}catch{}return!0}function za(r,e){let t=Vt(r),n=Vt(e);if(t&&n)return 0;if(t)return 1;if(n||r<e)return-1;if(r>e)return 1;if(r===0&&e===0){let a=ba(r,0),s=ba(e,0);if(!a&&s)return-1;if(a&&!s)return 1}return 0}var Cn=2,Ai=new Ci;function kt(r){return su(Ai,r)||!Hl(r)&&hu(r)}function K(r){if(!kt(r))throw re(wl)}function di(r,e){let t=kt(r),n=gi(r);if(!t&&!n)throw re(yl);if(typeof e=="number"){let a;if(t){let s=G(r);a=j(s)}else a=j(r);if(a<e)throw re(Cl)}if(pn(r))throw re(hn)}function G(r){let e=mi(Ai,r);if(e!==void 0){let a=pe(e);if(Cr(a))throw re(yr);return e}let t=r.buffer;if(Cr(t))throw re(yr);let n=Er(Ge,[t,r.byteOffset,r.length],r.constructor);return mi(Ai,n)}function ka(r){let e=j(r),t=[];for(let n=0;n<e;++n)t[n]=q(r[n]);return t}var ms=new rs;for(let r of Za(ge)){if(r===An)continue;let e=Wt(ge,r);ht(e,"get")&&typeof e.get=="function"&&nu(ms,e.get)}var gu=Nl({get(r,e,t){return ui(e)&&ht(r,e)?q(sn(r,e)):au(ms,bl(r,e))?sn(r,e):sn(r,e,t)},set(r,e,t,n){return ui(e)&&ht(r,e)?Pa(r,e,nt(t)):Pa(r,e,t,n)},getOwnPropertyDescriptor(r,e){if(ui(e)&&ht(r,e)){let t=Wt(r,e);return t.value=q(t.value),t}return Wt(r,e)},defineProperty(r,e,t){return ui(e)&&ht(r,e)&&ht(t,"value")&&(t.value=nt(t.value)),Rl(r,e,t)}}),Ge=class r{constructor(e,t,n){let a;if(kt(e))a=Er(Ue,[G(e)],new.target);else if(pi(e)&&!lu(e)){let c,d;if(gi(e)){c=e,d=j(e);let f=pe(e);if(Cr(f))throw re(yr);if(pn(e))throw re(hn);let E=new wi(d*Cn);a=Er(Ue,[E],new.target)}else{let f=e[at];if(f!=null&&typeof f!="function")throw re(_a);f!=null?Ha(e)?(c=e,d=e.length):(c=[...e],d=c.length):(c=e,d=cn(c.length)),a=Er(Ue,[d],new.target)}for(let f=0;f<d;++f)a[f]=nt(c[f])}else a=Er(Ue,arguments,new.target);let s=new Il(a,gu);return wn(Ai,s,a),s}static from(e,...t){let n=this;if(!dn(n,vi))throw re(Ia);if(n===r){if(kt(e)&&t.length===0){let w=G(e),y=new Ue(pe(w),Pt(w),j(w));return new r(pe(xr(y)))}if(t.length===0)return new r(pe(La(e,nt)));let f=t[0],E=t[1];return new r(pe(La(e,function(w,...y){return nt(Ie(f,this,[w,...wr(y)]))},E)))}let a,s,c=e[at];if(c!=null&&typeof c!="function")throw re(_a);if(c!=null)Ha(e)?(a=e,s=e.length):uu(e)?(a=e,s=j(e)):(a=[...e],s=a.length);else{if(e==null)throw re(un);a=Yt(e),s=cn(a.length)}let d=new n(s);if(t.length===0)for(let f=0;f<s;++f)d[f]=a[f];else{let f=t[0],E=t[1];for(let w=0;w<s;++w)d[w]=Ie(f,E,[a[w],w])}return d}static of(...e){let t=this;if(!dn(t,vi))throw re(Ia);let n=e.length;if(t===r){let s=new r(n),c=G(s);for(let d=0;d<n;++d)c[d]=nt(e[d]);return s}let a=new t(n);for(let s=0;s<n;++s)a[s]=e[s];return a}keys(){K(this);let e=G(this);return Yl(e)}values(){K(this);let e=G(this);return Ba((function*(){for(let t of Xl(e))yield q(t)})())}entries(){K(this);let e=G(this);return Ba((function*(){for(let[t,n]of Ql(e))yield[t,q(n)]})())}at(e){K(this);let t=G(this),n=j(t),a=ut(e),s=a>=0?a:n+a;if(!(s<0||s>=n))return q(t[s])}with(e,t){K(this);let n=G(this),a=j(n),s=ut(e),c=s>=0?s:a+s,d=+t;if(c<0||c>=a)throw on(an);let f=new Ue(pe(n),Pt(n),j(n)),E=new r(pe(xr(f))),w=G(E);return w[c]=nt(d),E}map(e,...t){K(this);let n=G(this),a=j(n),s=t[0],c=hi(n,r);if(c===r){let f=new r(a),E=G(f);for(let w=0;w<a;++w){let y=q(n[w]);E[w]=nt(Ie(e,s,[y,w,this]))}return f}let d=new c(a);di(d,a);for(let f=0;f<a;++f){let E=q(n[f]);d[f]=Ie(e,s,[E,f,this])}return d}filter(e,...t){K(this);let n=G(this),a=j(n),s=t[0],c=[];for(let E=0;E<a;++E){let w=q(n[E]);Ie(e,s,[w,E,this])&&Ul(c,w)}let d=hi(n,r),f=new d(c);return di(f),f}reduce(e,...t){K(this);let n=G(this),a=j(n);if(a===0&&t.length===0)throw re(Ma);let s,c;t.length===0?(s=q(n[0]),c=1):(s=t[0],c=0);for(let d=c;d<a;++d)s=e(s,q(n[d]),d,this);return s}reduceRight(e,...t){K(this);let n=G(this),a=j(n);if(a===0&&t.length===0)throw re(Ma);let s,c;t.length===0?(s=q(n[a-1]),c=a-2):(s=t[0],c=a-1);for(let d=c;d>=0;--d)s=e(s,q(n[d]),d,this);return s}forEach(e,...t){K(this);let n=G(this),a=j(n),s=t[0];for(let c=0;c<a;++c)Ie(e,s,[q(n[c]),c,this])}find(e,...t){K(this);let n=G(this),a=j(n),s=t[0];for(let c=0;c<a;++c){let d=q(n[c]);if(Ie(e,s,[d,c,this]))return d}}findIndex(e,...t){K(this);let n=G(this),a=j(n),s=t[0];for(let c=0;c<a;++c){let d=q(n[c]);if(Ie(e,s,[d,c,this]))return c}return-1}findLast(e,...t){K(this);let n=G(this),a=j(n),s=t[0];for(let c=a-1;c>=0;--c){let d=q(n[c]);if(Ie(e,s,[d,c,this]))return d}}findLastIndex(e,...t){K(this);let n=G(this),a=j(n),s=t[0];for(let c=a-1;c>=0;--c){let d=q(n[c]);if(Ie(e,s,[d,c,this]))return c}return-1}every(e,...t){K(this);let n=G(this),a=j(n),s=t[0];for(let c=0;c<a;++c)if(!Ie(e,s,[q(n[c]),c,this]))return!1;return!0}some(e,...t){K(this);let n=G(this),a=j(n),s=t[0];for(let c=0;c<a;++c)if(Ie(e,s,[q(n[c]),c,this]))return!0;return!1}set(e,...t){K(this);let n=G(this),a=ut(t[0]);if(a<0)throw on(an);if(e==null)throw re(un);if(pn(e))throw re(hn);if(kt(e))return Zl(G(this),G(e),a);if(gi(e)){let f=pe(e);if(Cr(f))throw re(yr)}let s=j(n),c=Yt(e),d=cn(c.length);if(a===1/0||d+a>s)throw on(an);for(let f=0;f<d;++f)n[f+a]=nt(c[f])}reverse(){K(this);let e=G(this);return Oa(e),this}toReversed(){K(this);let e=G(this),t=new Ue(pe(e),Pt(e),j(e)),n=new r(pe(xr(t))),a=G(n);return Oa(a),n}fill(e,...t){K(this);let n=G(this);return Kl(n,nt(e),...wr(t)),this}copyWithin(e,t,...n){K(this);let a=G(this);return jl(a,e,t,...wr(n)),this}sort(e){K(this);let t=G(this),n=e!==void 0?e:za;return Ua(t,(a,s)=>n(q(a),q(s))),this}toSorted(e){K(this);let t=G(this);if(e!==void 0&&typeof e!="function")throw new re(Dl);let n=e!==void 0?e:za,a=new Ue(pe(t),Pt(t),j(t)),s=new r(pe(xr(a))),c=G(s);return Ua(c,(d,f)=>n(q(d),q(f))),s}slice(e,t){K(this);let n=G(this),a=hi(n,r);if(a===r){let ie=new Ue(pe(n),Pt(n),j(n));return new r(pe(xr(ie,e,t)))}let s=j(n),c=ut(e),d=t===void 0?s:ut(t),f;c===-1/0?f=0:c<0?f=s+c>0?s+c:0:f=s<c?s:c;let E;d===-1/0?E=0:d<0?E=s+d>0?s+d:0:E=s<d?s:d;let w=E-f>0?E-f:0,y=new a(w);if(di(y,w),w===0)return y;let L=pe(n);if(Cr(L))throw re(yr);let Q=0;for(;f<E;)y[Q]=q(n[f]),++f,++Q;return y}subarray(e,t){K(this);let n=G(this),a=hi(n,r),s=new Ue(pe(n),Pt(n),j(n)),c=ql(s,e,t),d=new a(pe(c),Pt(c),j(c));return di(d),d}indexOf(e,...t){K(this);let n=G(this),a=j(n),s=ut(t[0]);if(s===1/0)return-1;s<0&&(s+=a,s<0&&(s=0));for(let c=s;c<a;++c)if(ht(n,c)&&q(n[c])===e)return c;return-1}lastIndexOf(e,...t){K(this);let n=G(this),a=j(n),s=t.length>=1?ut(t[0]):a-1;if(s===-1/0)return-1;s>=0?s=s<a-1?s:a-1:s+=a;for(let c=s;c>=0;--c)if(ht(n,c)&&q(n[c])===e)return c;return-1}includes(e,...t){K(this);let n=G(this),a=j(n),s=ut(t[0]);if(s===1/0)return!1;s<0&&(s+=a,s<0&&(s=0));let c=Vt(e);for(let d=s;d<a;++d){let f=q(n[d]);if(c&&Vt(f)||f===e)return!0}return!1}join(e){K(this);let t=G(this),n=ka(t);return Ol(n,e)}toLocaleString(...e){K(this);let t=G(this),n=ka(t);return Ll(n,...wr(e))}get[An](){if(kt(this))return"Float16Array"}};Mr(Ge,"BYTES_PER_ELEMENT",{value:Cn});Mr(Ge,vi,{});Ka(Ge,Sn);var Ti=Ge.prototype;Mr(Ti,"BYTES_PER_ELEMENT",{value:Cn});Mr(Ti,at,{value:Ti.values,writable:!0,configurable:!0});Ka(Ti,ge);function vu(r,e,...t){return q(iu(r,e,...wr(t)))}var vn=class extends Ir{constructor(e,t){super(t),this.parser=e}load(e,t,n,a){let s=new ln(this.manager);s.setRequestHeader(this.requestHeader),s.setPath(this.path),s.setWithCredentials(this.withCredentials),s.load(e,c=>{try{t(this.parser(c))}catch(d){a!=null?a(d):console.error(d),this.manager.itemError(e)}},n,a)}};function Au(r){let e=r instanceof Int8Array?ml:r instanceof Uint8Array?Da:r instanceof Uint8ClampedArray?Da:r instanceof Int16Array?pl:r instanceof Uint16Array?gl:r instanceof Int32Array?vl:r instanceof Uint32Array?Al:r instanceof Ge?Tl:r instanceof Float32Array?Ra:r instanceof Float64Array?Ra:null;return Et(e!=null),e}var yt=class extends Ir{constructor(e,t,n={},a){super(a),this.textureClass=e,this.parser=t,this.options={format:fl,minFilter:Ca,magFilter:Ca,...n}}load(e,t,n,a){let s=new this.textureClass,c=new vn(this.parser,this.manager);return c.setRequestHeader(this.requestHeader),c.setPath(this.path),c.setWithCredentials(this.withCredentials),c.load(e,d=>{s.image.data=d instanceof Ge?new Uint16Array(d.buffer):d;let{width:f,height:E,depth:w,...y}=this.options;f!=null&&(s.image.width=f),E!=null&&(s.image.height=E),"depth"in s.image&&w!=null&&(s.image.depth=w),s.type=Au(d),Object.assign(s,y),s.needsUpdate=!0,t?.(s)},n,a),s}},Dr=$e.clamp,E2=$e.euclideanModulo,w2=$e.inverseLerp,Dn=$e.lerp,ps=$e.degToRad,y2=$e.radToDeg,C2=$e.isPowerOfTwo,D2=$e.ceilPowerOfTwo,R2=$e.floorPowerOfTwo,I2=$e.normalize;function gs(r,e,t,n=0,a=1){return $e.mapLinear(r,e,t,n,a)}function vs(r){return Math.min(Math.max(r,0),1)}function V(r){return(e,t)=>{e instanceof Si?Object.defineProperty(e,t,{enumerable:!0,get(){return this.defines?.[r]!=null},set(n){n!==this[t]&&(n?(this.defines??={},this.defines[r]="1"):delete this.defines?.[r],this.needsUpdate=!0)}}):Object.defineProperty(e,t,{enumerable:!0,get(){return this.defines.has(r)},set(n){n!==this[t]&&(n?this.defines.set(r,"1"):this.defines.delete(r),this.setChanged())}})}}function Wa(r){return typeof r=="number"?Math.floor(r):typeof r=="string"?parseInt(r,10):typeof r=="boolean"?+r:0}function dt(r,{min:e=Number.MIN_SAFE_INTEGER,max:t=Number.MAX_SAFE_INTEGER}={}){return(n,a)=>{n instanceof Si?Object.defineProperty(n,a,{enumerable:!0,get(){let s=this.defines?.[r];return s!=null?Wa(s):0},set(s){let c=this[a];s!==c&&(this.defines??={},this.defines[r]=Dr(s,e,t).toFixed(0),this.needsUpdate=!0)}}):Object.defineProperty(n,a,{enumerable:!0,get(){let s=this.defines.get(r);return s!=null?Wa(s):0},set(s){let c=this[a];s!==c&&(this.defines.set(r,Dr(s,e,t).toFixed(0)),this.setChanged())}})}}function Va(r){return typeof r=="number"?r:typeof r=="string"?parseFloat(r):typeof r=="boolean"?+r:0}function Di(r,{min:e=-1/0,max:t=1/0,precision:n=7}={}){return(a,s)=>{a instanceof Si?Object.defineProperty(a,s,{enumerable:!0,get(){let c=this.defines?.[r];return c!=null?Va(c):0},set(c){let d=this[s];c!==d&&(this.defines??={},this.defines[r]=Dr(c,e,t).toFixed(n),this.needsUpdate=!0)}}):Object.defineProperty(a,s,{enumerable:!0,get(){let c=this.defines.get(r);return c!=null?Va(c):0},set(c){let d=this[s];c!==d&&(this.defines.set(r,Dr(c,e,t).toFixed(n)),this.setChanged())}})}}function Rn(r,{validate:e}={}){return(t,n)=>{t instanceof Si?Object.defineProperty(t,n,{enumerable:!0,get(){return this.defines?.[r]},set(a){if(a!==this[n]){if(e?.(a)===!1){console.error(`Expression validation failed: ${a}`);return}this.defines??={},this.defines[r]=a,this.needsUpdate=!0}}}):Object.defineProperty(t,n,{enumerable:!0,get(){return this.defines.get(r)},set(a){if(a!==this[n]){if(e?.(a)===!1){console.error(`Expression validation failed: ${a}`);return}this.defines.set(r,a),this.setChanged()}}})}}function In(r,...e){let t={};for(let n=0;n<e.length;n+=2){let a=e[n],s=e[n+1];for(let c of s)t[c]={enumerable:!0,get:()=>a[c],set:d=>{a[c]=d}}}return Object.defineProperties(r,t),r}function _n(r,e,t){let n={};for(let a of t)n[a]={enumerable:!0,get:()=>e.uniforms[a].value,set:s=>{e.uniforms[a].value=s}};return Object.defineProperties(r,n),r}var Xt=class extends Ir{constructor(e={},t){super(t),this.options=e}load(e,t,n,a){let{width:s,height:c,depth:d}=this.options,f=new Sl(null,s,c,d),E=new Sr(this.manager);return E.setRequestHeader(this.requestHeader),E.setPath(this.path),E.setWithCredentials(this.withCredentials),E.load(e,w=>{let{image:y}=w;f.image={data:y.data,width:s??y.width,height:c??y.height,depth:d??Math.sqrt(y.height)},f.type=w.type,f.format=w.format,f.colorSpace=w.colorSpace,f.needsUpdate=!0;try{t?.(f)}catch(L){a!=null?a(L):console.error(L),this.manager.itemError(e)}},n,a),f}},Rr=class extends Ir{constructor(e={},t){super(t),this.options=e}load(e,t,n,a){let{width:s,height:c}=this.options,d=new xl(null,s,c),f=new Sr(this.manager);return f.setRequestHeader(this.requestHeader),f.setPath(this.path),f.setWithCredentials(this.withCredentials),f.load(e,E=>{let{image:w}=E;d.image={data:w.data,width:s??w.width,height:c??w.height},d.type=E.type,d.format=E.format,d.colorSpace=E.colorSpace,d.needsUpdate=!0;try{t?.(d)}catch(y){a!=null?a(y):console.error(y),this.manager.itemError(e)}},n,a),d}};var Ya=class As{constructor(e=0,t=0,n=0,a=0){this.west=e,this.south=t,this.east=n,this.north=a}get width(){let e=this.east;return e<this.west&&(e+=Math.PI*2),e-this.west}get height(){return this.north-this.south}set(e,t,n,a){return this.west=e,this.south=t,this.east=n,this.north=a,this}clone(){return new As(this.west,this.south,this.east,this.north)}copy(e){return this.west=e.west,this.south=e.south,this.east=e.east,this.north=e.north,this}equals(e){return e.west===this.west&&e.south===this.south&&e.east===this.east&&e.north===this.north}at(e,t,n=new it){return n.set(this.west+(this.east-this.west)*e,this.north+(this.south-this.north)*t)}fromArray(e,t=0){return this.west=e[t],this.south=e[t+1],this.east=e[t+2],this.north=e[t+3],this}toArray(e=[],t=0){return e[t]=this.west,e[t+1]=this.south,e[t+2]=this.east,e[t+3]=this.north,e}*[Symbol.iterator](){yield this.west,yield this.south,yield this.east,yield this.north}};Ya.MAX=new Ya(it.MIN_LONGITUDE,it.MIN_LATITUDE,it.MAX_LONGITUDE,it.MAX_LATITUDE);var Tu=/^[ \t]*#include +"([\w\d./]+)"/gm;function ze(r,e){return r.replace(Tu,(t,n)=>{let a=n.split("/").reduce((s,c)=>typeof s!="string"&&s!=null?s[c]:void 0,e);if(typeof a!="string")throw new Error(`Could not find include for ${n}.`);return ze(a,e)})}var fi;function Su(){if(fi!=null)return fi;let r=new Uint32Array([268435456]);return fi=new Uint8Array(r.buffer,r.byteOffset,r.byteLength)[0]===0,fi}function xu(r,e,t,n=!0){if(n===Su())return new e(r);let a=Object.assign(new DataView(r),{getFloat16(c,d){return vu(this,c,d)}}),s=new e(a.byteLength/e.BYTES_PER_ELEMENT);for(let c=0,d=0;c<s.length;++c,d+=e.BYTES_PER_ELEMENT)s[c]=a[t](d,n);return s}var Kt=(r,e)=>xu(r,Ge,"getFloat16",e);var Eu=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*(?:i\s*\+\+|\+\+\s*i)\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function wu(r,e,t,n){let a="";for(let s=parseInt(e,10);s<parseInt(t,10);++s)a+=n.replace(/\[\s*i\s*\]/g,`[${s}]`).replace(/UNROLLED_LOOP_INDEX/g,`${s}`);return a}function bt(r){return r.replace(Eu,wu)}var yu=`// Reference: https://github.com/mrdoob/three.js/blob/r171/examples/jsm/csm/CSMShader.js

#ifndef SHADOW_CASCADE_COUNT
#error "SHADOW_CASCADE_COUNT macro must be defined."
#endif // SHADOW_CASCADE_COUNT

int getCascadeIndex(
  const mat4 viewMatrix,
  const vec3 worldPosition,
  const vec2 intervals[SHADOW_CASCADE_COUNT],
  const float near,
  const float far
) {
  vec4 viewPosition = viewMatrix * vec4(worldPosition, 1.0);
  float depth = viewZToOrthographicDepth(viewPosition.z, near, far);
  vec2 interval;
  #pragma unroll_loop_start
  for (int i = 0; i < 4; ++i) {
    #if UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
    interval = intervals[i];
    if (depth >= interval.x && depth < interval.y) {
      return UNROLLED_LOOP_INDEX;
    }
    #endif // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
  }
  #pragma unroll_loop_end
  return SHADOW_CASCADE_COUNT - 1;
}

int getFadedCascadeIndex(
  const mat4 viewMatrix,
  const vec3 worldPosition,
  const vec2 intervals[SHADOW_CASCADE_COUNT],
  const float near,
  const float far,
  const float jitter
) {
  vec4 viewPosition = viewMatrix * vec4(worldPosition, 1.0);
  float depth = viewZToOrthographicDepth(viewPosition.z, near, far);

  vec2 interval;
  float intervalCenter;
  float closestEdge;
  float margin;
  int nextIndex = -1;
  int prevIndex = -1;
  float alpha;

  #pragma unroll_loop_start
  for (int i = 0; i < 4; ++i) {
    #if UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
    interval = intervals[i];
    intervalCenter = (interval.x + interval.y) * 0.5;
    closestEdge = depth < intervalCenter ? interval.x : interval.y;
    margin = closestEdge * closestEdge * 0.5;
    interval += margin * vec2(-0.5, 0.5);

    #if UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT - 1
    if (depth >= interval.x && depth < interval.y) {
      prevIndex = nextIndex;
      nextIndex = UNROLLED_LOOP_INDEX;
      alpha = saturate(min(depth - interval.x, interval.y - depth) / margin);
    }
    #else // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT - 1
    // Don't fade out the last cascade.
    if (depth >= interval.x) {
      prevIndex = nextIndex;
      nextIndex = UNROLLED_LOOP_INDEX;
      alpha = saturate((depth - interval.x) / margin);
    }
    #endif // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT - 1
    #endif // UNROLLED_LOOP_INDEX < SHADOW_CASCADE_COUNT
  }
  #pragma unroll_loop_end

  return jitter <= alpha
    ? nextIndex
    : prevIndex;
}
`,Cu=`// cSpell:words logdepthbuf

#ifdef DEPTH_PACKING
float readDepthValue(const sampler2D depthBuffer, const vec2 uv) {
  #if DEPTH_PACKING == 3201
  return unpackRGBAToDepth(texture(depthBuffer, uv));
  #else // DEPTH_PACKING == 3201
  return texture(depthBuffer, uv).r;
  #endif // DEPTH_PACKING == 3201
}
#endif // DEPTH_PACKING

float reverseLogDepth(const float depth, const float near, const float far) {
  #if defined(USE_LOGDEPTHBUF) || defined(USE_LOGARITHMIC_DEPTH_BUFFER)
  float d = pow(2.0, depth * log2(far + 1.0)) - 1.0;
  float a = far / (far - near);
  float b = far * near / (near - far);
  return a + b / d;
  #else // defined(USE_LOGARITHMIC_DEPTH_BUFFER) || defined(USE_LOGARITHMIC_DEPTH_BUFFER)
  return depth;
  #endif // defined(USE_LOGARITHMIC_DEPTH_BUFFER) || defined(USE_LOGARITHMIC_DEPTH_BUFFER)
}

float linearizeDepth(const float depth, const float near, const float far) {
  float ndc = depth * 2.0 - 1.0;
  return 2.0 * near * far / (far + near - ndc * (far - near));
}
`,Du=`float checker(const vec2 uv, const vec2 repeats) {
  vec2 c = floor(repeats * uv);
  float result = mod(c.x + c.y, 2.0);
  return sign(result);
}

float checker(const vec2 uv, const float repeats) {
  return checker(uv, vec2(repeats));
}
`,Ru=`// Reference: https://advances.realtimerendering.com/s2014/index.html#_NEXT_GENERATION_POST

float interleavedGradientNoise(const vec2 coord) {
  const vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(coord, magic.xy)));
}
`,Iu=`#if !defined(saturate)
#define saturate(a) clamp(a, 0.0, 1.0)
#endif // !defined(saturate)

float remap(const float x, const float min1, const float max1, const float min2, const float max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

vec2 remap(const vec2 x, const vec2 min1, const vec2 max1, const vec2 min2, const vec2 max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

vec3 remap(const vec3 x, const vec3 min1, const vec3 max1, const vec3 min2, const vec3 max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

vec4 remap(const vec4 x, const vec4 min1, const vec4 max1, const vec4 min2, const vec4 max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}

float remapClamped(
  const float x,
  const float min1,
  const float max1,
  const float min2,
  const float max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

vec2 remapClamped(
  const vec2 x,
  const vec2 min1,
  const vec2 max1,
  const vec2 min2,
  const vec2 max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

vec3 remapClamped(
  const vec3 x,
  const vec3 min1,
  const vec3 max1,
  const vec3 min2,
  const vec3 max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

vec4 remapClamped(
  const vec4 x,
  const vec4 min1,
  const vec4 max1,
  const vec4 min2,
  const vec4 max2
) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}

// Implicitly remap to 0 and 1
float remap(const float x, const float min1, const float max1) {
  return (x - min1) / (max1 - min1);
}

vec2 remap(const vec2 x, const vec2 min1, const vec2 max1) {
  return (x - min1) / (max1 - min1);
}

vec3 remap(const vec3 x, const vec3 min1, const vec3 max1) {
  return (x - min1) / (max1 - min1);
}

vec4 remap(const vec4 x, const vec4 min1, const vec4 max1) {
  return (x - min1) / (max1 - min1);
}

float remapClamped(const float x, const float min1, const float max1) {
  return saturate((x - min1) / (max1 - min1));
}

vec2 remapClamped(const vec2 x, const vec2 min1, const vec2 max1) {
  return saturate((x - min1) / (max1 - min1));
}

vec3 remapClamped(const vec3 x, const vec3 min1, const vec3 max1) {
  return saturate((x - min1) / (max1 - min1));
}

vec4 remapClamped(const vec4 x, const vec4 min1, const vec4 max1) {
  return saturate((x - min1) / (max1 - min1));
}
`,_u=`// Reference: https://jcgt.org/published/0003/02/01/paper.pdf

vec2 signNotZero(vec2 v) {
  return vec2(v.x >= 0.0 ? 1.0 : -1.0, v.y >= 0.0 ? 1.0 : -1.0);
}

vec2 packNormalToVec2(vec3 v) {
  vec2 p = v.xy * (1.0 / (abs(v.x) + abs(v.y) + abs(v.z)));
  return v.z <= 0.0
    ? (1.0 - abs(p.yx)) * signNotZero(p)
    : p;
}

vec3 unpackVec2ToNormal(vec2 e) {
  vec3 v = vec3(e.xy, 1.0 - abs(e.x) - abs(e.y));
  if (v.z < 0.0) {
    v.xy = (1.0 - abs(v.yx)) * signNotZero(v.xy);
  }
  return normalize(v);
}
`,Mu=`float raySphereFirstIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const float radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  float c = dot(a, a) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  return discriminant < 0.0
    ? -1.0
    : (-b - sqrt(discriminant)) * 0.5;
}

float raySphereFirstIntersection(const vec3 origin, const vec3 direction, const float radius) {
  return raySphereFirstIntersection(origin, direction, vec3(0.0), radius);
}

vec4 raySphereFirstIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const vec4 radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  vec4 c = dot(a, a) - radius * radius;
  vec4 discriminant = b * b - 4.0 * c;
  vec4 mask = step(discriminant, vec4(0.0));
  return mix((-b - sqrt(max(vec4(0.0), discriminant))) * 0.5, vec4(-1.0), mask);
}

vec4 raySphereFirstIntersection(const vec3 origin, const vec3 direction, const vec4 radius) {
  return raySphereFirstIntersection(origin, direction, vec3(0.0), radius);
}

float raySphereSecondIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const float radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  float c = dot(a, a) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  return discriminant < 0.0
    ? -1.0
    : (-b + sqrt(discriminant)) * 0.5;
}

float raySphereSecondIntersection(const vec3 origin, const vec3 direction, const float radius) {
  return raySphereSecondIntersection(origin, direction, vec3(0.0), radius);
}

vec4 raySphereSecondIntersection(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const vec4 radius
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  vec4 c = dot(a, a) - radius * radius;
  vec4 discriminant = b * b - 4.0 * c;
  vec4 mask = step(discriminant, vec4(0.0));
  return mix((-b + sqrt(max(vec4(0.0), discriminant))) * 0.5, vec4(-1.0), mask);
}

vec4 raySphereSecondIntersection(const vec3 origin, const vec3 direction, const vec4 radius) {
  return raySphereSecondIntersection(origin, direction, vec3(0.0), radius);
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const float radius,
  out float intersection1,
  out float intersection2
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  float c = dot(a, a) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  if (discriminant < 0.0) {
    intersection1 = -1.0;
    intersection2 = -1.0;
    return;
  } else {
    float Q = sqrt(discriminant);
    intersection1 = (-b - Q) * 0.5;
    intersection2 = (-b + Q) * 0.5;
  }
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const float radius,
  out float intersection1,
  out float intersection2
) {
  raySphereIntersections(origin, direction, vec3(0.0), radius, intersection1, intersection2);
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const vec3 center,
  const vec4 radius,
  out vec4 intersection1,
  out vec4 intersection2
) {
  vec3 a = origin - center;
  float b = 2.0 * dot(direction, a);
  vec4 c = dot(a, a) - radius * radius;
  vec4 discriminant = b * b - 4.0 * c;
  vec4 mask = step(discriminant, vec4(0.0));
  vec4 Q = sqrt(max(vec4(0.0), discriminant));
  intersection1 = mix((-b - Q) * 0.5, vec4(-1.0), mask);
  intersection2 = mix((-b + Q) * 0.5, vec4(-1.0), mask);
}

void raySphereIntersections(
  const vec3 origin,
  const vec3 direction,
  const vec4 radius,
  out vec4 intersection1,
  out vec4 intersection2
) {
  raySphereIntersections(origin, direction, vec3(0.0), radius, intersection1, intersection2);
}
`,Pu=`vec3 screenToView(
  const vec2 uv,
  const float depth,
  const float viewZ,
  const mat4 projectionMatrix,
  const mat4 inverseProjectionMatrix
) {
  vec4 clip = vec4(vec3(uv, depth) * 2.0 - 1.0, 1.0);
  float clipW = projectionMatrix[2][3] * viewZ + projectionMatrix[3][3];
  clip *= clipW;
  return (inverseProjectionMatrix * clip).xyz;
}
`,Nu=`// A fifth-order polynomial approximation of Turbo color map.
// See: https://observablehq.com/@mbostock/turbo
// prettier-ignore
vec3 turbo(const float x) {
  float r = 0.1357 + x * (4.5974 - x * (42.3277 - x * (130.5887 - x * (150.5666 - x * 58.1375))));
  float g = 0.0914 + x * (2.1856 + x * (4.8052 - x * (14.0195 - x * (4.2109 + x * 2.7747))));
  float b = 0.1067 + x * (12.5925 - x * (60.1097 - x * (109.0745 - x * (88.5066 - x * 26.8183))));
  return vec3(r, g, b);
}
`,bu=`// Reference: https://www.gamedev.net/tutorials/programming/graphics/contact-hardening-soft-shadows-made-fast-r4906/

vec2 vogelDisk(const int index, const int sampleCount, const float phi) {
  const float goldenAngle = 2.39996322972865332;
  float r = sqrt(float(index) + 0.5) / sqrt(float(sampleCount));
  float theta = float(index) * goldenAngle + phi;
  return r * vec2(cos(theta), sin(theta));
}
`,Ri=yu,Ii=Cu,Ts=Du,_i=Ru,jt=Iu,Ss=_u,qt=Mu,xs=Pu,Mn=Nu,Mi=bu;import{Matrix3 as N2,Vector3 as Ou}from"three";var Es="eac103980f20c0956f2d3215833e73514be08462",Uu=`https://media.githubusercontent.com/media/takram-design-engineering/three-geospatial/${Es}/packages/atmosphere/assets`,Lu=`https://media.githubusercontent.com/media/takram-design-engineering/three-geospatial/${Es}/packages/atmosphere/assets/stars.bin`,Pr=64,Nr=16,br=32,Or=128,Ur=32,Lr=8,Pn=Lr*Ur,Nn=Or,bn=br,Br=256,Fr=64,Jt=1/1e3;var Bu=new Ou;function $t(r,e,t,n){let a=t.projectOnSurface(r,Bu);return a!=null?t.getOsculatingSphereCenter(a,e,n).negate():n.setScalar(0)}var Fu=typeof window<"u"&&window.requestIdleCallback!=null?window.requestIdleCallback:function(r,e={}){let t=e.timeout??1,n=performance.now();return setTimeout(()=>{r({get didTimeout(){return e.timeout!=null?!1:performance.now()-n-1>t},timeRemaining(){return Math.max(0,1+(performance.now()-n))}})},1)};var er=`// Based on: https://github.com/ebruneton/precomputed_atmospheric_scattering/blob/master/atmosphere/functions.glsl

/**
 * Copyright (c) 2017 Eric Bruneton
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 *
 * Precomputed Atmospheric Scattering
 * Copyright (c) 2008 INRIA
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

Number ClampCosine(const Number mu) {
  return clamp(mu, Number(-1.0), Number(1.0));
}

Length ClampDistance(const Length d) {
  return max(d, 0.0 * m);
}

Length ClampRadius(const AtmosphereParameters atmosphere, const Length r) {
  return clamp(r, atmosphere.bottom_radius, atmosphere.top_radius);
}

Length SafeSqrt(const Area a) {
  return sqrt(max(a, 0.0 * m2));
}

Length DistanceToTopAtmosphereBoundary(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  Area discriminant = r * r * (mu * mu - 1.0) +
      atmosphere.top_radius * atmosphere.top_radius;
  return ClampDistance(-r * mu + SafeSqrt(discriminant));
}

Length DistanceToBottomAtmosphereBoundary(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  Area discriminant = r * r * (mu * mu - 1.0) +
      atmosphere.bottom_radius * atmosphere.bottom_radius;
  return ClampDistance(-r * mu - SafeSqrt(discriminant));
}

bool RayIntersectsGround(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  return mu < 0.0 && r * r * (mu * mu - 1.0) +
      atmosphere.bottom_radius * atmosphere.bottom_radius >= 0.0 * m2;
}

Number GetTextureCoordFromUnitRange(const Number x, const int texture_size) {
  return 0.5 / Number(texture_size) + x * (1.0 - 1.0 / Number(texture_size));
}

vec2 GetTransmittanceTextureUvFromRMu(const AtmosphereParameters atmosphere,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  // Distance to top atmosphere boundary for a horizontal ray at ground level.
  Length H = sqrt(atmosphere.top_radius * atmosphere.top_radius -
      atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the horizon.
  Length rho =
      SafeSqrt(r * r - atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the top atmosphere boundary for the ray (r,mu), and its minimum
  // and maximum values over all mu - obtained for (r,1) and (r,mu_horizon).
  Length d = DistanceToTopAtmosphereBoundary(atmosphere, r, mu);
  Length d_min = atmosphere.top_radius - r;
  Length d_max = rho + H;
  Number x_mu = (d - d_min) / (d_max - d_min);
  Number x_r = rho / H;
  return vec2(GetTextureCoordFromUnitRange(x_mu, TRANSMITTANCE_TEXTURE_WIDTH),
              GetTextureCoordFromUnitRange(x_r, TRANSMITTANCE_TEXTURE_HEIGHT));
}

DimensionlessSpectrum GetTransmittanceToTopAtmosphereBoundary(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  vec2 uv = GetTransmittanceTextureUvFromRMu(atmosphere, r, mu);
  // @shotamatsuda: Added for the precomputation stage in half-float precision.
  #ifdef TRANSMITTANCE_PRECISION_LOG
  // Manually interpolate the transmittance instead of the optical depth.
  const vec2 size = vec2(TRANSMITTANCE_TEXTURE_WIDTH, TRANSMITTANCE_TEXTURE_HEIGHT);
  const vec3 texel_size = vec3(1.0 / size, 0.0);
  vec2 coord = (uv * size) - 0.5;
  vec2 i = (floor(coord) + 0.5) * texel_size.xy;
  vec2 f = fract(coord);
  vec4 t1 = exp(-texture(transmittance_texture, i));
  vec4 t2 = exp(-texture(transmittance_texture, i + texel_size.xz));
  vec4 t3 = exp(-texture(transmittance_texture, i + texel_size.zy));
  vec4 t4 = exp(-texture(transmittance_texture, i + texel_size.xy));
  return DimensionlessSpectrum(mix(mix(t1, t2, f.x), mix(t3, t4, f.x), f.y));
  #else // TRANSMITTANCE_PRECISION_LOG
  return DimensionlessSpectrum(texture(transmittance_texture, uv));
  #endif // TRANSMITTANCE_PRECISION_LOG
}

DimensionlessSpectrum GetTransmittance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu, const Length d,
    const bool ray_r_mu_intersects_ground) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  assert(d >= 0.0 * m);

  Length r_d = ClampRadius(atmosphere, sqrt(d * d + 2.0 * r * mu * d + r * r));
  Number mu_d = ClampCosine((r * mu + d) / r_d);

  if (ray_r_mu_intersects_ground) {
    return min(
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r_d, -mu_d) /
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r, -mu),
        DimensionlessSpectrum(1.0));
  } else {
    return min(
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r, mu) /
        GetTransmittanceToTopAtmosphereBoundary(
            atmosphere, transmittance_texture, r_d, mu_d),
        DimensionlessSpectrum(1.0));
  }
}

DimensionlessSpectrum GetTransmittanceToSun(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const Length r, const Number mu_s) {
  Number sin_theta_h = atmosphere.bottom_radius / r;
  Number cos_theta_h = -sqrt(max(1.0 - sin_theta_h * sin_theta_h, 0.0));
  return GetTransmittanceToTopAtmosphereBoundary(
          atmosphere, transmittance_texture, r, mu_s) *
      smoothstep(-sin_theta_h * atmosphere.sun_angular_radius / rad,
                 sin_theta_h * atmosphere.sun_angular_radius / rad,
                 mu_s - cos_theta_h);
}

InverseSolidAngle RayleighPhaseFunction(const Number nu) {
  InverseSolidAngle k = 3.0 / (16.0 * PI * sr);
  return k * (1.0 + nu * nu);
}

InverseSolidAngle MiePhaseFunction(const Number g, const Number nu) {
  InverseSolidAngle k = 3.0 / (8.0 * PI * sr) * (1.0 - g * g) / (2.0 + g * g);
  return k * (1.0 + nu * nu) / pow(1.0 + g * g - 2.0 * g * nu, 1.5);
}

vec4 GetScatteringTextureUvwzFromRMuMuSNu(const AtmosphereParameters atmosphere,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu >= -1.0 && mu <= 1.0);
  assert(mu_s >= -1.0 && mu_s <= 1.0);
  assert(nu >= -1.0 && nu <= 1.0);

  // Distance to top atmosphere boundary for a horizontal ray at ground level.
  Length H = sqrt(atmosphere.top_radius * atmosphere.top_radius -
      atmosphere.bottom_radius * atmosphere.bottom_radius);
  // Distance to the horizon.
  Length rho =
      SafeSqrt(r * r - atmosphere.bottom_radius * atmosphere.bottom_radius);
  Number u_r = GetTextureCoordFromUnitRange(rho / H, SCATTERING_TEXTURE_R_SIZE);

  // Discriminant of the quadratic equation for the intersections of the ray
  // (r,mu) with the ground (see RayIntersectsGround).
  Length r_mu = r * mu;
  Area discriminant =
      r_mu * r_mu - r * r + atmosphere.bottom_radius * atmosphere.bottom_radius;
  Number u_mu;
  if (ray_r_mu_intersects_ground) {
    // Distance to the ground for the ray (r,mu), and its minimum and maximum
    // values over all mu - obtained for (r,-1) and (r,mu_horizon).
    Length d = -r_mu - SafeSqrt(discriminant);
    Length d_min = r - atmosphere.bottom_radius;
    Length d_max = rho;
    u_mu = 0.5 - 0.5 * GetTextureCoordFromUnitRange(d_max == d_min ? 0.0 :
        (d - d_min) / (d_max - d_min), SCATTERING_TEXTURE_MU_SIZE / 2);
  } else {
    // Distance to the top atmosphere boundary for the ray (r,mu), and its
    // minimum and maximum values over all mu - obtained for (r,1) and
    // (r,mu_horizon).
    Length d = -r_mu + SafeSqrt(discriminant + H * H);
    Length d_min = atmosphere.top_radius - r;
    Length d_max = rho + H;
    u_mu = 0.5 + 0.5 * GetTextureCoordFromUnitRange(
        (d - d_min) / (d_max - d_min), SCATTERING_TEXTURE_MU_SIZE / 2);
  }

  Length d = DistanceToTopAtmosphereBoundary(
      atmosphere, atmosphere.bottom_radius, mu_s);
  Length d_min = atmosphere.top_radius - atmosphere.bottom_radius;
  Length d_max = H;
  Number a = (d - d_min) / (d_max - d_min);
  Length D = DistanceToTopAtmosphereBoundary(
      atmosphere, atmosphere.bottom_radius, atmosphere.mu_s_min);
  Number A = (D - d_min) / (d_max - d_min);
  // An ad-hoc function equal to 0 for mu_s = mu_s_min (because then d = D and
  // thus a = A), equal to 1 for mu_s = 1 (because then d = d_min and thus
  // a = 0), and with a large slope around mu_s = 0, to get more texture
  // samples near the horizon.
  Number u_mu_s = GetTextureCoordFromUnitRange(
      max(1.0 - a / A, 0.0) / (1.0 + a), SCATTERING_TEXTURE_MU_S_SIZE);

  Number u_nu = (nu + 1.0) / 2.0;
  return vec4(u_nu, u_mu_s, u_mu, u_r);
}

vec2 GetIrradianceTextureUvFromRMuS(const AtmosphereParameters atmosphere,
    const Length r, const Number mu_s) {
  assert(r >= atmosphere.bottom_radius && r <= atmosphere.top_radius);
  assert(mu_s >= -1.0 && mu_s <= 1.0);
  Number x_r = (r - atmosphere.bottom_radius) /
      (atmosphere.top_radius - atmosphere.bottom_radius);
  Number x_mu_s = mu_s * 0.5 + 0.5;
  return vec2(GetTextureCoordFromUnitRange(x_mu_s, IRRADIANCE_TEXTURE_WIDTH),
              GetTextureCoordFromUnitRange(x_r, IRRADIANCE_TEXTURE_HEIGHT));
}

IrradianceSpectrum GetIrradiance(
    const AtmosphereParameters atmosphere,
    const IrradianceTexture irradiance_texture,
    const Length r, const Number mu_s) {
  vec2 uv = GetIrradianceTextureUvFromRMuS(atmosphere, r, mu_s);
  return IrradianceSpectrum(texture(irradiance_texture, uv));
}
`,tr=`// Based on: https://github.com/ebruneton/precomputed_atmospheric_scattering/blob/master/atmosphere/definitions.glsl

/**
 * Copyright (c) 2017 Eric Bruneton
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

#define assert(x)

#define Length float
#define Wavelength float
#define Angle float
#define SolidAngle float
#define Power float
#define LuminousPower float

#define Number float
#define InverseLength float
#define Area float
#define Volume float
#define NumberDensity float
#define Irradiance float
#define Radiance float
#define SpectralPower float
#define SpectralIrradiance float
#define SpectralRadiance float
#define SpectralRadianceDensity float
#define ScatteringCoefficient float
#define InverseSolidAngle float
#define LuminousIntensity float
#define Luminance float
#define Illuminance float

// A generic function from Wavelength to some other type.
#define AbstractSpectrum vec3
// A function from Wavelength to Number.
#define DimensionlessSpectrum vec3
// A function from Wavelength to SpectralPower.
#define PowerSpectrum vec3
// A function from Wavelength to SpectralIrradiance.
#define IrradianceSpectrum vec3
// A function from Wavelength to SpectralRadiance.
#define RadianceSpectrum vec3
// A function from Wavelength to SpectralRadianceDensity.
#define RadianceDensitySpectrum vec3
// A function from Wavelength to ScatteringCoefficient.
#define ScatteringSpectrum vec3

// A position in 3D (3 length values).
#define Position vec3
// A unit direction vector in 3D (3 unit-less values).
#define Direction vec3
// A vector of 3 luminance values.
#define Luminance3 vec3
// A vector of 3 illuminance values.
#define Illuminance3 vec3

#define TransmittanceTexture sampler2D
#define AbstractScatteringTexture sampler3D
#define ReducedScatteringTexture sampler3D
#define ScatteringTexture sampler3D
#define ScatteringDensityTexture sampler3D
#define IrradianceTexture sampler2D

const Length m = 1.0;
const Wavelength nm = 1.0;
const Angle rad = 1.0;
const SolidAngle sr = 1.0;
const Power watt = 1.0;
const LuminousPower lm = 1.0;

#if !defined(PI)
const float PI = 3.14159265358979323846;
#endif // !defined(PI)

const Length km = 1000.0 * m;
const Area m2 = m * m;
const Volume m3 = m * m * m;
const Angle pi = PI * rad;
const Angle deg = pi / 180.0;
const Irradiance watt_per_square_meter = watt / m2;
const Radiance watt_per_square_meter_per_sr = watt / (m2 * sr);
const SpectralIrradiance watt_per_square_meter_per_nm = watt / (m2 * nm);
const SpectralRadiance watt_per_square_meter_per_sr_per_nm = watt / (m2 * sr * nm);
const SpectralRadianceDensity watt_per_cubic_meter_per_sr_per_nm = watt / (m3 * sr * nm);
const LuminousIntensity cd = lm / sr;
const LuminousIntensity kcd = 1000.0 * cd;
const Luminance cd_per_square_meter = cd / m2;
const Luminance kcd_per_square_meter = kcd / m2;

struct DensityProfileLayer {
  Length width;
  Number exp_term;
  InverseLength exp_scale;
  InverseLength linear_term;
  Number constant_term;
};

struct DensityProfile {
  DensityProfileLayer layers[2];
};

// See AtmosphereParameter.ts for further details.
struct AtmosphereParameters {
  IrradianceSpectrum solar_irradiance;
  Angle sun_angular_radius;
  Length bottom_radius;
  Length top_radius;
  DensityProfile rayleigh_density;
  ScatteringSpectrum rayleigh_scattering;
  DensityProfile mie_density;
  ScatteringSpectrum mie_scattering;
  ScatteringSpectrum mie_extinction;
  Number mie_phase_function_g;
  DensityProfile absorption_density;
  ScatteringSpectrum absorption_extinction;
  DimensionlessSpectrum ground_albedo;
  Number mu_s_min;
};
`,rr=`// Based on: https://github.com/ebruneton/precomputed_atmospheric_scattering/blob/master/atmosphere/functions.glsl

/**
 * Copyright (c) 2017 Eric Bruneton
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 *
 * Precomputed Atmospheric Scattering
 * Copyright (c) 2008 INRIA
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holders nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

#ifdef COMBINED_SCATTERING_TEXTURES
vec3 GetExtrapolatedSingleMieScattering(
    const AtmosphereParameters atmosphere, const vec4 scattering) {
  // Algebraically this can never be negative, but rounding errors can produce
  // that effect for sufficiently short view rays.
  // @shotamatsuda: Avoid division by infinitesimal values.
  // See https://github.com/takram-design-engineering/three-geospatial/issues/47
  if (scattering.r < 1e-5) {
    return vec3(0.0);
  }
  return scattering.rgb * scattering.a / scattering.r *
	    (atmosphere.rayleigh_scattering.r / atmosphere.mie_scattering.r) *
	    (atmosphere.mie_scattering / atmosphere.rayleigh_scattering);
}
#endif // COMBINED_SCATTERING_TEXTURES

IrradianceSpectrum GetCombinedScattering(
    const AtmosphereParameters atmosphere,
    const ReducedScatteringTexture scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground,
    out IrradianceSpectrum single_mie_scattering) {
  vec4 uvwz = GetScatteringTextureUvwzFromRMuMuSNu(
      atmosphere, r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  Number tex_coord_x = uvwz.x * Number(SCATTERING_TEXTURE_NU_SIZE - 1);
  Number tex_x = floor(tex_coord_x);
  Number lerp = tex_coord_x - tex_x;
  vec3 uvw0 = vec3((tex_x + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  vec3 uvw1 = vec3((tex_x + 1.0 + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
#ifdef COMBINED_SCATTERING_TEXTURES
  vec4 combined_scattering =
      texture(scattering_texture, uvw0) * (1.0 - lerp) +
      texture(scattering_texture, uvw1) * lerp;
  IrradianceSpectrum scattering = IrradianceSpectrum(combined_scattering);
  single_mie_scattering =
      GetExtrapolatedSingleMieScattering(atmosphere, combined_scattering);
#else // COMBINED_SCATTERING_TEXTURES
  IrradianceSpectrum scattering = IrradianceSpectrum(
      texture(scattering_texture, uvw0) * (1.0 - lerp) +
      texture(scattering_texture, uvw1) * lerp);
  single_mie_scattering = IrradianceSpectrum(
      texture(single_mie_scattering_texture, uvw0) * (1.0 - lerp) +
      texture(single_mie_scattering_texture, uvw1) * lerp);
#endif // COMBINED_SCATTERING_TEXTURES
  return scattering;
}

// @shotamatsuda: Added for reading higher-order scattering texture.
#ifdef HAS_HIGHER_ORDER_SCATTERING_TEXTURE
IrradianceSpectrum GetScattering(
    const AtmosphereParameters atmosphere,
    const ReducedScatteringTexture scattering_texture,
    const Length r, const Number mu, const Number mu_s, const Number nu,
    const bool ray_r_mu_intersects_ground) {
  vec4 uvwz = GetScatteringTextureUvwzFromRMuMuSNu(
      atmosphere, r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  Number tex_coord_x = uvwz.x * Number(SCATTERING_TEXTURE_NU_SIZE - 1);
  Number tex_x = floor(tex_coord_x);
  Number lerp = tex_coord_x - tex_x;
  vec3 uvw0 = vec3((tex_x + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  vec3 uvw1 = vec3((tex_x + 1.0 + uvwz.y) / Number(SCATTERING_TEXTURE_NU_SIZE),
      uvwz.z, uvwz.w);
  IrradianceSpectrum scattering = IrradianceSpectrum(
      texture(scattering_texture, uvw0) * (1.0 - lerp) +
      texture(scattering_texture, uvw1) * lerp);
  return scattering;
}
#endif // HAS_HIGHER_ORDER_SCATTERING_TEXTURE

RadianceSpectrum GetSkyRadiance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const ReducedScatteringTexture scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    Position camera, const Direction view_ray, const Length shadow_length,
    const Direction sun_direction,
    out DimensionlessSpectrum transmittance) {
  // Compute the distance to the top atmosphere boundary along the view ray,
  // assuming the viewer is in space (or NaN if the view ray does not intersect
  // the atmosphere).
  Length r = length(camera);
  Length rmu = dot(camera, view_ray);
  // @shotamatsuda: Use SafeSqrt instead.
  // See: https://github.com/takram-design-engineering/three-geospatial/pull/26
  Length distance_to_top_atmosphere_boundary = -rmu -
      SafeSqrt(rmu * rmu - r * r +
          atmosphere.top_radius * atmosphere.top_radius);
  // If the viewer is in space and the view ray intersects the atmosphere, move
  // the viewer to the top atmosphere boundary (along the view ray):
  if (distance_to_top_atmosphere_boundary > 0.0 * m) {
    camera = camera + view_ray * distance_to_top_atmosphere_boundary;
    r = atmosphere.top_radius;
    rmu += distance_to_top_atmosphere_boundary;
  } else if (r > atmosphere.top_radius) {
    // If the view ray does not intersect the atmosphere, simply return 0.
    transmittance = DimensionlessSpectrum(1.0);
    return RadianceSpectrum(0.0 * watt_per_square_meter_per_sr_per_nm);
  }
  // Compute the r, mu, mu_s and nu parameters needed for the texture lookups.
  Number mu = rmu / r;
  Number mu_s = dot(camera, sun_direction) / r;
  Number nu = dot(view_ray, sun_direction);

  // @shotamatsuda: For rendering points below the bottom atmosphere.
  #ifdef GROUND
  bool ray_r_mu_intersects_ground = RayIntersectsGround(atmosphere, r, mu);
  #else // GROUND
  bool ray_r_mu_intersects_ground = false;
  #endif // GROUND

  transmittance = ray_r_mu_intersects_ground ? DimensionlessSpectrum(0.0) :
      GetTransmittanceToTopAtmosphereBoundary(
          atmosphere, transmittance_texture, r, mu);
  IrradianceSpectrum single_mie_scattering;
  IrradianceSpectrum scattering;
  if (shadow_length == 0.0 * m) {
    scattering = GetCombinedScattering(
        atmosphere, scattering_texture, single_mie_scattering_texture,
        r, mu, mu_s, nu, ray_r_mu_intersects_ground,
        single_mie_scattering);
  } else {
    // Case of light shafts (shadow_length is the total length noted l in our
    // paper): we omit the scattering between the camera and the point at
    // distance l, by implementing Eq. (18) of the paper (shadow_transmittance
    // is the T(x,x_s) term, scattering is the S|x_s=x+lv term).
    Length d = shadow_length;
    Length r_p =
        ClampRadius(atmosphere, sqrt(d * d + 2.0 * r * mu * d + r * r));
    Number mu_p = (r * mu + d) / r_p;
    Number mu_s_p = (r * mu_s + d * nu) / r_p;

    scattering = GetCombinedScattering(
        atmosphere, scattering_texture, single_mie_scattering_texture,
        r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground,
        single_mie_scattering);
    DimensionlessSpectrum shadow_transmittance =
        GetTransmittance(atmosphere, transmittance_texture,
            r, mu, shadow_length, ray_r_mu_intersects_ground);
    // @shotamatsuda: Occlude only single Rayleigh scattering by the shadow.
#ifdef HAS_HIGHER_ORDER_SCATTERING_TEXTURE
    IrradianceSpectrum higher_order_scattering = GetScattering(
        atmosphere, higher_order_scattering_texture,
        r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground);
    IrradianceSpectrum single_scattering = scattering - higher_order_scattering;
    scattering = single_scattering * shadow_transmittance + higher_order_scattering;
#else // HAS_HIGHER_ORDER_SCATTERING_TEXTURE
    scattering = scattering * shadow_transmittance;
#endif // HAS_HIGHER_ORDER_SCATTERING_TEXTURE
    single_mie_scattering = single_mie_scattering * shadow_transmittance;
  }
  return scattering * RayleighPhaseFunction(nu) + single_mie_scattering *
      MiePhaseFunction(atmosphere.mie_phase_function_g, nu);
}

// @shotamatsuda: Returns the point on the ray closest to the origin.
vec3 ClosestPointOnRay(const Position camera, const Position point) {
  Position ray = point - camera;
  Number t = clamp(-dot(camera, ray) / dot(ray, ray), 0.0, 1.0);
  return camera + t * ray;
}

vec2 RaySphereIntersections(
    const Position camera, const Direction direction, const Length radius) {
  float b = 2.0 * dot(direction, camera);
  float c = dot(camera, camera) - radius * radius;
  float discriminant = b * b - 4.0 * c;
  float Q = sqrt(discriminant);
  return vec2(-b - Q, -b + Q) * 0.5;
}

// @shotamatsuda: Clip the view ray at the bottom atmosphere boundary.
bool ClipAtBottomAtmosphere(
    const AtmosphereParameters atmosphere,
    const Direction view_ray, inout Position camera, inout Position point) {
  const Length eps = 0.0;
  Length bottom_radius = atmosphere.bottom_radius + eps;
  Length r_camera = length(camera);
  Length r_point = length(point);
  bool camera_below = r_camera < bottom_radius;
  bool point_below = r_point < bottom_radius;

  vec2 t = RaySphereIntersections(camera, view_ray, bottom_radius);
  Position intersection = camera + view_ray * (camera_below ? t.y : t.x);
  camera = camera_below ? intersection : camera;
  point = point_below ? intersection : point;

  return camera_below && point_below;
}

RadianceSpectrum GetSkyRadianceToPoint(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const ReducedScatteringTexture scattering_texture,
    const ReducedScatteringTexture single_mie_scattering_texture,
    Position camera, Position point, const Length shadow_length,
    const Direction sun_direction, out DimensionlessSpectrum transmittance) {
  // @shotamatsuda: Avoid artifacts when the ray does not intersect the top
  // atmosphere boundary.
  if (length(ClosestPointOnRay(camera, point)) > atmosphere.top_radius) {
    transmittance = vec3(1.0);
    return vec3(0.0);
  }

  Direction view_ray = normalize(point - camera);
  if (ClipAtBottomAtmosphere(atmosphere, view_ray, camera, point)) {
    transmittance = vec3(1.0);
    return vec3(0.0);
  }

  // Compute the distance to the top atmosphere boundary along the view ray,
  // assuming the viewer is in space (or NaN if the view ray does not intersect
  // the atmosphere).
  Length r = length(camera);
  Length rmu = dot(camera, view_ray);
  // @shotamatsuda: Use SafeSqrt instead.
  // See: https://github.com/takram-design-engineering/three-geospatial/pull/26
  Length distance_to_top_atmosphere_boundary = -rmu -
      SafeSqrt(rmu * rmu - r * r +
          atmosphere.top_radius * atmosphere.top_radius);
  // If the viewer is in space and the view ray intersects the atmosphere, move
  // the viewer to the top atmosphere boundary (along the view ray):
  if (distance_to_top_atmosphere_boundary > 0.0 * m) {
    camera = camera + view_ray * distance_to_top_atmosphere_boundary;
    r = atmosphere.top_radius;
    rmu += distance_to_top_atmosphere_boundary;
  }

  // Compute the r, mu, mu_s and nu parameters for the first texture lookup.
  Number mu = rmu / r;
  Number mu_s = dot(camera, sun_direction) / r;
  Number nu = dot(view_ray, sun_direction);
  Length d = length(point - camera);
  bool ray_r_mu_intersects_ground = RayIntersectsGround(atmosphere, r, mu);

  // @shotamatsuda: Hack to avoid rendering artifacts near the horizon, due to
  // finite atmosphere texture resolution and finite floating point precision.
  // See: https://github.com/ebruneton/precomputed_atmospheric_scattering/pull/32
  if (!ray_r_mu_intersects_ground) {
    Number mu_horizon = -SafeSqrt(1.0 -
        (atmosphere.bottom_radius * atmosphere.bottom_radius) / (r * r));
    const Number eps = 0.004;
    mu = max(mu, mu_horizon + eps);
  }

  transmittance = GetTransmittance(atmosphere, transmittance_texture,
      r, mu, d, ray_r_mu_intersects_ground);

  IrradianceSpectrum single_mie_scattering;
  IrradianceSpectrum scattering = GetCombinedScattering(
      atmosphere, scattering_texture, single_mie_scattering_texture,
      r, mu, mu_s, nu, ray_r_mu_intersects_ground,
      single_mie_scattering);

  // Compute the r, mu, mu_s and nu parameters for the second texture lookup.
  // If shadow_length is not 0 (case of light shafts), we want to ignore the
  // scattering along the last shadow_length meters of the view ray, which we
  // do by subtracting shadow_length from d (this way scattering_p is equal to
  // the S|x_s=x_0-lv term in Eq. (17) of our paper).
  d = max(d - shadow_length, 0.0 * m);
  Length r_p = ClampRadius(atmosphere, sqrt(d * d + 2.0 * r * mu * d + r * r));
  Number mu_p = (r * mu + d) / r_p;
  Number mu_s_p = (r * mu_s + d * nu) / r_p;

  IrradianceSpectrum single_mie_scattering_p;
  IrradianceSpectrum scattering_p = GetCombinedScattering(
      atmosphere, scattering_texture, single_mie_scattering_texture,
      r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground,
      single_mie_scattering_p);

  // Combine the lookup results to get the scattering between camera and point.
  DimensionlessSpectrum shadow_transmittance = transmittance;
  if (shadow_length > 0.0 * m) {
    // This is the T(x,x_s) term in Eq. (17) of our paper, for light shafts.
    shadow_transmittance = GetTransmittance(atmosphere, transmittance_texture,
        r, mu, d, ray_r_mu_intersects_ground);
  }
  // @shotamatsuda: Occlude only single Rayleigh scattering by the shadow.
#ifdef HAS_HIGHER_ORDER_SCATTERING_TEXTURE
  IrradianceSpectrum higher_order_scattering = GetScattering(
      atmosphere, higher_order_scattering_texture,
      r, mu, mu_s, nu, ray_r_mu_intersects_ground);
  IrradianceSpectrum single_scattering = scattering - higher_order_scattering;
  IrradianceSpectrum higher_order_scattering_p = GetScattering(
      atmosphere, higher_order_scattering_texture,
      r_p, mu_p, mu_s_p, nu, ray_r_mu_intersects_ground);
  IrradianceSpectrum single_scattering_p =
      scattering_p - higher_order_scattering_p;
  scattering =
      single_scattering - shadow_transmittance * single_scattering_p +
      higher_order_scattering - transmittance * higher_order_scattering_p;
#else // HAS_HIGHER_ORDER_SCATTERING_TEXTURE
  scattering = scattering - shadow_transmittance * scattering_p;
#endif // HAS_HIGHER_ORDER_SCATTERING_TEXTURE

  single_mie_scattering =
      single_mie_scattering - shadow_transmittance * single_mie_scattering_p;
#ifdef COMBINED_SCATTERING_TEXTURES
  single_mie_scattering = GetExtrapolatedSingleMieScattering(
      atmosphere, vec4(scattering, single_mie_scattering.r));
#endif // COMBINED_SCATTERING_TEXTURES

  // Hack to avoid rendering artifacts when the sun is below the horizon.
  single_mie_scattering = single_mie_scattering *
      smoothstep(Number(0.0), Number(0.01), mu_s);

  return scattering * RayleighPhaseFunction(nu) + single_mie_scattering *
      MiePhaseFunction(atmosphere.mie_phase_function_g, nu);
}

IrradianceSpectrum GetSunAndSkyIrradiance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const IrradianceTexture irradiance_texture,
    const Position point, const Direction normal, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  Length r = length(point);
  Number mu_s = dot(point, sun_direction) / r;

  // Indirect irradiance (approximated if the surface is not horizontal).
  sky_irradiance = GetIrradiance(atmosphere, irradiance_texture, r, mu_s) *
      (1.0 + dot(normal, point) / r) * 0.5;

  // Direct irradiance.
  return atmosphere.solar_irradiance *
      GetTransmittanceToSun(
          atmosphere, transmittance_texture, r, mu_s) *
      max(dot(normal, sun_direction), 0.0);
}

// @shotamatsuda: Added for the clouds.
IrradianceSpectrum GetSunAndSkyScalarIrradiance(
    const AtmosphereParameters atmosphere,
    const TransmittanceTexture transmittance_texture,
    const IrradianceTexture irradiance_texture,
    const Position point, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  Length r = length(point);
  Number mu_s = dot(point, sun_direction) / r;

  // Indirect irradiance. Integral over sphere yields 2\u03C0.
  sky_irradiance = GetIrradiance(atmosphere, irradiance_texture, r, mu_s) *
      2.0 * PI;

  // Direct irradiance. Omit the cosine term.
  return atmosphere.solar_irradiance *
      GetTransmittanceToSun(atmosphere, transmittance_texture, r, mu_s);
}

Luminance3 GetSolarLuminance() {
  return ATMOSPHERE.solar_irradiance /
      (PI * ATMOSPHERE.sun_angular_radius * ATMOSPHERE.sun_angular_radius) *
      SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

Luminance3 GetSkyLuminance(
    const Position camera, Direction view_ray, const Length shadow_length,
    const Direction sun_direction, out DimensionlessSpectrum transmittance) {
  return GetSkyRadiance(ATMOSPHERE, transmittance_texture,
      scattering_texture, single_mie_scattering_texture,
      camera, view_ray, shadow_length, sun_direction,
      transmittance) * SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

Luminance3 GetSkyLuminanceToPoint(
    const Position camera, const Position point, const Length shadow_length,
    const Direction sun_direction, out DimensionlessSpectrum transmittance) {
  return GetSkyRadianceToPoint(ATMOSPHERE, transmittance_texture,
      scattering_texture, single_mie_scattering_texture,
      camera, point, shadow_length, sun_direction, transmittance) *
      SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

Illuminance3 GetSunAndSkyIlluminance(
    const Position p, const Direction normal, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  IrradianceSpectrum sun_irradiance = GetSunAndSkyIrradiance(
      ATMOSPHERE, transmittance_texture, irradiance_texture, p, normal,
      sun_direction, sky_irradiance);
  sky_irradiance *= SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return sun_irradiance * SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

// @shotamatsuda: Added for the clouds.
Illuminance3 GetSunAndSkyScalarIlluminance(
    const Position p, const Direction sun_direction,
    out IrradianceSpectrum sky_irradiance) {
  IrradianceSpectrum sun_irradiance = GetSunAndSkyScalarIrradiance(
      ATMOSPHERE, transmittance_texture, irradiance_texture, p,
      sun_direction, sky_irradiance);
  sky_irradiance *= SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return sun_irradiance * SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

#define GetSolarRadiance GetSolarLuminance
#define GetSkyRadiance GetSkyLuminance
#define GetSkyRadianceToPoint GetSkyLuminanceToPoint
#define GetSunAndSkyIrradiance GetSunAndSkyIlluminance
#define GetSunAndSkyScalarIrradiance GetSunAndSkyScalarIlluminance
`;var Vu=new ne(.2126,.7152,.0722),Yu=["solarIrradiance","sunAngularRadius","bottomRadius","topRadius","rayleighDensity","rayleighScattering","mieDensity","mieScattering","mieExtinction","miePhaseFunctionG","absorptionDensity","absorptionExtinction","groundAlbedo","muSMin","skyRadianceToLuminance","sunRadianceToLuminance"];function Xu(r,e){if(e!=null)for(let t of Yu){let n=e[t];n!=null&&(r[t]instanceof ne?r[t].copy(n):r[t]=n)}}var ft=class{constructor(e,t,n,a,s){this.width=e,this.expTerm=t,this.expScale=n,this.linearTerm=a,this.constantTerm=s}toUniform(){return new N({width:this.width,exp_term:this.expTerm,exp_scale:this.expScale,linear_term:this.linearTerm,constant_term:this.constantTerm})}},Un=class{constructor(e){this.solarIrradiance=new ne(1.474,1.8504,1.91198),this.sunAngularRadius=.004675,this.bottomRadius=636e4,this.topRadius=642e4,this.rayleighDensity=[new ft(0,0,0,0,0),new ft(0,1,-.125,0,0)],this.rayleighScattering=new ne(.005802,.013558,.0331),this.mieDensity=[new ft(0,0,0,0,0),new ft(0,1,-.833333,0,0)],this.mieScattering=new ne(.003996,.003996,.003996),this.mieExtinction=new ne(.00444,.00444,.00444),this.miePhaseFunctionG=.8,this.absorptionDensity=[new ft(25,0,0,1/15,-2/3),new ft(0,0,0,-1/15,8/3)],this.absorptionExtinction=new ne(65e-5,.001881,85e-6),this.groundAlbedo=new bs().setScalar(.1),this.muSMin=Math.cos(ps(120)),this.sunRadianceToLuminance=new ne(98242.786222,69954.398112,66475.012354),this.skyRadianceToLuminance=new ne(114974.916437,71305.954816,65310.548555),this.sunRadianceToRelativeLuminance=new ne,this.skyRadianceToRelativeLuminance=new ne,Xu(this,e);let t=Vu.dot(this.sunRadianceToLuminance);this.sunRadianceToRelativeLuminance.copy(this.sunRadianceToLuminance).divideScalar(t),this.skyRadianceToRelativeLuminance.copy(this.skyRadianceToLuminance).divideScalar(t)}toUniform(){return new N({solar_irradiance:this.solarIrradiance,sun_angular_radius:this.sunAngularRadius,bottom_radius:this.bottomRadius*Jt,top_radius:this.topRadius*Jt,rayleigh_density:{layers:this.rayleighDensity.map(e=>e.toUniform().value)},rayleigh_scattering:this.rayleighScattering,mie_density:{layers:this.mieDensity.map(e=>e.toUniform().value)},mie_scattering:this.mieScattering,mie_extinction:this.mieExtinction,mie_phase_function_g:this.miePhaseFunctionG,absorption_density:{layers:this.absorptionDensity.map(e=>e.toUniform().value)},absorption_extinction:this.absorptionExtinction,ground_albedo:this.groundAlbedo,mu_s_min:this.muSMin})}};Un.DEFAULT=new Un;var Ot=Un,Qu=`precision highp sampler2DArray;

#include "core/depth"
#include "core/math"
#include "core/packing"
#include "core/transform"
#ifdef HAS_SHADOW
#include "core/raySphereIntersection"
#include "core/cascadedShadowMaps"
#include "core/interleavedGradientNoise"
#include "core/vogelDisk"
#endif // HAS_SHADOW

#include "bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "bruneton/common"
#include "bruneton/runtime"

uniform sampler2D normalBuffer;

uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform mat4 inverseProjectionMatrix;
uniform mat4 inverseViewMatrix;
uniform float bottomRadius;
uniform mat4 worldToECEFMatrix;
uniform float geometricErrorCorrectionAmount;
uniform vec3 sunDirection;
uniform float cosSunAngularRadius;
uniform vec3 moonDirection;
uniform float moonAngularRadius;
uniform float lunarRadianceScale;
uniform float albedoScale;

#include "sky"

#ifdef HAS_LIGHTING_MASK
uniform sampler2D lightingMaskBuffer;
#endif // HAS_LIGHTING_MASK

// prettier-ignore
#define LIGHTING_MASK_CHANNEL_ LIGHTING_MASK_CHANNEL

#ifdef HAS_OVERLAY
uniform sampler2D overlayBuffer;
#endif // HAS_OVERLAY

#ifdef HAS_SHADOW
uniform sampler2DArray shadowBuffer;
uniform vec2 shadowIntervals[SHADOW_CASCADE_COUNT];
uniform mat4 shadowMatrices[SHADOW_CASCADE_COUNT];
uniform mat4 inverseShadowMatrices[SHADOW_CASCADE_COUNT];
uniform float shadowFar;
uniform float shadowTopHeight;
uniform float shadowRadius;
uniform sampler3D stbnTexture;
uniform int frame;
#endif // HAS_SHADOW

#ifdef HAS_SHADOW_LENGTH
uniform sampler2D shadowLengthBuffer;
#endif // HAS_SHADOW_LENGTH

varying vec3 vCameraPosition;
varying vec3 vRayDirection;
varying vec3 vGeometryAltitudeCorrection;
varying vec3 vEllipsoidRadiiSquared;

vec3 readNormal(const vec2 uv, out bool degenerate) {
  vec3 normal = texture(normalBuffer, uv).xyz;
  degenerate = normal == vec3(0.0);
  #ifdef OCT_ENCODED_NORMAL
  return unpackVec2ToNormal(normal.xy);
  #else // OCT_ENCODED_NORMAL
  return 2.0 * normal - 1.0;
  #endif // OCT_ENCODED_NORMAL
}

void correctGeometricError(inout vec3 positionECEF, inout vec3 normalECEF) {
  // TODO: The error is pronounced at the edge of the ellipsoid due to the
  // large difference between the sphere position and the unprojected position
  // at the current fragment. Calculating the sphere position from the fragment
  // UV may resolve this.

  // Correct way is slerp, but this will be small-angle interpolation anyways.
  vec3 sphereNormal = normalize(positionECEF / vEllipsoidRadiiSquared);
  vec3 spherePosition = ATMOSPHERE.bottom_radius * sphereNormal;
  normalECEF = mix(normalECEF, sphereNormal, geometricErrorCorrectionAmount);
  positionECEF = mix(positionECEF, spherePosition, geometricErrorCorrectionAmount);
}

#if defined(SUN_LIGHT) || defined(SKY_LIGHT)

vec3 getSunSkyIrradiance(
  const vec3 positionECEF,
  const vec3 normal,
  const vec3 inputColor,
  const float sunTransmittance
) {
  // Assume lambertian BRDF. If both SUN_LIGHT and SKY_LIGHT are not defined,
  // regard the inputColor as radiance at the texel.
  vec3 diffuse = inputColor * albedoScale * RECIPROCAL_PI;
  vec3 skyIrradiance;
  vec3 sunIrradiance = GetSunAndSkyIrradiance(positionECEF, normal, sunDirection, skyIrradiance);

  #ifdef HAS_SHADOW
  sunIrradiance *= sunTransmittance;
  #endif // HAS_SHADOW

  #if defined(SUN_LIGHT) && defined(SKY_LIGHT)
  return diffuse * (sunIrradiance + skyIrradiance);
  #elif defined(SUN_LIGHT)
  return diffuse * sunIrradiance;
  #elif defined(SKY_LIGHT)
  return diffuse * skyIrradiance;
  #endif // defined(SUN_LIGHT) && defined(SKY_LIGHT)
}

#endif // defined(SUN_LIGHT) || defined(SKY_LIGHT)

#if defined(TRANSMITTANCE) || defined(INSCATTER)

void applyTransmittanceInscatter(const vec3 positionECEF, float shadowLength, inout vec3 radiance) {
  vec3 transmittance;
  vec3 inscatter = GetSkyRadianceToPoint(
    vCameraPosition,
    positionECEF,
    shadowLength,
    sunDirection,
    transmittance
  );
  #ifdef TRANSMITTANCE
  radiance = radiance * transmittance;
  #endif // TRANSMITTANCE
  #ifdef INSCATTER
  radiance = radiance + inscatter;
  #endif // INSCATTER
}

#endif // defined(TRANSMITTANCE) || defined(INSCATTER)

#ifdef HAS_SHADOW

float getSTBN() {
  ivec3 size = textureSize(stbnTexture, 0);
  vec3 scale = 1.0 / vec3(size);
  return texture(stbnTexture, vec3(gl_FragCoord.xy, float(frame % size.z)) * scale).r;
}

vec2 getShadowUv(const vec3 worldPosition, const int cascadeIndex) {
  vec4 clip = shadowMatrices[cascadeIndex] * vec4(worldPosition, 1.0);
  clip /= clip.w;
  return clip.xy * 0.5 + 0.5;
}

float getDistanceToShadowTop(const vec3 positionECEF) {
  // Distance to the top of the shadows along the sun direction, which matches
  // the ray origin of BSM.
  return raySphereSecondIntersection(
    positionECEF / METER_TO_LENGTH_UNIT, // TODO: Make units consistent
    sunDirection,
    vec3(0.0),
    bottomRadius + shadowTopHeight
  );
}

float readShadowOpticalDepth(const vec2 uv, const float distanceToTop, const int cascadeIndex) {
  // r: frontDepth, g: meanExtinction, b: maxOpticalDepth, a: maxOpticalDepthTail
  vec4 shadow = texture(shadowBuffer, vec3(uv, float(cascadeIndex)));
  // Omit adding maxOpticalDepthTail to avoid pronounced aliasing. Ground
  // shadow will be attenuated by inscatter anyways.
  return min(shadow.b, shadow.g * max(0.0, distanceToTop - shadow.r));
}

float sampleShadowOpticalDepthPCF(
  const vec3 worldPosition,
  const float distanceToTop,
  const float radius,
  const int cascadeIndex
) {
  vec2 uv = getShadowUv(worldPosition, cascadeIndex);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return 0.0;
  }

  vec2 texelSize = vec2(1.0) / vec2(textureSize(shadowBuffer, 0).xy);
  float sum = 0.0;
  vec2 offset;
  #pragma unroll_loop_start
  for (int i = 0; i < 16; ++i) {
    #if UNROLLED_LOOP_INDEX < SHADOW_SAMPLE_COUNT
    offset = vogelDisk(
      UNROLLED_LOOP_INDEX,
      SHADOW_SAMPLE_COUNT,
      interleavedGradientNoise(gl_FragCoord.xy) * PI2
    );
    sum += readShadowOpticalDepth(uv + offset * radius * texelSize, distanceToTop, cascadeIndex);
    #endif // UNROLLED_LOOP_INDEX < SHADOW_SAMPLE_COUNT
  }
  #pragma unroll_loop_end
  return sum / float(SHADOW_SAMPLE_COUNT);
}

float sampleShadowOpticalDepth(
  const vec3 worldPosition,
  const vec3 positionECEF,
  const float radius,
  const float jitter
) {
  float distanceToTop = getDistanceToShadowTop(positionECEF);
  if (distanceToTop <= 0.0) {
    return 0.0;
  }
  int cascadeIndex = getFadedCascadeIndex(
    viewMatrix,
    worldPosition,
    shadowIntervals,
    cameraNear,
    shadowFar,
    jitter
  );
  return cascadeIndex >= 0
    ? sampleShadowOpticalDepthPCF(worldPosition, distanceToTop, radius, cascadeIndex)
    : 0.0;
}

float getShadowRadius(const vec3 worldPosition) {
  vec4 clip = shadowMatrices[0] * vec4(worldPosition, 1.0);
  clip /= clip.w;

  // Offset by 1px in each direction in shadow's clip coordinates.
  vec2 shadowSize = vec2(textureSize(shadowBuffer, 0));
  vec3 offset = vec3(2.0 / shadowSize, 0.0);
  vec4 clipX = clip + offset.xzzz;
  vec4 clipY = clip + offset.zyzz;

  // Convert back to world space.
  vec4 worldX = inverseShadowMatrices[0] * clipX;
  vec4 worldY = inverseShadowMatrices[0] * clipY;

  // Project into the main camera's clip space.
  mat4 viewProjectionMatrix = projectionMatrix * viewMatrix;
  vec4 projected = viewProjectionMatrix * vec4(worldPosition, 1.0);
  vec4 projectedX = viewProjectionMatrix * worldX;
  vec4 projectedY = viewProjectionMatrix * worldY;
  projected /= projected.w;
  projectedX /= projectedX.w;
  projectedY /= projectedY.w;

  // Take the mean of pixel sizes.
  vec2 center = (projected.xy * 0.5 + 0.5) * resolution;
  vec2 offsetX = (projectedX.xy * 0.5 + 0.5) * resolution;
  vec2 offsetY = (projectedY.xy * 0.5 + 0.5) * resolution;
  float size = max(length(offsetX - center), length(offsetY - center));

  return remapClamped(size, 10.0, 50.0, 0.0, shadowRadius);
}

#endif // HAS_SHADOW

void mainImage(const vec4 inputColor, const vec2 uv, out vec4 outputColor) {
  #if defined(HAS_LIGHTING_MASK) && defined(DEBUG_SHOW_LIGHTING_MASK)
  outputColor.rgb = vec3(texture(lightingMaskBuffer, uv).LIGHTING_MASK_CHANNEL_);
  outputColor.a = 1.0;
  return;
  #endif // defined(HAS_LIGHTING_MASK) && defined(DEBUG_SHOW_LIGHTING_MASK)

  float shadowLength = 0.0;
  #ifdef HAS_SHADOW_LENGTH
  shadowLength = texture(shadowLengthBuffer, uv).r;
  #endif // HAS_SHADOW_LENGTH

  #ifdef HAS_OVERLAY
  vec4 overlay = texture(overlayBuffer, uv);
  if (overlay.a == 1.0) {
    outputColor = overlay;
    return;
  }
  #endif // HAS_OVERLAY

  vec3 rayDirection = normalize(vRayDirection);
  vec3 dRDdx = dFdx(rayDirection);
  vec3 dRDdy = dFdy(rayDirection);
  float fragmentAngle = length(dRDdx + dRDdy) / length(rayDirection);

  float depth = readDepthValue(depthBuffer, uv);
  if (depth >= 1.0 - 1e-8) {
    #ifdef SKY
    outputColor.rgb = getSkyRadiance(
      vCameraPosition,
      rayDirection,
      shadowLength,
      sunDirection,
      moonDirection,
      moonAngularRadius,
      lunarRadianceScale,
      fragmentAngle
    );
    outputColor.a = 1.0;
    #else // SKY
    outputColor = inputColor;
    #endif // SKY

    #ifdef HAS_OVERLAY
    outputColor.rgb = outputColor.rgb * (1.0 - overlay.a) + overlay.rgb;
    #endif // HAS_OVERLAY
    return;
  }
  depth = reverseLogDepth(depth, cameraNear, cameraFar);

  // Reconstruct position and normal in world space.
  vec3 viewPosition = screenToView(
    uv,
    depth,
    getViewZ(depth),
    projectionMatrix,
    inverseProjectionMatrix
  );
  vec3 worldPosition = (inverseViewMatrix * vec4(viewPosition, 1.0)).xyz;
  vec3 positionECEF = (worldToECEFMatrix * vec4(worldPosition, 1.0)).xyz;
  positionECEF = positionECEF * METER_TO_LENGTH_UNIT + vGeometryAltitudeCorrection;

  vec3 viewNormal;
  bool degenerateNormal = false;
  #ifdef RECONSTRUCT_NORMAL
  vec3 dVPdx = dFdx(viewPosition);
  vec3 dVPdy = dFdy(viewPosition);
  viewNormal = normalize(cross(dVPdx, dVPdy));
  #elif defined(HAS_NORMALS)
  viewNormal = readNormal(uv, degenerateNormal);
  #endif // defined(HAS_NORMALS)

  #if defined(RECONSTRUCT_NORMAL) || defined(HAS_NORMALS)
  vec3 worldNormal = (inverseViewMatrix * vec4(viewNormal, 0.0)).xyz;
  vec3 normalECEF = (worldToECEFMatrix * vec4(worldNormal, 0.0)).xyz;
  #else // defined(RECONSTRUCT_NORMAL) || defined(HAS_NORMALS)
  vec3 normalECEF = normalize(positionECEF);
  #endif // defined(RECONSTRUCT_NORMAL) || defined(HAS_NORMALS)

  #ifdef CORRECT_GEOMETRIC_ERROR
  correctGeometricError(positionECEF, normalECEF);
  #endif // CORRECT_GEOMETRIC_ERROR

  #ifdef HAS_SHADOW
  float stbn = getSTBN();
  float radius = getShadowRadius(worldPosition);
  float opticalDepth = sampleShadowOpticalDepth(worldPosition, positionECEF, radius, stbn);
  float sunTransmittance = exp(-opticalDepth);
  #else // HAS_SHADOW
  float sunTransmittance = 1.0;
  #endif // HAS_SHADOW

  vec3 radiance;
  #if defined(SUN_LIGHT) || defined(SKY_LIGHT)
  // WORKAROUND: When both post-process lighting and sky options are enabled,
  // stars have degenerate normals. We use this to disable irradiance, which is
  // irrelevant for them.
  if (!degenerateNormal) {
    radiance = getSunSkyIrradiance(positionECEF, normalECEF, inputColor.rgb, sunTransmittance);
  } else {
    radiance = inputColor.rgb;
  }
  #ifdef HAS_LIGHTING_MASK
  float lightingMask = texture(lightingMaskBuffer, uv).LIGHTING_MASK_CHANNEL_;
  radiance = mix(inputColor.rgb, radiance, lightingMask);
  #endif // HAS_LIGHTING_MASK
  #else // defined(SUN_LIGHT) || defined(SKY_LIGHT)
  radiance = inputColor.rgb;
  #endif // defined(SUN_LIGHT) || defined(SKY_LIGHT)

  #if defined(TRANSMITTANCE) || defined(INSCATTER)
  applyTransmittanceInscatter(positionECEF, shadowLength, radiance);
  #endif // defined(TRANSMITTANCE) || defined(INSCATTER)

  outputColor = vec4(radiance, inputColor.a);

  #ifdef HAS_OVERLAY
  outputColor.rgb = outputColor.rgb * (1.0 - overlay.a) + overlay.rgb;
  #endif // HAS_OVERLAY
}
`,Zu=`uniform mat4 inverseViewMatrix;
uniform mat4 inverseProjectionMatrix;
uniform vec3 cameraPosition;
uniform mat4 worldToECEFMatrix;
uniform vec3 altitudeCorrection;
uniform float geometricErrorCorrectionAmount;
uniform vec3 ellipsoidRadii;

varying vec3 vCameraPosition;
varying vec3 vRayDirection;
varying vec3 vGeometryAltitudeCorrection;
varying vec3 vEllipsoidRadiiSquared;

void getCameraRay(out vec3 origin, out vec3 direction) {
  bool isPerspective = inverseProjectionMatrix[2][3] != 0.0; // 4th entry in the 3rd column

  if (isPerspective) {
    // Calculate the camera ray for a perspective camera.
    vec4 viewPosition = inverseProjectionMatrix * vec4(position, 1.0);
    vec4 worldDirection = inverseViewMatrix * vec4(viewPosition.xyz, 0.0);
    origin = cameraPosition;
    direction = worldDirection.xyz;
  } else {
    // Unprojected points to calculate direction.
    vec4 nearPoint = inverseProjectionMatrix * vec4(position.xy, -1.0, 1.0);
    vec4 farPoint = inverseProjectionMatrix * vec4(position.xy, -0.9, 1.0);
    nearPoint /= nearPoint.w;
    farPoint /= farPoint.w;

    // Calculate world values.
    vec4 worldDirection = inverseViewMatrix * vec4(farPoint.xyz - nearPoint.xyz, 0.0);
    vec4 worldOrigin = inverseViewMatrix * nearPoint;

    // Outputs
    direction = worldDirection.xyz;
    origin = worldOrigin.xyz;
  }
}

void mainSupport() {
  vec3 direction, origin;
  getCameraRay(origin, direction);

  vec3 cameraPositionECEF = (worldToECEFMatrix * vec4(origin, 1.0)).xyz;
  vCameraPosition = (cameraPositionECEF + altitudeCorrection) * METER_TO_LENGTH_UNIT;
  vRayDirection = (worldToECEFMatrix * vec4(direction, 0.0)).xyz;

  vGeometryAltitudeCorrection = altitudeCorrection * METER_TO_LENGTH_UNIT;
  // Gradually turn off the altitude correction on geometries as the geometric
  // error correction takes effect, because that on the ideal sphere will be
  // over corrected.
  // See: https://github.com/takram-design-engineering/three-geospatial/pull/23#issuecomment-2542914656
  #ifdef CORRECT_GEOMETRIC_ERROR
  vGeometryAltitudeCorrection *= 1.0 - geometricErrorCorrectionAmount;
  #endif // CORRECT_GEOMETRIC_ERROR

  vec3 radii = ellipsoidRadii * METER_TO_LENGTH_UNIT;
  vEllipsoidRadiiSquared = radii * radii;
}
`,Ls=`vec3 getLunarRadiance(const float moonAngularRadius) {
  // Not a physical number but the order of 10^-6 relative to the sun may fit.
  vec3 radiance =
    ATMOSPHERE.solar_irradiance *
    0.000002 /
    (PI * moonAngularRadius * moonAngularRadius) *
    SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return radiance;
}

float intersectSphere(const vec3 ray, const vec3 point, const float radius) {
  vec3 P = -point;
  float PoR = dot(P, ray);
  float D = dot(P, P) - radius * radius;
  return -PoR - sqrt(PoR * PoR - D);
}

float orenNayarDiffuse(const vec3 L, const vec3 V, const vec3 N) {
  float NoL = dot(N, L);
  float NoV = dot(N, V);
  float s = dot(L, V) - NoL * NoV;
  float t = mix(1.0, max(NoL, NoV), step(0.0, s));
  return max(0.0, NoL) * (0.62406015 + 0.41284404 * s / t);
}

vec3 getSkyRadiance(
  const vec3 cameraPosition,
  const vec3 rayDirection,
  const float shadowLength,
  const vec3 sunDirection,
  const vec3 moonDirection,
  const float moonAngularRadius,
  const float lunarRadianceScale,
  const float fragmentAngle
) {
  vec3 transmittance;
  vec3 radiance = GetSkyRadiance(
    cameraPosition,
    rayDirection,
    shadowLength,
    sunDirection,
    transmittance
  );

  // Rendering celestial objects without perspective doesn't make sense.
  #ifdef PERSPECTIVE_CAMERA

  #ifdef SUN
  float viewDotSun = dot(rayDirection, sunDirection);
  if (viewDotSun > cosSunAngularRadius) {
    float angle = acos(clamp(viewDotSun, -1.0, 1.0));
    float antialias = smoothstep(
      ATMOSPHERE.sun_angular_radius,
      ATMOSPHERE.sun_angular_radius - fragmentAngle,
      angle
    );
    radiance += transmittance * GetSolarRadiance() * antialias;
  }
  #endif // SUN

  #ifdef MOON
  float intersection = intersectSphere(rayDirection, moonDirection, moonAngularRadius);
  if (intersection > 0.0) {
    vec3 normal = normalize(moonDirection - rayDirection * intersection);
    float diffuse = orenNayarDiffuse(-sunDirection, rayDirection, normal);
    float viewDotMoon = dot(rayDirection, moonDirection);
    float angle = acos(clamp(viewDotMoon, -1.0, 1.0));
    float antialias = smoothstep(moonAngularRadius, moonAngularRadius - fragmentAngle, angle);
    radiance +=
      transmittance *
      getLunarRadiance(moonAngularRadius) *
      lunarRadianceScale *
      diffuse *
      antialias;
  }
  #endif // MOON

  #endif // PERSPECTIVE_CAMERA

  return radiance;
}
`,Ku=Object.defineProperty,Ce=(r,e,t,n)=>{for(var a=void 0,s=r.length-1,c;s>=0;s--)(c=r[s])&&(a=c(e,t,a)||a);return a&&Ku(e,t,a),a},ju=new ne,qu=new ne,Ju=new it,Bs={blendFunction:W.NORMAL,octEncodedNormal:!1,reconstructNormal:!1,ellipsoid:wt.WGS84,correctAltitude:!0,correctGeometricError:!0,sunLight:!1,skyLight:!1,transmittance:!0,inscatter:!0,albedoScale:1,sky:!1,sun:!0,moon:!0,moonAngularRadius:.0045,lunarRadianceScale:1,ground:!0},ve=class extends si{constructor(e=new zu,t,n=Ot.DEFAULT){let{blendFunction:a,normalBuffer:s=null,octEncodedNormal:c,reconstructNormal:d,irradianceTexture:f=null,scatteringTexture:E=null,transmittanceTexture:w=null,singleMieScatteringTexture:y=null,higherOrderScatteringTexture:L=null,ellipsoid:Q,correctAltitude:ie,correctGeometricError:ue,sunDirection:Ae,sunLight:De,skyLight:We,transmittance:oe,inscatter:Te,albedoScale:ce,sky:Pe,sun:Ve,moon:Ye,moonDirection:Se,moonAngularRadius:Ne,lunarRadianceScale:le,ground:At}={...Bs,...t};super("AerialPerspectiveEffect",bt(ze(Qu,{core:{depth:Ii,packing:Ss,math:jt,transform:xs,raySphereIntersection:qt,cascadedShadowMaps:Ri,interleavedGradientNoise:_i,vogelDisk:Mi},bruneton:{common:er,definitions:tr,runtime:rr},sky:Ls})),{blendFunction:a,vertexShader:Zu,attributes:fr.DEPTH,uniforms:new Map(Object.entries({normalBuffer:new N(s),projectionMatrix:new N(new ke),viewMatrix:new N(new ke),inverseProjectionMatrix:new N(new ke),inverseViewMatrix:new N(new ke),cameraPosition:new N(new ne),bottomRadius:new N(n.bottomRadius),ellipsoidRadii:new N(new ne),worldToECEFMatrix:new N(new ke),altitudeCorrection:new N(new ne),geometricErrorCorrectionAmount:new N(0),sunDirection:new N(Ae?.clone()??new ne),cosSunAngularRadius:new N(n.sunAngularRadius),albedoScale:new N(ce),moonDirection:new N(Se?.clone()??new ne),moonAngularRadius:new N(Ne),lunarRadianceScale:new N(le),overlayBuffer:new N(null),shadowBuffer:new N(null),shadowMapSize:new N(new Os),shadowIntervals:new N([]),shadowMatrices:new N([]),inverseShadowMatrices:new N([]),shadowFar:new N(0),shadowTopHeight:new N(0),shadowRadius:new N(3),stbnTexture:new N(null),frame:new N(0),shadowLengthBuffer:new N(null),lightingMaskBuffer:new N(null),ATMOSPHERE:n.toUniform(),SUN_SPECTRAL_RADIANCE_TO_LUMINANCE:new N(n.sunRadianceToRelativeLuminance),SKY_SPECTRAL_RADIANCE_TO_LUMINANCE:new N(n.skyRadianceToRelativeLuminance),irradiance_texture:new N(f),scattering_texture:new N(E),transmittance_texture:new N(w),single_mie_scattering_texture:new N(null),higher_order_scattering_texture:new N(null)})),defines:new Map([["TRANSMITTANCE_TEXTURE_WIDTH",Br.toFixed(0)],["TRANSMITTANCE_TEXTURE_HEIGHT",Fr.toFixed(0)],["SCATTERING_TEXTURE_R_SIZE",br.toFixed(0)],["SCATTERING_TEXTURE_MU_SIZE",Or.toFixed(0)],["SCATTERING_TEXTURE_MU_S_SIZE",Ur.toFixed(0)],["SCATTERING_TEXTURE_NU_SIZE",Lr.toFixed(0)],["IRRADIANCE_TEXTURE_WIDTH",Pr.toFixed(0)],["IRRADIANCE_TEXTURE_HEIGHT",Nr.toFixed(0)],["METER_TO_LENGTH_UNIT",Jt.toFixed(7)]])}),this.camera=e,this.atmosphere=n,this.overlay=null,this.shadow=null,this.shadowLength=null,this.lightingMask=null,this.hasNormals=!1,this.combinedScatteringTextures=!1,this.hasHigherOrderScatteringTexture=!1,this.shadowSampleCount=8,this.octEncodedNormal=c,this.reconstructNormal=d,this.singleMieScatteringTexture=y,this.higherOrderScatteringTexture=L,this.ellipsoid=Q,this.correctAltitude=ie,this.correctGeometricError=ue,this.sunLight=De,this.skyLight=We,this.transmittance=oe,this.inscatter=Te,this.sky=Pe,this.sun=Ve,this.moon=Ye,this.ground=At}get mainCamera(){return this.camera}set mainCamera(e){this.camera=e}copyCameraSettings(e){let{projectionMatrix:t,matrixWorldInverse:n,projectionMatrixInverse:a,matrixWorld:s}=e,c=this.uniforms;c.get("projectionMatrix").value.copy(t),c.get("viewMatrix").value.copy(n),c.get("inverseProjectionMatrix").value.copy(a),c.get("inverseViewMatrix").value.copy(s);let d=e.getWorldPosition(c.get("cameraPosition").value),f=c.get("worldToECEFMatrix").value,E=ju.copy(d).applyMatrix4(f);try{let y=Ju.setFromECEF(E).height,L=qu.set(0,this.ellipsoid.maximumRadius,-Math.max(0,y)).applyMatrix4(t);c.get("geometricErrorCorrectionAmount").value=vs(gs(L.y,41.5,13.8,0,1))}catch{return}let w=c.get("altitudeCorrection");this.correctAltitude?$t(E,this.atmosphere.bottomRadius,this.ellipsoid,w.value):w.value.setScalar(0)}updateOverlay(){let e=!1,{uniforms:t,defines:n,overlay:a}=this,s=n.has("HAS_OVERLAY"),c=a!=null;return c!==s&&(c?n.set("HAS_OVERLAY","1"):(n.delete("HAS_OVERLAY"),t.get("overlayBuffer").value=null),e=!0),c&&(t.get("overlayBuffer").value=a.map),e}updateShadow(){let e=!1,{uniforms:t,defines:n,shadow:a}=this,s=n.has("HAS_SHADOW"),c=a!=null;if(c!==s&&(c?n.set("HAS_SHADOW","1"):(n.delete("HAS_SHADOW"),t.get("shadowBuffer").value=null),e=!0),c){let d=n.get("SHADOW_CASCADE_COUNT"),f=`${a.cascadeCount}`;d!==f&&(n.set("SHADOW_CASCADE_COUNT",a.cascadeCount.toFixed(0)),e=!0),t.get("shadowBuffer").value=a.map,t.get("shadowMapSize").value=a.mapSize,t.get("shadowIntervals").value=a.intervals,t.get("shadowMatrices").value=a.matrices,t.get("inverseShadowMatrices").value=a.inverseMatrices,t.get("shadowFar").value=a.far,t.get("shadowTopHeight").value=a.topHeight}return e}updateShadowLength(){let e=!1,{uniforms:t,defines:n,shadowLength:a}=this,s=n.has("HAS_SHADOW_LENGTH"),c=a!=null;return c!==s&&(c?n.set("HAS_SHADOW_LENGTH","1"):(n.delete("HAS_SHADOW_LENGTH"),t.get("shadowLengthBuffer").value=null),e=!0),c&&(t.get("shadowLengthBuffer").value=a.map),e}updateLightingMask(){let e=!1,{uniforms:t,defines:n,lightingMask:a}=this,s=n.has("HAS_LIGHTING_MASK"),c=a!=null;if(c!==s&&(c?n.set("HAS_LIGHTING_MASK","1"):(n.delete("HAS_LIGHTING_MASK"),t.get("lightingMaskBuffer").value=null),e=!0),c){t.get("lightingMaskBuffer").value=a.map;let d=n.get("LIGHTING_MASK_CHANNEL"),f=a.channel;f!==d&&(/^[rgba]$/.test(f)?(n.set("LIGHTING_MASK_CHANNEL",f),e=!0):console.error(`Expression validation failed: ${f}`))}return e}update(e,t,n){this.copyCameraSettings(this.camera);let a=!1;a||=this.updateOverlay(),a||=this.updateShadow(),a||=this.updateShadowLength(),a||=this.updateLightingMask(),a&&this.setChanged(),++this.uniforms.get("frame").value}get normalBuffer(){return this.uniforms.get("normalBuffer").value}set normalBuffer(e){this.uniforms.get("normalBuffer").value=e,this.hasNormals=e!=null}get irradianceTexture(){return this.uniforms.get("irradiance_texture").value}set irradianceTexture(e){this.uniforms.get("irradiance_texture").value=e}get scatteringTexture(){return this.uniforms.get("scattering_texture").value}set scatteringTexture(e){this.uniforms.get("scattering_texture").value=e}get transmittanceTexture(){return this.uniforms.get("transmittance_texture").value}set transmittanceTexture(e){this.uniforms.get("transmittance_texture").value=e}get singleMieScatteringTexture(){return this.uniforms.get("single_mie_scattering_texture").value}set singleMieScatteringTexture(e){this.uniforms.get("single_mie_scattering_texture").value=e,this.combinedScatteringTextures=e==null}get higherOrderScatteringTexture(){return this.uniforms.get("higher_order_scattering_texture").value}set higherOrderScatteringTexture(e){this.uniforms.get("higher_order_scattering_texture").value=e,this.hasHigherOrderScatteringTexture=e!=null}get ellipsoid(){return this._ellipsoid}set ellipsoid(e){this._ellipsoid=e,this.uniforms.get("ellipsoidRadii").value.copy(e.radii)}get worldToECEFMatrix(){return this.uniforms.get("worldToECEFMatrix").value}get sunDirection(){return this.uniforms.get("sunDirection").value}get sunAngularRadius(){return this.uniforms.get("ATMOSPHERE").value.sun_angular_radius}set sunAngularRadius(e){this.uniforms.get("ATMOSPHERE").value.sun_angular_radius=e,this.uniforms.get("cosSunAngularRadius").value=Math.cos(e)}get albedoScale(){return this.uniforms.get("albedoScale").value}set albedoScale(e){this.uniforms.get("albedoScale").value=e}get moonDirection(){return this.uniforms.get("moonDirection").value}get moonAngularRadius(){return this.uniforms.get("moonAngularRadius").value}set moonAngularRadius(e){this.uniforms.get("moonAngularRadius").value=e}get lunarRadianceScale(){return this.uniforms.get("lunarRadianceScale").value}set lunarRadianceScale(e){this.uniforms.get("lunarRadianceScale").value=e}get stbnTexture(){return this.uniforms.get("stbnTexture").value}set stbnTexture(e){this.uniforms.get("stbnTexture").value=e}get shadowRadius(){return this.uniforms.get("shadowRadius").value}set shadowRadius(e){this.uniforms.get("shadowRadius").value=e}};Ce([V("OCT_ENCODED_NORMAL")],ve.prototype,"octEncodedNormal");Ce([V("RECONSTRUCT_NORMAL")],ve.prototype,"reconstructNormal");Ce([V("HAS_NORMALS")],ve.prototype,"hasNormals");Ce([V("COMBINED_SCATTERING_TEXTURES")],ve.prototype,"combinedScatteringTextures");Ce([V("HAS_HIGHER_ORDER_SCATTERING_TEXTURE")],ve.prototype,"hasHigherOrderScatteringTexture");Ce([V("CORRECT_GEOMETRIC_ERROR")],ve.prototype,"correctGeometricError");Ce([V("SUN_LIGHT")],ve.prototype,"sunLight");Ce([V("SKY_LIGHT")],ve.prototype,"skyLight");Ce([V("TRANSMITTANCE")],ve.prototype,"transmittance");Ce([V("INSCATTER")],ve.prototype,"inscatter");Ce([V("SKY")],ve.prototype,"sky");Ce([V("SUN")],ve.prototype,"sun");Ce([V("MOON")],ve.prototype,"moon");Ce([V("GROUND")],ve.prototype,"ground");Ce([dt("SHADOW_SAMPLE_COUNT",{min:1,max:16})],ve.prototype,"shadowSampleCount");var $u=Object.defineProperty,Fs=(r,e,t,n)=>{for(var a=void 0,s=r.length-1,c;s>=0;s--)(c=r[s])&&(a=c(e,t,a)||a);return a&&$u(e,t,a),a},eh=new ne;function th(r,e){let t="",n="";for(let a=1;a<e;++a)t+=`layout(location = ${a}) out float renderTarget${a};
`,n+=`renderTarget${a} = 0.0;
`;return r.replace("#include <mrt_layout>",t).replace("#include <mrt_output>",n)}var Ni={ellipsoid:wt.WGS84,correctAltitude:!0,renderTargetCount:1},mt=class extends ku{constructor(e,t=Ot.DEFAULT){let{irradianceTexture:n=null,scatteringTexture:a=null,transmittanceTexture:s=null,singleMieScatteringTexture:c=null,higherOrderScatteringTexture:d=null,ellipsoid:f,correctAltitude:E,sunDirection:w,sunAngularRadius:y,renderTargetCount:L,...Q}={...Ni,...e};super({toneMapped:!1,depthWrite:!1,depthTest:!1,...Q,uniforms:{cameraPosition:new N(new ne),worldToECEFMatrix:new N(new ke),altitudeCorrection:new N(new ne),sunDirection:new N(w?.clone()??new ne),cosSunAngularRadius:new N(t.sunAngularRadius),ATMOSPHERE:t.toUniform(),SUN_SPECTRAL_RADIANCE_TO_LUMINANCE:new N(t.sunRadianceToRelativeLuminance),SKY_SPECTRAL_RADIANCE_TO_LUMINANCE:new N(t.skyRadianceToRelativeLuminance),irradiance_texture:new N(n),scattering_texture:new N(a),transmittance_texture:new N(s),single_mie_scattering_texture:new N(null),higher_order_scattering_texture:new N(null),...Q.uniforms},defines:{PI:`${Math.PI}`,TRANSMITTANCE_TEXTURE_WIDTH:Br.toFixed(0),TRANSMITTANCE_TEXTURE_HEIGHT:Fr.toFixed(0),SCATTERING_TEXTURE_R_SIZE:br.toFixed(0),SCATTERING_TEXTURE_MU_SIZE:Or.toFixed(0),SCATTERING_TEXTURE_MU_S_SIZE:Ur.toFixed(0),SCATTERING_TEXTURE_NU_SIZE:Lr.toFixed(0),IRRADIANCE_TEXTURE_WIDTH:Pr.toFixed(0),IRRADIANCE_TEXTURE_HEIGHT:Nr.toFixed(0),METER_TO_LENGTH_UNIT:Jt.toFixed(7),...Q.defines}}),this.atmosphere=t,this.combinedScatteringTextures=!1,this.hasHigherOrderScatteringTexture=!1,this.singleMieScatteringTexture=c,this.higherOrderScatteringTexture=d,this.ellipsoid=f,this.correctAltitude=E,y!=null&&(this.sunAngularRadius=y),this.renderTargetCount=L}copyCameraSettings(e){let t=this.uniforms,n=e.getWorldPosition(t.cameraPosition.value),a=eh.copy(n).applyMatrix4(t.worldToECEFMatrix.value),s=t.altitudeCorrection.value;this.correctAltitude?$t(a,this.atmosphere.bottomRadius,this.ellipsoid,s):s.setScalar(0)}onBeforeCompile(e,t){e.fragmentShader=th(e.fragmentShader,this.renderTargetCount)}onBeforeRender(e,t,n,a,s,c){this.copyCameraSettings(n)}get irradianceTexture(){return this.uniforms.irradiance_texture.value}set irradianceTexture(e){this.uniforms.irradiance_texture.value=e}get scatteringTexture(){return this.uniforms.scattering_texture.value}set scatteringTexture(e){this.uniforms.scattering_texture.value=e}get transmittanceTexture(){return this.uniforms.transmittance_texture.value}set transmittanceTexture(e){this.uniforms.transmittance_texture.value=e}get singleMieScatteringTexture(){return this.uniforms.single_mie_scattering_texture.value}set singleMieScatteringTexture(e){this.uniforms.single_mie_scattering_texture.value=e,this.combinedScatteringTextures=e==null}get higherOrderScatteringTexture(){return this.uniforms.higher_order_scattering_texture.value}set higherOrderScatteringTexture(e){this.uniforms.higher_order_scattering_texture.value=e,this.hasHigherOrderScatteringTexture=e!=null}get worldToECEFMatrix(){return this.uniforms.worldToECEFMatrix.value}get sunDirection(){return this.uniforms.sunDirection.value}get sunAngularRadius(){return this.uniforms.ATMOSPHERE.value.sun_angular_radius}set sunAngularRadius(e){this.uniforms.ATMOSPHERE.value.sun_angular_radius=e,this.uniforms.cosSunAngularRadius.value=Math.cos(e)}get renderTargetCount(){return this._renderTargetCount}set renderTargetCount(e){e!==this.renderTargetCount&&(this._renderTargetCount=e,this.needsUpdate=!0)}};Fs([V("COMBINED_SCATTERING_TEXTURES")],mt.prototype,"combinedScatteringTextures");Fs([V("HAS_HIGHER_ORDER_SCATTERING_TEXTURE")],mt.prototype,"hasHigherOrderScatteringTexture");var Hs=14959787069098932e-8;var wA=2*Math.PI,yA=3600*(180/Math.PI);var rh=10800*60,CA=2*rh,ih=6378.1366,DA=ih/Hs;var st;(function(r){r.Sun="Sun",r.Moon="Moon",r.Mercury="Mercury",r.Venus="Venus",r.Earth="Earth",r.Mars="Mars",r.Jupiter="Jupiter",r.Saturn="Saturn",r.Uranus="Uranus",r.Neptune="Neptune",r.Pluto="Pluto",r.SSB="SSB",r.EMB="EMB",r.Star1="Star1",r.Star2="Star2",r.Star3="Star3",r.Star4="Star4",r.Star5="Star5",r.Star6="Star6",r.Star7="Star7",r.Star8="Star8"})(st||(st={}));var RA=[st.Star1,st.Star2,st.Star3,st.Star4,st.Star5,st.Star6,st.Star7,st.Star8];var Rs;(function(r){r[r.From2000=0]="From2000",r[r.Into2000=1]="Into2000"})(Rs||(Rs={}));var Is;(function(r){r[r.Pericenter=0]="Pericenter",r[r.Apocenter=1]="Apocenter"})(Is||(Is={}));var _s;(function(r){r.Penumbral="penumbral",r.Partial="partial",r.Annular="annular",r.Total="total"})(_s||(_s={}));var Ms;(function(r){r[r.Invalid=0]="Invalid",r[r.Ascending=1]="Ascending",r[r.Descending=-1]="Descending"})(Ms||(Ms={}));var IA=.001/Hs;function nh(r){var e=[];if(r.length===0)return"";if(typeof r[0]!="string")throw new TypeError("Url must be a string. Received "+r[0]);if(r[0].match(/^[^/:]+:\/*$/)&&r.length>1){var t=r.shift();r[0]=t+r[0]}r[0].match(/^file:\/\/\//)?r[0]=r[0].replace(/^([^/:]+):\/*/,"$1:///"):r[0]=r[0].replace(/^([^/:]+):\/*/,"$1://");for(var n=0;n<r.length;n++){var a=r[n];if(typeof a!="string")throw new TypeError("Url must be a string. Received "+a);a!==""&&(n>0&&(a=a.replace(/^[\/]+/,"")),n<r.length-1?a=a.replace(/[\/]+$/,""):a=a.replace(/[\/]+$/,"/"),e.push(a))}var s=e.join("/");s=s.replace(/\/(\?|&|#[^!])/g,"$1");var c=s.split("?");return s=c.shift()+(c.length>0?"?":"")+c.join("&"),s}function ah(){var r;return typeof arguments[0]=="object"?r=arguments[0]:r=[].slice.call(arguments),nh(r)}var Ps={width:Br,height:Fr},ir={width:Pn,height:Nn,depth:bn},Ns={width:Pr,height:Nr},Pi=class extends Wu{constructor({format:e="exr",type:t=ws,combinedScattering:n=!0,higherOrderScattering:a=!0}={},s){super(s),this.format=e,this.type=t,this.combinedScattering=n,this.higherOrderScattering=a}setType(e){return this.type=Xa(e)?ys:ws,this}load(e,t,n,a){let s={},c=({key:d,loader:f,path:E})=>(f.setRequestHeader(this.requestHeader),f.setPath(this.path),f.setWithCredentials(this.withCredentials),f.load(ah(e,E),w=>{w.type=this.type,this.type===ys&&(w.image,w.image.data!=null&&(w.image.data=new Float32Array(new Ge(w.image.data?.buffer)))),w.minFilter=Cs,w.magFilter=Cs,s[`${d}Texture`]=w,s.irradianceTexture!=null&&s.scatteringTexture!=null&&s.transmittanceTexture!=null&&(this.combinedScattering||s.singleMieScatteringTexture!=null)&&(!this.higherOrderScattering||s.higherOrderScatteringTexture!=null)&&t?.(s)},n,a));return this.format==="exr"?{transmittanceTexture:c({key:"transmittance",loader:new Rr(Ps,this.manager),path:"transmittance.exr"}),scatteringTexture:c({key:"scattering",loader:new Xt(ir,this.manager),path:"scattering.exr"}),irradianceTexture:c({key:"irradiance",loader:new Rr(Ns,this.manager),path:"irradiance.exr"}),singleMieScatteringTexture:this.combinedScattering?void 0:c({key:"singleMieScattering",loader:new Xt(ir,this.manager),path:"single_mie_scattering.exr"}),higherOrderScatteringTexture:this.higherOrderScattering?c({key:"higherOrderScattering",loader:new Xt(ir,this.manager),path:"higher_order_scattering.exr"}):void 0}:{transmittanceTexture:c({key:"transmittance",loader:new yt(Ds,Kt,Ps,this.manager),path:"transmittance.bin"}),scatteringTexture:c({key:"scattering",loader:new yt(On,Kt,ir,this.manager),path:"scattering.bin"}),irradianceTexture:c({key:"irradiance",loader:new yt(Ds,Kt,Ns,this.manager),path:"irradiance.bin"}),singleMieScatteringTexture:this.combinedScattering?void 0:c({key:"singleMieScattering",loader:new yt(On,Kt,ir,this.manager),path:"single_mie_scattering.bin"}),higherOrderScatteringTexture:this.higherOrderScattering?c({key:"higherOrderScattering",loader:new yt(On,Kt,ir,this.manager),path:"higher_order_scattering.bin"}):void 0}}};var _A=1/Math.sqrt(Math.PI),MA=Math.sqrt(3)/(2*Math.sqrt(Math.PI));var sh={ellipsoid:wt.WGS84,correctAltitude:!0};var oh=`precision highp float;
precision highp sampler3D;

#define RECIPROCAL_PI 0.3183098861837907

#include "core/raySphereIntersection"

#include "bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "bruneton/common"
#include "bruneton/runtime"

uniform vec3 sunDirection;
uniform float cosSunAngularRadius;
uniform vec3 moonDirection;
uniform float moonAngularRadius;
uniform float lunarRadianceScale;
uniform vec3 groundAlbedo;

#include "sky"

#ifdef HAS_SHADOW_LENGTH
uniform sampler2D shadowLengthBuffer;
#endif // HAS_SHADOW_LENGTH

in vec2 vUv;
in vec3 vCameraPosition;
in vec3 vRayDirection;

layout(location = 0) out vec4 outputColor;

#include <mrt_layout>

void main() {
  float shadowLength = 0.0;
  #ifdef HAS_SHADOW_LENGTH
  shadowLength = texture(shadowLengthBuffer, vUv).r;
  #endif // HAS_SHADOW_LENGTH

  vec3 cameraPosition = vCameraPosition;
  vec3 rayDirection = normalize(vRayDirection);
  vec3 dRDdx = dFdx(rayDirection);
  vec3 dRDdy = dFdy(rayDirection);
  float fragmentAngle = length(dRDdx + dRDdy) / length(rayDirection);

  #ifdef GROUND_ALBEDO

  float r = length(cameraPosition);
  float mu = dot(cameraPosition, rayDirection) / r;
  bool intersectsGround = RayIntersectsGround(ATMOSPHERE, r, mu);
  if (intersectsGround) {
    float distanceToGround = raySphereFirstIntersection(
      cameraPosition,
      rayDirection,
      ATMOSPHERE.bottom_radius
    );
    vec3 groundPosition = rayDirection * distanceToGround + cameraPosition;
    vec3 surfaceNormal = normalize(groundPosition);
    vec3 skyIrradiance;
    vec3 sunIrradiance = GetSunAndSkyIrradiance(
      cameraPosition,
      surfaceNormal,
      sunDirection,
      skyIrradiance
    );
    vec3 transmittance;
    vec3 inscatter = GetSkyRadianceToPoint(
      cameraPosition,
      ATMOSPHERE.bottom_radius * surfaceNormal,
      shadowLength,
      sunDirection,
      transmittance
    );
    vec3 radiance = groundAlbedo * RECIPROCAL_PI * (sunIrradiance + skyIrradiance);
    outputColor.rgb = radiance * transmittance + inscatter;
  } else {
    outputColor.rgb = getSkyRadiance(
      cameraPosition,
      rayDirection,
      shadowLength,
      sunDirection,
      moonDirection,
      moonAngularRadius,
      lunarRadianceScale,
      fragmentAngle
    );
  }

  #else // GROUND_ALBEDO

  outputColor.rgb = getSkyRadiance(
    cameraPosition,
    rayDirection,
    shadowLength,
    sunDirection,
    moonDirection,
    moonAngularRadius,
    lunarRadianceScale,
    fragmentAngle
  );

  #endif // GROUND_ALBEDO

  outputColor.a = 1.0;

  #include <mrt_output>
}
`,ch=`precision highp float;
precision highp sampler3D;

uniform mat4 inverseProjectionMatrix;
uniform mat4 inverseViewMatrix;
uniform vec3 cameraPosition;
uniform mat4 worldToECEFMatrix;
uniform vec3 altitudeCorrection;

layout(location = 0) in vec3 position;

out vec2 vUv;
out vec3 vCameraPosition;
out vec3 vRayDirection;

void getCameraRay(out vec3 origin, out vec3 direction) {
  bool isPerspective = inverseProjectionMatrix[2][3] != 0.0; // 4th entry in the 3rd column

  if (isPerspective) {
    // Calculate the camera ray for a perspective camera.
    vec4 viewPosition = inverseProjectionMatrix * vec4(position, 1.0);
    vec4 worldDirection = inverseViewMatrix * vec4(viewPosition.xyz, 0.0);
    origin = cameraPosition;
    direction = worldDirection.xyz;
  } else {
    // Unprojected points to calculate direction.
    vec4 nearPoint = inverseProjectionMatrix * vec4(position.xy, -1.0, 1.0);
    vec4 farPoint = inverseProjectionMatrix * vec4(position.xy, -0.9, 1.0);
    nearPoint /= nearPoint.w;
    farPoint /= farPoint.w;

    // Calculate world values
    vec4 worldDirection = inverseViewMatrix * vec4(farPoint.xyz - nearPoint.xyz, 0.0);
    vec4 worldOrigin = inverseViewMatrix * nearPoint;

    // Outputs
    direction = worldDirection.xyz;
    origin = worldOrigin.xyz;
  }
}

void main() {
  vUv = position.xy * 0.5 + 0.5;

  vec3 direction, origin;
  getCameraRay(origin, direction);

  vec3 cameraPositionECEF = (worldToECEFMatrix * vec4(origin, 1.0)).xyz;
  vCameraPosition = (cameraPositionECEF + altitudeCorrection) * METER_TO_LENGTH_UNIT;
  vRayDirection = (worldToECEFMatrix * vec4(direction, 0.0)).xyz;

  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`,lh=Object.defineProperty,Ln=(r,e,t,n)=>{for(var a=void 0,s=r.length-1,c;s>=0;s--)(c=r[s])&&(a=c(e,t,a)||a);return a&&lh(e,t,a),a},Gs={...Ni,sun:!0,moon:!0,moonAngularRadius:.0045,lunarRadianceScale:1,ground:!0,groundAlbedo:new bs(0)},nr=class extends mt{constructor(e){let{sun:t,moon:n,moonDirection:a,moonAngularRadius:s,lunarRadianceScale:c,ground:d,groundAlbedo:f,...E}={...Gs,...e};super({name:"SkyMaterial",glslVersion:Us,vertexShader:ch,fragmentShader:ze(oh,{core:{raySphereIntersection:qt},bruneton:{common:er,definitions:tr,runtime:rr},sky:Ls}),...E,uniforms:{inverseProjectionMatrix:new N(new ke),inverseViewMatrix:new N(new ke),moonDirection:new N(a?.clone()??new ne),moonAngularRadius:new N(s),lunarRadianceScale:new N(c),groundAlbedo:new N(f.clone()),shadowLengthBuffer:new N(null),...E.uniforms},defines:{PERSPECTIVE_CAMERA:"1"},depthWrite:!1,depthTest:!0}),this.shadowLength=null,this.sun=t,this.moon=n,this.ground=d}onBeforeRender(e,t,n,a,s,c){super.onBeforeRender(e,t,n,a,s,c);let{uniforms:d,defines:f}=this;d.inverseProjectionMatrix.value.copy(n.projectionMatrixInverse),d.inverseViewMatrix.value.copy(n.matrixWorld);let E=f.PERSPECTIVE_CAMERA!=null,w=n.isPerspectiveCamera===!0;w!==E&&(w?f.PERSPECTIVE_CAMERA="1":delete f.PERSPECTIVE_CAMERA,this.needsUpdate=!0);let y=this.groundAlbedo,L=f.GROUND_ALBEDO!=null,Q=y.r!==0||y.g!==0||y.b!==0;Q!==L&&(Q?this.defines.GROUND_ALBEDO="1":delete this.defines.GROUND_ALBEDO,this.needsUpdate=!0);let ie=this.shadowLength,ue=f.HAS_SHADOW_LENGTH!=null,Ae=ie!=null;Ae!==ue&&(Ae?f.HAS_SHADOW_LENGTH="1":(delete f.HAS_SHADOW_LENGTH,d.shadowLengthBuffer.value=null),this.needsUpdate=!0),Ae&&(d.shadowLengthBuffer.value=ie.map)}get moonDirection(){return this.uniforms.moonDirection.value}get moonAngularRadius(){return this.uniforms.moonAngularRadius.value}set moonAngularRadius(e){this.uniforms.moonAngularRadius.value=e}get lunarRadianceScale(){return this.uniforms.lunarRadianceScale.value}set lunarRadianceScale(e){this.uniforms.lunarRadianceScale.value=e}get groundAlbedo(){return this.uniforms.groundAlbedo.value}};Ln([V("SUN")],nr.prototype,"sun");Ln([V("MOON")],nr.prototype,"moon");Ln([V("GROUND")],nr.prototype,"ground");var uh=`precision highp float;
precision highp sampler3D;

#include "bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "bruneton/common"
#include "bruneton/runtime"

uniform vec3 sunDirection;

in vec3 vCameraPosition;
in vec3 vRayDirection;

layout(location = 0) out vec4 outputColor;

#include <mrt_layout>

in vec3 vColor;

void main() {
  #if !defined(PERSPECTIVE_CAMERA)
  outputColor = vec4(0.0);
  discard; // Rendering celestial objects without perspective doesn't make sense.
  #endif // !defined(PERSPECTIVE_CAMERA)

  #ifdef BACKGROUND
  vec3 rayDirection = normalize(vRayDirection);
  float r = length(vCameraPosition);
  float mu = dot(vCameraPosition, rayDirection) / r;

  if (RayIntersectsGround(ATMOSPHERE, r, mu)) {
    discard;
  }

  vec3 transmittance;
  vec3 radiance = GetSkyRadiance(
    vCameraPosition,
    normalize(vRayDirection),
    0.0, // Shadow length
    sunDirection,
    transmittance
  );
  radiance += transmittance * vColor;
  outputColor = vec4(radiance, 1.0);
  #else // BACKGROUND
  outputColor = vec4(vColor, 1.0);
  #endif // BACKGROUND

  #include <mrt_output>
}
`,hh=`precision highp float;
precision highp sampler3D;

#define saturate(x) clamp(x, 0.0, 1.0)

uniform mat4 projectionMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 viewMatrix;
uniform mat4 matrixWorld;
uniform vec3 cameraPosition;
uniform float cameraFar;
uniform mat4 worldToECEFMatrix;
uniform vec3 altitudeCorrection;
uniform float pointSize;
uniform vec2 magnitudeRange;
uniform float intensity;

layout(location = 0) in vec3 position;
layout(location = 1) in float magnitude;
layout(location = 2) in vec3 color;

out vec3 vCameraPosition;
out vec3 vRayDirection;
out vec3 vEllipsoidCenter;
out vec3 vColor;

void main() {
  // Magnitude is stored between 0 to 1 within the given range.
  float m = mix(magnitudeRange.x, magnitudeRange.y, magnitude);
  vec3 v = pow(vec3(10.0), -vec3(magnitudeRange, m) / 2.5);
  vColor = vec3(intensity * color);
  vColor *= saturate((v.z - v.y) / (v.x - v.y));

  #ifdef BACKGROUND
  vec3 worldDirection = normalize(matrixWorld * vec4(position, 1.0)).xyz;
  vec3 cameraPositionECEF = (worldToECEFMatrix * vec4(cameraPosition, 1.0)).xyz;
  vCameraPosition = (cameraPositionECEF + altitudeCorrection) * METER_TO_LENGTH_UNIT;
  vRayDirection = (worldToECEFMatrix * vec4(worldDirection, 0.0)).xyz;
  gl_Position =
    projectionMatrix * viewMatrix * vec4(cameraPosition + worldDirection * cameraFar, 1.0);
  #else // BACKGROUND
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  #endif // BACKGROUND

  gl_PointSize = pointSize;
}
`,dh=Object.defineProperty,zs=(r,e,t,n)=>{for(var a=void 0,s=r.length-1,c;s>=0;s--)(c=r[s])&&(a=c(e,t,a)||a);return a&&dh(e,t,a),a},ks={...Ni,pointSize:1,intensity:1,background:!0,ground:!0},Hr=class extends mt{constructor(e){let{pointSize:t,intensity:n,background:a,ground:s,...c}={...ks,...e};super({name:"StarsMaterial",glslVersion:Us,vertexShader:hh,fragmentShader:ze(uh,{bruneton:{common:er,definitions:tr,runtime:rr}}),...c,uniforms:{projectionMatrix:new N(new ke),modelViewMatrix:new N(new ke),viewMatrix:new N(new ke),matrixWorld:new N(new ke),cameraFar:new N(0),pointSize:new N(0),magnitudeRange:new N(new Os(-2,8)),intensity:new N(n),...c.uniforms},defines:{PERSPECTIVE_CAMERA:"1"},depthWrite:!0,depthTest:!0}),this.pointSize=t,this.background=a,this.ground=s}onBeforeRender(e,t,n,a,s,c){super.onBeforeRender(e,t,n,a,s,c);let d=this.uniforms;d.projectionMatrix.value.copy(n.projectionMatrix),d.modelViewMatrix.value.copy(n.modelViewMatrix),d.viewMatrix.value.copy(n.matrixWorldInverse),d.matrixWorld.value.copy(s.matrixWorld),d.cameraFar.value=n.far,d.pointSize.value=this.pointSize*e.getPixelRatio();let f=n.isPerspectiveCamera===!0;this.defines.PERSPECTIVE_CAMERA!=null!==f&&(f?this.defines.PERSPECTIVE_CAMERA="1":delete this.defines.PERSPECTIVE_CAMERA,this.needsUpdate=!0)}get magnitudeRange(){return this.uniforms.magnitudeRange.value}get intensity(){return this.uniforms.intensity.value}set intensity(e){this.uniforms.intensity.value=e}};zs([V("BACKGROUND")],Hr.prototype,"background");zs([V("GROUND")],Hr.prototype,"ground");var fh={ellipsoid:wt.WGS84,correctAltitude:!0,distance:1};var Bn=rr,Fn=er,Hn=tr;var kr=class r{constructor(e=0,t=0,n=0,a=0){this.expTerm=e,this.exponent=t,this.linearTerm=n,this.constantTerm=a}set(e=0,t=0,n=0,a=0){return this.expTerm=e,this.exponent=t,this.linearTerm=n,this.constantTerm=a,this}clone(){return new r(this.expTerm,this.exponent,this.linearTerm,this.constantTerm)}copy(e){return this.expTerm=e.expTerm,this.exponent=e.exponent,this.linearTerm=e.linearTerm,this.constantTerm=e.constantTerm,this}},Sh=["channel","altitude","height","densityScale","shapeAmount","shapeDetailAmount","weatherExponent","shapeAlteringBias","coverageFilterWidth","shadow","densityProfile"];function xh(r,e){if(e!=null)for(let t of Sh){let n=e[t];n!=null&&(r[t]instanceof kr?r[t].copy(n):r[t]=n)}}var Wn=class $s{constructor(e){this.channel="r",this.altitude=0,this.height=0,this.densityScale=.2,this.shapeAmount=1,this.shapeDetailAmount=1,this.weatherExponent=1,this.shapeAlteringBias=.35,this.coverageFilterWidth=.6,this.densityProfile=new kr(0,0,.75,.25),this.shadow=!1,this.set(e)}set(e){return xh(this,e),this}clone(){return new $s(this)}copy(e){return this.channel=e.channel,this.altitude=e.altitude,this.height=e.height,this.densityScale=e.densityScale,this.shapeAmount=e.shapeAmount,this.shapeDetailAmount=e.shapeDetailAmount,this.weatherExponent=e.weatherExponent,this.shapeAlteringBias=e.shapeAlteringBias,this.coverageFilterWidth=e.coverageFilterWidth,this.densityProfile.copy(e.densityProfile),this.shadow=e.shadow,this}};Wn.DEFAULT=new Wn;var gt=Wn,ar=Array.from({length:8},()=>({value:0,flag:0})),Gr=Array.from({length:3},()=>({min:0,max:0}));function Eh(r,e){return r.value!==e.value?r.value-e.value:r.flag-e.flag}var Vn=class eo extends Array{constructor(e){super(new gt(e?.[0]),new gt(e?.[1]),new gt(e?.[2]),new gt(e?.[3]))}set(e){return this[0].set(e?.[0]),this[1].set(e?.[1]),this[2].set(e?.[2]),this[3].set(e?.[3]),this}reset(){return this[0].copy(gt.DEFAULT),this[1].copy(gt.DEFAULT),this[2].copy(gt.DEFAULT),this[3].copy(gt.DEFAULT),this}clone(){return new eo(this)}copy(e){return this[0].copy(e[0]),this[1].copy(e[1]),this[2].copy(e[2]),this[3].copy(e[3]),this}get localWeatherChannels(){return this[0].channel+this[1].channel+this[2].channel+this[3].channel}packValues(e,t){return t.set(this[0][e],this[1][e],this[2][e],this[3][e])}packSums(e,t,n){return n.set(this[0][e]+this[0][t],this[1][e]+this[1][t],this[2][e]+this[2][t],this[3][e]+this[3][t])}packDensityProfiles(e,t){return t.set(this[0].densityProfile[e],this[1].densityProfile[e],this[2].densityProfile[e],this[3].densityProfile[e])}packIntervalHeights(e,t){for(let c=0;c<4;++c){let d=this[c],f=ar[c];f.value=d.altitude,f.flag=0,f=ar[c+4],f.value=d.altitude+d.height,f.flag=1}ar.sort(Eh);let n=0,a=0;for(let c=0;c<ar.length;++c){let{value:d,flag:f}=ar[c];if(a===0&&c>0){let E=Gr[n++];E.min=ar[c-1].value,E.max=d}a+=f===0?1:-1}for(;n<3;++n){let c=Gr[n];c.min=0,c.max=0}let s=Gr[0];e.x=s.min,t.x=s.max,s=Gr[1],e.y=s.min,t.y=s.max,s=Gr[2],e.z=s.min,t.z=s.max}};Vn.DEFAULT=new Vn([{channel:"r",altitude:750,height:650,densityScale:.2,shapeAmount:1,shapeDetailAmount:1,weatherExponent:1,shapeAlteringBias:.35,coverageFilterWidth:.6,shadow:!0},{channel:"g",altitude:1e3,height:1200,densityScale:.2,shapeAmount:1,shapeDetailAmount:1,weatherExponent:1,shapeAlteringBias:.35,coverageFilterWidth:.6,shadow:!0},{channel:"b",altitude:7500,height:500,densityScale:.003,shapeAmount:.4,shapeDetailAmount:0,weatherExponent:1,shapeAlteringBias:.35,coverageFilterWidth:.5},{channel:"a"}]);var to=Vn,wh=!0,Xs="Invariant failed";function Ct(r,e){if(!r){if(wh)throw new Error(Xs);var t=Xs;throw new Error(t)}}var Oi=class r{constructor(e,t){this.near=[new ae,new ae,new ae,new ae],this.far=[new ae,new ae,new ae,new ae],e!=null&&t!=null&&this.setFromCamera(e,t)}clone(){return new r().copy(this)}copy(e){for(let t=0;t<4;++t)this.near[t].copy(e.near[t]),this.far[t].copy(e.far[t]);return this}setFromCamera(e,t){let n=e.isOrthographicCamera===!0,a=e.projectionMatrixInverse;this.near[0].set(1,1,-1),this.near[1].set(1,-1,-1),this.near[2].set(-1,-1,-1),this.near[3].set(-1,1,-1);for(let s=0;s<4;++s)this.near[s].applyMatrix4(a);this.far[0].set(1,1,1),this.far[1].set(1,-1,1),this.far[2].set(-1,-1,1),this.far[3].set(-1,1,1);for(let s=0;s<4;++s){let c=this.far[s];c.applyMatrix4(a);let d=Math.abs(c.z);n?c.z*=Math.min(t/d,1):c.multiplyScalar(Math.min(t/d,1))}return this}split(e,t=[]){for(let n=0;n<e.length;++n){let a=t[n]??=new r;if(n===0)for(let s=0;s<4;++s)a.near[s].copy(this.near[s]);else for(let s=0;s<4;++s)a.near[s].lerpVectors(this.near[s],this.far[s],e[n-1]);if(n===e.length-1)for(let s=0;s<4;++s)a.far[s].copy(this.far[s]);else for(let s=0;s<4;++s)a.far[s].lerpVectors(this.near[s],this.far[s],e[n])}return t.length=e.length,t}applyMatrix4(e){for(let t=0;t<4;++t)this.near[t].applyMatrix4(e),this.far[t].applyMatrix4(e);return this}},yh={uniform:(r,e,t,n,a=[])=>{for(let s=0;s<r;++s)a[s]=(e+(t-e)*(s+1)/r)/t;return a.length=r,a},logarithmic:(r,e,t,n,a=[])=>{for(let s=0;s<r;++s)a[s]=e*(t/e)**((s+1)/r)/t;return a.length=r,a},practical:(r,e,t,n=.5,a=[])=>{for(let s=0;s<r;++s){let c=(e+(t-e)*(s+1)/r)/t,d=e*(t/e)**((s+1)/r)/t;a[s]=Dn(c,d,n)}return a.length=r,a}};function Ch(r,e,t,n,a,s=[]){return yh[r](e,t,n,a,s)}var Qs=new ae,Zs=new ae,Dh=new de,Ks=new de,Rh=new Oi,Ih=new mh,_h={maxFar:null,farScale:1,splitMode:"practical",splitLambda:.5,margin:0,fade:!0},Yn=class{constructor(e){this.cascades=[],this.mapSize=new se,this.cameraFrustum=new Oi,this.frusta=[],this.splits=[],this._far=0;let{cascadeCount:t,mapSize:n,maxFar:a,farScale:s,splitMode:c,splitLambda:d,margin:f,fade:E}={..._h,...e};this.cascadeCount=t,this.mapSize.copy(n),this.maxFar=a,this.farScale=s,this.splitMode=c,this.splitLambda=d,this.margin=f,this.fade=E}get cascadeCount(){return this.cascades.length}set cascadeCount(e){if(e!==this.cascadeCount){for(let t=0;t<e;++t)this.cascades[t]??={interval:new se,matrix:new de,inverseMatrix:new de,projectionMatrix:new de,inverseProjectionMatrix:new de,viewMatrix:new de,inverseViewMatrix:new de};this.cascades.length=e}}get far(){return this._far}updateIntervals(e){let t=this.cascadeCount,n=this.splits,a=this.far;Ch(this.splitMode,t,e.near,a,this.splitLambda,n),this.cameraFrustum.setFromCamera(e,a),this.cameraFrustum.split(n,this.frusta);let s=this.cascades;for(let c=0;c<t;++c)s[c].interval.set(n[c-1]??0,n[c]??0)}getFrustumRadius(e,t){let n=t.near,a=t.far,s=Math.max(a[0].distanceTo(a[2]),a[0].distanceTo(n[2]));if(this.fade){let c=e.near,d=this.far,f=a[0].z/(d-c);s+=.25*f**2*(d-c)}return s*.5}updateMatrices(e,t,n=1){let a=Dh.lookAt(Qs.setScalar(0),Zs.copy(t).multiplyScalar(-1),Ws.DEFAULT_UP),s=Ks.multiplyMatrices(Ks.copy(a).invert(),e.matrixWorld),c=this.frusta,d=this.cascades;Ct(c.length===d.length);let f=this.margin,E=this.mapSize;for(let w=0;w<c.length;++w){let y=c[w],L=d[w],Q=this.getFrustumRadius(e,c[w]),ie=-Q,ue=Q,Ae=Q,De=-Q;L.projectionMatrix.makeOrthographic(ie,ue,Ae,De,-this.margin,Q*2+this.margin);let{near:We,far:oe}=Rh.copy(y).applyMatrix4(s),Te=Ih.makeEmpty();for(let Se=0;Se<4;Se++)Te.expandByPoint(We[Se]),Te.expandByPoint(oe[Se]);let ce=Te.getCenter(Qs);ce.z=Te.max.z+f;let Pe=(ue-ie)/E.width,Ve=(Ae-De)/E.height;ce.x=Math.round(ce.x/Pe)*Pe,ce.y=Math.round(ce.y/Ve)*Ve,ce.applyMatrix4(a);let Ye=Zs.copy(t).multiplyScalar(n).add(ce);L.inverseViewMatrix.lookAt(ce,Ye,Ws.DEFAULT_UP).setPosition(Ye)}}update(e,t,n){this._far=this.maxFar!=null?Math.min(this.maxFar,e.far*this.farScale):e.far*this.farScale,this.updateIntervals(e),this.updateMatrices(e,t,n);let a=this.cascades,s=this.cascadeCount;for(let c=0;c<s;++c){let{matrix:d,inverseMatrix:f,projectionMatrix:E,inverseProjectionMatrix:w,viewMatrix:y,inverseViewMatrix:L}=a[c];w.copy(E).invert(),y.copy(L).invert(),d.copy(E).multiply(y),f.copy(L).multiply(w)}}},js=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],ro=js.reduce((r,e,t)=>{let n=new se;for(let a=0;a<16;++a)if(js[a]===t){n.set((a%4+.5)/4,(Math.floor(a/4)+.5)/4);break}return[...r,n]},[]),Mh={resolutionScale:1,lightShafts:!0,shapeDetail:!0,turbulence:!0,haze:!0,clouds:{multiScatteringOctaves:8,accurateSunSkyLight:!0,accuratePhaseFunction:!1,maxIterationCount:500,minStepSize:50,maxStepSize:1e3,maxRayDistance:2e5,perspectiveStepScale:1.01,minDensity:1e-5,minExtinction:1e-5,minTransmittance:.01,maxIterationCountToGround:3,maxIterationCountToSun:2,minSecondaryStepSize:100,secondaryStepScale:2,maxShadowLengthIterationCount:500,minShadowLengthStepSize:50,maxShadowLengthRayDistance:2e5},shadow:{cascadeCount:3,mapSize:new se(512,512),maxIterationCount:50,minStepSize:100,maxStepSize:1e3,minDensity:1e-5,minExtinction:1e-5,minTransmittance:1e-4}},B=Mh,Ph={low:{...B,lightShafts:!1,shapeDetail:!1,turbulence:!1,clouds:{...B.clouds,accurateSunSkyLight:!1,maxIterationCount:200,minStepSize:100,maxRayDistance:1e5,minDensity:1e-4,minExtinction:1e-4,minTransmittance:.1,maxIterationCountToGround:0,maxIterationCountToSun:1},shadow:{...B.shadow,maxIterationCount:25,minDensity:1e-4,minExtinction:1e-4,minTransmittance:.01,cascadeCount:2,mapSize:new se(256,256)}},medium:{...B,lightShafts:!1,turbulence:!1,clouds:{...B.clouds,minDensity:1e-4,minExtinction:1e-4,accurateSunSkyLight:!1,maxIterationCountToSun:2,maxIterationCountToGround:1},shadow:{...B.shadow,minDensity:1e-4,minExtinction:1e-4,mapSize:new se(256,256)}},high:B,ultra:{...B,clouds:{...B.clouds,minStepSize:10},shadow:{...B.shadow,mapSize:new se(1024,1024)}}},Nh=`precision highp float;
precision highp sampler3D;
precision highp sampler2DArray;

#include <common>
#include <packing>

#include "core/depth"
#include "core/math"
#include "core/turbo"
#include "core/generators"
#include "core/raySphereIntersection"
#include "core/cascadedShadowMaps"
#include "core/interleavedGradientNoise"
#include "core/vogelDisk"

#include "atmosphere/bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "atmosphere/bruneton/common"
#include "atmosphere/bruneton/runtime"

#include "types"
#include "parameters"
#include "clouds"

#if !defined(RECIPROCAL_PI4)
#define RECIPROCAL_PI4 0.07957747154594767
#endif // !defined(RECIPROCAL_PI4)

uniform sampler2D depthBuffer;
uniform mat4 viewMatrix;
uniform mat4 reprojectionMatrix;
uniform mat4 viewReprojectionMatrix;
uniform float cameraNear;
uniform float cameraFar;
uniform float cameraHeight;
uniform vec2 temporalJitter;
uniform vec2 targetUvScale;
uniform float mipLevelScale;

// Scattering
const vec2 scatterAnisotropy = vec2(SCATTER_ANISOTROPY_1, SCATTER_ANISOTROPY_2);
const float scatterAnisotropyMix = SCATTER_ANISOTROPY_MIX;
uniform float skyLightScale;
uniform float groundBounceScale;
uniform float powderScale;
uniform float powderExponent;

// Primary raymarch
uniform int maxIterationCount;
uniform float minStepSize;
uniform float maxStepSize;
uniform float maxRayDistance;
uniform float perspectiveStepScale;

// Secondary raymarch
uniform int maxIterationCountToSun;
uniform int maxIterationCountToGround;
uniform float minSecondaryStepSize;
uniform float secondaryStepScale;

// Beer shadow map
uniform sampler2DArray shadowBuffer;
uniform vec2 shadowTexelSize;
uniform vec2 shadowIntervals[SHADOW_CASCADE_COUNT];
uniform mat4 shadowMatrices[SHADOW_CASCADE_COUNT];
uniform float shadowFar;
uniform float maxShadowFilterRadius;

// Shadow length
#ifdef SHADOW_LENGTH
uniform int maxShadowLengthIterationCount;
uniform float minShadowLengthStepSize;
uniform float maxShadowLengthRayDistance;
#endif // SHADOW_LENGTH

in vec2 vUv;
in vec3 vCameraPosition;
in vec3 vCameraDirection; // Direction to the center of screen
in vec3 vRayDirection; // Direction to the texel
in vec3 vViewPosition;
in GroundIrradiance vGroundIrradiance;
in CloudsIrradiance vCloudsIrradiance;

layout(location = 0) out vec4 outputColor;
layout(location = 1) out vec3 outputDepthVelocity;
#ifdef SHADOW_LENGTH
layout(location = 2) out float outputShadowLength;
#endif // SHADOW_LENGTH

float getViewZ(const float depth) {
  #ifdef PERSPECTIVE_CAMERA
  return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
  #else // PERSPECTIVE_CAMERA
  return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
  #endif // PERSPECTIVE_CAMERA
}

vec3 ecefToWorld(const vec3 positionECEF) {
  return (ecefToWorldMatrix * vec4(positionECEF - altitudeCorrection, 1.0)).xyz;
}

vec2 getShadowUv(const vec3 worldPosition, const int cascadeIndex) {
  vec4 clip = shadowMatrices[cascadeIndex] * vec4(worldPosition, 1.0);
  clip /= clip.w;
  return clip.xy * 0.5 + 0.5;
}

float getDistanceToShadowTop(const vec3 rayPosition) {
  // Distance to the top of the shadows along the sun direction, which matches
  // the ray origin of BSM.
  return raySphereSecondIntersection(
    rayPosition,
    sunDirection,
    vec3(0.0),
    bottomRadius + shadowTopHeight
  );
}

#ifdef DEBUG_SHOW_CASCADES

const vec3 cascadeColors[4] = vec3[4](
  vec3(1.0, 0.0, 0.0),
  vec3(0.0, 1.0, 0.0),
  vec3(0.0, 0.0, 1.0),
  vec3(1.0, 1.0, 0.0)
);

vec3 getCascadeColor(const vec3 rayPosition) {
  vec3 worldPosition = ecefToWorld(rayPosition);
  int cascadeIndex = getCascadeIndex(
    viewMatrix,
    worldPosition,
    shadowIntervals,
    cameraNear,
    shadowFar
  );
  vec2 uv = getShadowUv(worldPosition, cascadeIndex);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec3(1.0);
  }
  return cascadeColors[cascadeIndex];
}

vec3 getFadedCascadeColor(const vec3 rayPosition, const float jitter) {
  vec3 worldPosition = ecefToWorld(rayPosition);
  int cascadeIndex = getFadedCascadeIndex(
    viewMatrix,
    worldPosition,
    shadowIntervals,
    cameraNear,
    shadowFar,
    jitter
  );
  return cascadeIndex >= 0
    ? cascadeColors[cascadeIndex]
    : vec3(1.0);
}

#endif // DEBUG_SHOW_CASCADES

float readShadowOpticalDepth(
  const vec2 uv,
  const float distanceToTop,
  const float distanceOffset,
  const int cascadeIndex
) {
  // r: frontDepth, g: meanExtinction, b: maxOpticalDepth, a: maxOpticalDepthTail
  // Also see the discussion here: https://x.com/shotamatsuda/status/1885322308908442106
  vec4 shadow = texture(shadowBuffer, vec3(uv, float(cascadeIndex)));
  float distanceToFront = max(0.0, distanceToTop - distanceOffset - shadow.r);
  return min(shadow.b + shadow.a, shadow.g * distanceToFront);
}

float sampleShadowOpticalDepthPCF(
  const vec3 worldPosition,
  const float distanceToTop,
  const float distanceOffset,
  const float radius,
  const int cascadeIndex
) {
  vec2 uv = getShadowUv(worldPosition, cascadeIndex);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return 0.0;
  }
  if (radius < 0.1) {
    return readShadowOpticalDepth(uv, distanceToTop, distanceOffset, cascadeIndex);
  }
  float sum = 0.0;
  vec2 offset;
  #pragma unroll_loop_start
  for (int i = 0; i < 16; ++i) {
    #if UNROLLED_LOOP_INDEX < SHADOW_SAMPLE_COUNT
    offset = vogelDisk(
      UNROLLED_LOOP_INDEX,
      SHADOW_SAMPLE_COUNT,
      interleavedGradientNoise(gl_FragCoord.xy + temporalJitter * resolution) * PI2
    );
    sum += readShadowOpticalDepth(
      uv + offset * radius * shadowTexelSize,
      distanceToTop,
      distanceOffset,
      cascadeIndex
    );
    #endif // UNROLLED_LOOP_INDEX < SHADOW_SAMPLE_COUNT
  }
  #pragma unroll_loop_end
  return sum / float(SHADOW_SAMPLE_COUNT);
}

float sampleShadowOpticalDepth(
  const vec3 rayPosition,
  const float distanceOffset,
  const float radius,
  const float jitter
) {
  float distanceToTop = getDistanceToShadowTop(rayPosition);
  if (distanceToTop <= 0.0) {
    return 0.0;
  }
  vec3 worldPosition = ecefToWorld(rayPosition);
  int cascadeIndex = getFadedCascadeIndex(
    viewMatrix,
    worldPosition,
    shadowIntervals,
    cameraNear,
    shadowFar,
    jitter
  );
  return cascadeIndex >= 0
    ? sampleShadowOpticalDepthPCF(
      worldPosition,
      distanceToTop,
      distanceOffset,
      radius,
      cascadeIndex
    )
    : 0.0;
}

#ifdef DEBUG_SHOW_SHADOW_MAP
vec4 getCascadedShadowMaps(vec2 uv) {
  vec4 coord = vec4(vUv, vUv - 0.5) * 2.0;
  vec4 shadow = vec4(0.0);
  if (uv.y > 0.5) {
    if (uv.x < 0.5) {
      shadow = texture(shadowBuffer, vec3(coord.xw, 0.0));
    } else {
      #if SHADOW_CASCADE_COUNT > 1
      shadow = texture(shadowBuffer, vec3(coord.zw, 1.0));
      #endif // SHADOW_CASCADE_COUNT > 1
    }
  } else {
    if (uv.x < 0.5) {
      #if SHADOW_CASCADE_COUNT > 2
      shadow = texture(shadowBuffer, vec3(coord.xy, 2.0));
      #endif // SHADOW_CASCADE_COUNT > 2
    } else {
      #if SHADOW_CASCADE_COUNT > 3
      shadow = texture(shadowBuffer, vec3(coord.zy, 3.0));
      #endif // SHADOW_CASCADE_COUNT > 3
    }
  }

  #if !defined(DEBUG_SHOW_SHADOW_MAP_TYPE)
  #define DEBUG_SHOW_SHADOW_MAP_TYPE 0
  #endif // !defined(DEBUG_SHOW_SHADOW_MAP_TYPE

  const float frontDepthScale = 1e-5;
  const float meanExtinctionScale = 10.0;
  const float maxOpticalDepthScale = 0.01;
  vec3 color;
  #if DEBUG_SHOW_SHADOW_MAP_TYPE == 1
  color = vec3(shadow.r * frontDepthScale);
  #elif DEBUG_SHOW_SHADOW_MAP_TYPE == 2
  color = vec3(shadow.g * meanExtinctionScale);
  #elif DEBUG_SHOW_SHADOW_MAP_TYPE == 3
  color = vec3((shadow.b + shadow.a) * maxOpticalDepthScale);
  #else // DEBUG_SHOW_SHADOW_MAP_TYPE
  color =
    (shadow.rgb + vec3(0.0, 0.0, shadow.a)) *
    vec3(frontDepthScale, meanExtinctionScale, maxOpticalDepthScale);
  #endif // DEBUG_SHOW_SHADOW_MAP_TYPE
  return vec4(color, 1.0);
}
#endif // DEBUG_SHOW_SHADOW_MAP

vec2 henyeyGreenstein(const vec2 g, const float cosTheta) {
  vec2 g2 = g * g;
  // prettier-ignore
  return RECIPROCAL_PI4 *
    ((1.0 - g2) / max(vec2(1e-7), pow(1.0 + g2 - 2.0 * g * cosTheta, vec2(1.5))));
}

#ifdef ACCURATE_PHASE_FUNCTION

float draine(float u, float g, float a) {
  float g2 = g * g;
  // prettier-ignore
  return (1.0 - g2) *
    (1.0 + a * u * u) /
    (4.0 * (1.0 + a * (1.0 + 2.0 * g2) / 3.0) * PI * pow(1.0 + g2 - 2.0 * g * u, 1.5));
}

// Numerically-fitted large particles (d=10) phase function It won't be
// plausible without a more precise multiple scattering.
// Reference: https://research.nvidia.com/labs/rtr/approximate-mie/
float phaseFunction(const float cosTheta, const float attenuation) {
  const float gHG = 0.988176691700256; // exp(-0.0990567/(d-1.67154))
  const float gD = 0.5556712547839497; // exp(-2.20679/(d+3.91029) - 0.428934)
  const float alpha = 21.995520856274638; // exp(3.62489 - 8.29288/(d+5.52825))
  const float weight = 0.4819554318404214; // exp(-0.599085/(d-0.641583)-0.665888)
  return mix(
    henyeyGreenstein(vec2(gHG) * attenuation, cosTheta).x,
    draine(cosTheta, gD * attenuation, alpha),
    weight
  );
}

#else // ACCURATE_PHASE_FUNCTION

float phaseFunction(const float cosTheta, const float attenuation) {
  const vec2 g = scatterAnisotropy;
  const vec2 weights = vec2(1.0 - scatterAnisotropyMix, scatterAnisotropyMix);
  // A similar approximation is described in the Frostbite's paper, where phase
  // angle is attenuated instead of anisotropy.
  return dot(henyeyGreenstein(g * attenuation, cosTheta), weights);
}

#endif // ACCURATE_PHASE_FUNCTION

float phaseFunction(const float cosTheta) {
  return phaseFunction(cosTheta, 1.0);
}

float marchOpticalDepth(
  const vec3 rayOrigin,
  const vec3 rayDirection,
  const int maxIterationCount,
  const float mipLevel,
  const float jitter,
  out float rayDistance
) {
  int iterationCount = int(
    max(0.0, remap(mipLevel, 0.0, 1.0, float(maxIterationCount + 1), 1.0) - jitter)
  );
  if (iterationCount == 0) {
    // Fudge factor to approximate the mean optical depth.
    // TODO: Remove it.
    return 0.5;
  }
  float stepSize = minSecondaryStepSize / float(iterationCount);
  float nextDistance = stepSize * jitter;
  float opticalDepth = 0.0;
  for (int i = 0; i < iterationCount; ++i) {
    rayDistance = nextDistance;
    vec3 position = rayDistance * rayDirection + rayOrigin;
    vec2 uv = getGlobeUv(position);
    float height = length(position) - bottomRadius;
    WeatherSample weather = sampleWeather(uv, height, mipLevel);
    MediaSample media = sampleMedia(weather, position, uv, mipLevel, jitter);
    opticalDepth += media.extinction * stepSize;
    nextDistance += stepSize;
    stepSize *= secondaryStepScale;
  }
  return opticalDepth;
}

float marchOpticalDepth(
  const vec3 rayOrigin,
  const vec3 rayDirection,
  const int maxIterationCount,
  const float mipLevel,
  const float jitter
) {
  float rayDistance;
  return marchOpticalDepth(
    rayOrigin,
    rayDirection,
    maxIterationCount,
    mipLevel,
    jitter,
    rayDistance
  );
}

float approximateMultipleScattering(const float opticalDepth, const float cosTheta) {
  // Multiple scattering approximation
  // See: https://fpsunflower.github.io/ckulla/data/oz_volumes.pdf
  // a: attenuation, b: contribution, c: phase attenuation
  vec3 coeffs = vec3(1.0); // [a, b, c]
  const vec3 attenuation = vec3(0.5, 0.5, 0.5); // Should satisfy a <= b
  float scattering = 0.0;
  float beerLambert;
  #pragma unroll_loop_start
  for (int i = 0; i < 12; ++i) {
    #if UNROLLED_LOOP_INDEX < MULTI_SCATTERING_OCTAVES
    beerLambert = exp(-opticalDepth * coeffs.y);
    scattering += coeffs.x * beerLambert * phaseFunction(cosTheta, coeffs.z);
    coeffs *= attenuation;
    #endif // UNROLLED_LOOP_INDEX < MULTI_SCATTERING_OCTAVES
  }
  #pragma unroll_loop_end
  return scattering;
}

// TODO: Construct spherical harmonics of degree 2 using 2 sample points
// positioned near the horizon occlusion points on the sun direction plane.
vec3 getGroundSunSkyIrradiance(
  const vec3 position,
  const vec3 surfaceNormal,
  const float height,
  out vec3 skyIrradiance
) {
  #ifdef ACCURATE_SUN_SKY_LIGHT
  return GetSunAndSkyIrradiance(
    (position - surfaceNormal * height) * METER_TO_LENGTH_UNIT,
    surfaceNormal,
    sunDirection,
    skyIrradiance
  );
  #else // ACCURATE_SUN_SKY_LIGHT
  skyIrradiance = vGroundIrradiance.sky;
  return vGroundIrradiance.sun;
  #endif // ACCURATE_SUN_SKY_LIGHT
}

vec3 getCloudsSunSkyIrradiance(const vec3 position, const float height, out vec3 skyIrradiance) {
  #ifdef ACCURATE_SUN_SKY_LIGHT
  return GetSunAndSkyScalarIrradiance(position * METER_TO_LENGTH_UNIT, sunDirection, skyIrradiance);
  #else // ACCURATE_SUN_SKY_LIGHT
  float alpha = remapClamped(height, minHeight, maxHeight);
  skyIrradiance = mix(vCloudsIrradiance.minSky, vCloudsIrradiance.maxSky, alpha);
  return mix(vCloudsIrradiance.minSun, vCloudsIrradiance.maxSun, alpha);
  #endif // ACCURATE_SUN_SKY_LIGHT
}

#ifdef GROUND_BOUNCE
vec3 approximateRadianceFromGround(
  const vec3 position,
  const vec3 surfaceNormal,
  const float height,
  const float mipLevel,
  const float jitter
) {
  float opticalDepthToGround = marchOpticalDepth(
    position,
    -surfaceNormal,
    maxIterationCountToGround,
    mipLevel,
    jitter
  );
  vec3 skyIrradiance;
  vec3 sunIrradiance = getGroundSunSkyIrradiance(position, surfaceNormal, height, skyIrradiance);
  const float groundAlbedo = 0.3;
  vec3 groundIrradiance = skyIrradiance + (1.0 - coverage) * sunIrradiance;
  vec3 bouncedRadiance = groundAlbedo * RECIPROCAL_PI * groundIrradiance;
  return bouncedRadiance * exp(-opticalDepthToGround);
}
#endif // GROUND_BOUNCE

vec4 marchClouds(
  const vec3 rayOrigin,
  const vec3 rayDirection,
  const vec2 rayNearFar,
  const float cosTheta,
  const float jitter,
  const float rayStartTexelsPerPixel,
  out float frontDepth,
  out ivec3 sampleCount
) {
  vec3 radianceIntegral = vec3(0.0);
  float transmittanceIntegral = 1.0;
  float weightedDistanceSum = 0.0;
  float transmittanceSum = 0.0;

  float maxRayDistance = rayNearFar.y - rayNearFar.x;
  float stepSize = minStepSize + (perspectiveStepScale - 1.0) * rayNearFar.x;
  // I don't understand why spatial aliasing remains unless doubling the jitter.
  float rayDistance = stepSize * jitter * 2.0;

  for (int i = 0; i < maxIterationCount; ++i) {
    if (rayDistance > maxRayDistance) {
      break; // Termination
    }

    vec3 position = rayDistance * rayDirection + rayOrigin;
    float height = length(position) - bottomRadius;
    float mipLevel = log2(max(1.0, rayStartTexelsPerPixel + rayDistance * 1e-5));

    #if !defined(DEBUG_MARCH_INTERVALS)
    if (insideLayerIntervals(height)) {
      stepSize *= perspectiveStepScale;
      rayDistance += mix(stepSize, maxStepSize, min(1.0, mipLevel));
      continue;
    }
    #endif // !defined(DEBUG_MARCH_INTERVALS)

    // Sample rough weather.
    vec2 uv = getGlobeUv(position);
    WeatherSample weather = sampleWeather(uv, height, mipLevel);

    #ifdef DEBUG_SHOW_SAMPLE_COUNT
    ++sampleCount.x;
    #endif // DEBUG_SHOW_SAMPLE_COUNT

    if (!any(greaterThan(weather.density, vec4(minDensity)))) {
      // Step longer in empty space.
      // TODO: This produces banding artifacts.
      // Possible improvement: Binary search refinement
      stepSize *= perspectiveStepScale;
      rayDistance += mix(stepSize, maxStepSize, min(1.0, mipLevel));
      continue;
    }

    // Sample detailed participating media.
    MediaSample media = sampleMedia(weather, position, uv, mipLevel, jitter, sampleCount);

    if (media.extinction > minExtinction) {
      vec3 skyIrradiance;
      vec3 sunIrradiance = getCloudsSunSkyIrradiance(position, height, skyIrradiance);
      vec3 surfaceNormal = normalize(position);

      // March optical depth to the sun for finer details, which BSM lacks.
      float sunRayDistance = 0.0;
      float opticalDepth = marchOpticalDepth(
        position,
        sunDirection,
        maxIterationCountToSun,
        mipLevel,
        jitter,
        sunRayDistance
      );

      if (height < shadowTopHeight) {
        // Obtain the optical depth from BSM at the ray position.
        opticalDepth += sampleShadowOpticalDepth(
          position,
          // Take account of only positions further than the marched ray
          // distance.
          sunRayDistance,
          // Apply PCF only when the sun is close to the horizon.
          maxShadowFilterRadius * remapClamped(dot(sunDirection, surfaceNormal), 0.1, 0.0),
          jitter
        );
      }

      vec3 radiance = sunIrradiance * approximateMultipleScattering(opticalDepth, cosTheta);

      #ifdef GROUND_BOUNCE
      // Fudge factor for the irradiance from ground.
      if (height < shadowTopHeight && mipLevel < 0.5) {
        vec3 groundRadiance = approximateRadianceFromGround(
          position,
          surfaceNormal,
          height,
          mipLevel,
          jitter
        );
        radiance += groundRadiance * RECIPROCAL_PI4 * groundBounceScale;
      }
      #endif // GROUND_BOUNCE

      // Crude approximation of sky gradient. Better than none in the shadows.
      float skyGradient = dot(weather.heightFraction * 0.5 + 0.5, media.weight);
      radiance += skyIrradiance * RECIPROCAL_PI4 * skyGradient * skyLightScale;

      // Finally multiply by scattering.
      radiance *= media.scattering;

      #ifdef POWDER
      radiance *= 1.0 - powderScale * exp(-media.extinction * powderExponent);
      #endif // POWDER

      #ifdef DEBUG_SHOW_CASCADES
      if (height < shadowTopHeight) {
        radiance = 1e-3 * getFadedCascadeColor(position, jitter);
      }
      #endif // DEBUG_SHOW_CASCADES

      // Energy-conserving analytical integration of scattered light
      // See 5.6.3 in https://media.contentapi.ea.com/content/dam/eacom/frostbite/files/s2016-pbs-frostbite-sky-clouds-new.pdf
      float transmittance = exp(-media.extinction * stepSize);
      float clampedExtinction = max(media.extinction, 1e-7);
      vec3 scatteringIntegral = (radiance - radiance * transmittance) / clampedExtinction;
      radianceIntegral += transmittanceIntegral * scatteringIntegral;
      transmittanceIntegral *= transmittance;

      // Aerial perspective affecting clouds
      // See 5.9.1 in https://media.contentapi.ea.com/content/dam/eacom/frostbite/files/s2016-pbs-frostbite-sky-clouds-new.pdf
      weightedDistanceSum += rayDistance * transmittanceIntegral;
      transmittanceSum += transmittanceIntegral;
    }

    if (transmittanceIntegral <= minTransmittance) {
      break; // Early termination
    }

    // Take a shorter step because we've already hit the clouds.
    stepSize *= perspectiveStepScale;
    rayDistance += stepSize;
  }

  // The final product of 5.9.1 and we'll evaluate this in aerial perspective.
  frontDepth = transmittanceSum > 0.0 ? weightedDistanceSum / transmittanceSum : -1.0;

  return vec4(radianceIntegral, remapClamped(transmittanceIntegral, 1.0, minTransmittance));
}

#ifdef SHADOW_LENGTH

float marchShadowLength(
  const vec3 rayOrigin,
  const vec3 rayDirection,
  const vec2 rayNearFar,
  const float jitter
) {
  float shadowLength = 0.0;
  float maxRayDistance = rayNearFar.y - rayNearFar.x;
  float stepSize = minShadowLengthStepSize;
  float rayDistance = stepSize * jitter;
  const float attenuationFactor = 1.0 - 5e-4;
  float attenuation = 1.0;

  // TODO: This march is closed, and sample resolution can be much lower.
  // Refining the termination by binary search will make it much more efficient.
  for (int i = 0; i < maxShadowLengthIterationCount; ++i) {
    if (rayDistance > maxRayDistance) {
      break; // Termination
    }
    vec3 position = rayDistance * rayDirection + rayOrigin;
    float opticalDepth = sampleShadowOpticalDepth(position, 0.0, 0.0, jitter);
    shadowLength += (1.0 - exp(-opticalDepth)) * stepSize * attenuation;
    stepSize *= perspectiveStepScale;
    rayDistance += stepSize;
  }
  return shadowLength;
}

#endif // SHADOW_LENGTH

#ifdef HAZE

vec4 approximateHaze(
  const vec3 rayOrigin,
  const vec3 rayDirection,
  const float maxRayDistance,
  const float cosTheta,
  const float shadowLength
) {
  float modulation = remapClamped(coverage, 0.2, 0.4);
  if (cameraHeight * modulation < 0.0) {
    return vec4(0.0);
  }
  float density = modulation * hazeDensityScale * exp(-cameraHeight * hazeExponent);
  if (density < 1e-7) {
    return vec4(0.0); // Prevent artifact in views from space
  }

  // Blend two normals by the difference in angle so that normal near the
  // ground becomes that of the origin, and in the sky that of the horizon.
  vec3 normalAtOrigin = normalize(rayOrigin);
  vec3 normalAtHorizon = (rayOrigin - dot(rayOrigin, rayDirection) * rayDirection) / bottomRadius;
  float alpha = remapClamped(dot(normalAtOrigin, normalAtHorizon), 0.9, 1.0);
  vec3 normal = mix(normalAtOrigin, normalAtHorizon, alpha);

  // Analytical optical depth where density exponentially decreases with height.
  // Based on: https://iquilezles.org/articles/fog/
  float angle = max(dot(normal, rayDirection), 1e-5);
  float exponent = angle * hazeExponent;
  float linearTerm = density / hazeExponent / angle;

  // Derive the optical depths separately for with and without shadow length.
  float expTerm = 1.0 - exp(-maxRayDistance * exponent);
  float shadowExpTerm = 1.0 - exp(-min(maxRayDistance, shadowLength) * exponent);
  float opticalDepth = expTerm * linearTerm;
  float shadowOpticalDepth = max((expTerm - shadowExpTerm) * linearTerm, 0.0);
  float transmittance = saturate(1.0 - exp(-opticalDepth));
  float shadowTransmittance = saturate(1.0 - exp(-shadowOpticalDepth));

  vec3 skyIrradiance = vGroundIrradiance.sky;
  vec3 sunIrradiance = vGroundIrradiance.sun;
  vec3 inscatter = sunIrradiance * phaseFunction(cosTheta) * shadowTransmittance;
  inscatter += skyIrradiance * RECIPROCAL_PI4 * skyLightScale * transmittance;
  inscatter *= hazeScatteringCoefficient / (hazeAbsorptionCoefficient + hazeScatteringCoefficient);
  return vec4(inscatter, transmittance);
}

#endif // HAZE

void applyAerialPerspective(
  const vec3 cameraPosition,
  const vec3 frontPosition,
  const float shadowLength,
  inout vec4 color
) {
  vec3 transmittance;
  vec3 inscatter = GetSkyRadianceToPoint(
    cameraPosition * METER_TO_LENGTH_UNIT,
    frontPosition * METER_TO_LENGTH_UNIT,
    shadowLength * METER_TO_LENGTH_UNIT,
    sunDirection,
    transmittance
  );
  color.rgb = color.rgb * transmittance + inscatter * color.a;
}

bool rayIntersectsGround(const vec3 cameraPosition, const vec3 rayDirection) {
  float r = length(cameraPosition);
  float mu = dot(cameraPosition, rayDirection) / r;
  return mu < 0.0 && r * r * (mu * mu - 1.0) + bottomRadius * bottomRadius >= 0.0;
}

struct IntersectionResult {
  bool ground;
  vec4 first;
  vec4 second;
};

IntersectionResult getIntersections(const vec3 cameraPosition, const vec3 rayDirection) {
  IntersectionResult intersections;
  intersections.ground = rayIntersectsGround(cameraPosition, rayDirection);
  raySphereIntersections(
    cameraPosition,
    rayDirection,
    bottomRadius + vec4(0.0, minHeight, maxHeight, shadowTopHeight),
    intersections.first,
    intersections.second
  );
  return intersections;
}

vec2 getRayNearFar(const IntersectionResult intersections) {
  vec2 nearFar;
  if (cameraHeight < minHeight) {
    // View below the clouds
    if (intersections.ground) {
      nearFar = vec2(-1.0); // No clouds to the ground
    } else {
      nearFar = vec2(intersections.second.y, intersections.second.z);
      nearFar.y = min(nearFar.y, maxRayDistance);
    }
  } else if (cameraHeight < maxHeight) {
    // View inside the total cloud layer
    if (intersections.ground) {
      nearFar = vec2(cameraNear, intersections.first.y);
    } else {
      nearFar = vec2(cameraNear, intersections.second.z);
    }
  } else {
    // View above the clouds
    nearFar = vec2(intersections.first.z, intersections.second.z);
    if (intersections.ground) {
      // Clamp the ray at the min height.
      nearFar.y = intersections.first.y;
    }
  }
  return nearFar;
}

#ifdef SHADOW_LENGTH
vec2 getShadowRayNearFar(const IntersectionResult intersections) {
  vec2 nearFar;
  if (cameraHeight < shadowTopHeight) {
    if (intersections.ground) {
      nearFar = vec2(cameraNear, intersections.first.x);
    } else {
      nearFar = vec2(cameraNear, intersections.second.w);
    }
  } else {
    nearFar = vec2(intersections.first.w, intersections.second.w);
    if (intersections.ground) {
      // Clamp the ray at the ground.
      nearFar.y = intersections.first.x;
    }
  }
  nearFar.y = min(nearFar.y, maxShadowLengthRayDistance);
  return nearFar;
}
#endif // SHADOW_LENGTH

#ifdef HAZE
vec2 getHazeRayNearFar(const IntersectionResult intersections) {
  vec2 nearFar;
  if (cameraHeight < maxHeight) {
    if (intersections.ground) {
      nearFar = vec2(cameraNear, intersections.first.x);
    } else {
      nearFar = vec2(cameraNear, intersections.second.z);
    }
  } else {
    nearFar = vec2(cameraNear, intersections.second.z);
    if (intersections.ground) {
      // Clamp the ray at the ground.
      nearFar.y = intersections.first.x;
    }
  }
  return nearFar;
}
#endif // HAZE

float getRayDistanceToScene(const vec3 rayDirection, out float viewZ) {
  float depth = readDepthValue(depthBuffer, vUv * targetUvScale + temporalJitter);
  if (depth < 1.0 - 1e-7) {
    depth = reverseLogDepth(depth, cameraNear, cameraFar);
    viewZ = getViewZ(depth);
    return -viewZ / dot(rayDirection, vCameraDirection);
  }
  viewZ = 0.0;
  return 0.0;
}

void main() {
  #ifdef DEBUG_SHOW_SHADOW_MAP
  outputColor = getCascadedShadowMaps(vUv);
  outputDepthVelocity = vec3(0.0);
  #ifdef SHADOW_LENGTH
  outputShadowLength = 0.0;
  #endif // SHADOW_LENGTH
  return;
  #endif // DEBUG_SHOW_SHADOW_MAP

  vec3 cameraPosition = vCameraPosition + altitudeCorrection;
  vec3 rayDirection = normalize(vRayDirection);
  float cosTheta = dot(sunDirection, rayDirection);

  IntersectionResult intersections = getIntersections(cameraPosition, rayDirection);
  vec2 rayNearFar = getRayNearFar(intersections);
  #ifdef SHADOW_LENGTH
  vec2 shadowRayNearFar = getShadowRayNearFar(intersections);
  #endif // SHADOW_LENGTH
  #ifdef HAZE
  vec2 hazeRayNearFar = getHazeRayNearFar(intersections);
  #endif // HAZE

  float sceneViewZ;
  float rayDistanceToScene = getRayDistanceToScene(rayDirection, sceneViewZ);
  if (rayDistanceToScene > 0.0) {
    rayNearFar.y = min(rayNearFar.y, rayDistanceToScene);
    #ifdef SHADOW_LENGTH
    shadowRayNearFar.y = min(shadowRayNearFar.y, rayDistanceToScene);
    #endif // SHADOW_LENGTH
    #ifdef HAZE
    hazeRayNearFar.y = min(hazeRayNearFar.y, rayDistanceToScene);
    #endif // HAZE
  }

  bool intersectsGround = any(lessThan(rayNearFar, vec2(0.0)));
  bool intersectsScene = rayNearFar.y < rayNearFar.x;

  float stbn = getSTBN();

  vec4 color = vec4(0.0);
  float frontDepth = rayNearFar.y;
  vec3 depthVelocity = vec3(0.0);
  float shadowLength = 0.0;
  bool hitClouds = false;

  if (!intersectsGround && !intersectsScene) {
    vec3 rayOrigin = rayNearFar.x * rayDirection + cameraPosition;

    vec2 globeUv = getGlobeUv(rayOrigin);
    #ifdef DEBUG_SHOW_UV
    outputColor = vec4(vec3(checker(globeUv, localWeatherRepeat + localWeatherOffset)), 1.0);
    outputDepthVelocity = vec3(0.0);
    #ifdef SHADOW_LENGTH
    outputShadowLength = 0.0;
    #endif // SHADOW_LENGTH
    return;
    #endif // DEBUG_SHOW_UV

    float mipLevel = getMipLevel(globeUv * localWeatherRepeat) * mipLevelScale;
    mipLevel = mix(0.0, mipLevel, min(1.0, 0.2 * cameraHeight / maxHeight));

    float marchedFrontDepth;
    ivec3 sampleCount = ivec3(0);
    color = marchClouds(
      rayOrigin,
      rayDirection,
      rayNearFar,
      cosTheta,
      stbn,
      pow(2.0, mipLevel),
      marchedFrontDepth,
      sampleCount
    );

    #ifdef DEBUG_SHOW_SAMPLE_COUNT
    outputColor = vec4(vec3(sampleCount) / vec3(500.0, 5.0, 5.0), 1.0);
    outputDepthVelocity = vec3(0.0);
    #ifdef SHADOW_LENGTH
    outputShadowLength = 0.0;
    #endif // SHADOW_LENGTH
    return;
    #endif // DEBUG_SHOW_SAMPLE_COUNT

    // Front depth will be -1.0 when no samples are accumulated.
    hitClouds = marchedFrontDepth >= 0.0;
    if (hitClouds) {
      frontDepth = rayNearFar.x + marchedFrontDepth;

      #ifdef SHADOW_LENGTH
      // Clamp the shadow length ray at the clouds.
      shadowRayNearFar.y = mix(
        shadowRayNearFar.y,
        min(frontDepth, shadowRayNearFar.y),
        color.a // Interpolate by the alpha for smoother edges.
      );

      // Shadow length must be computed before applying aerial perspective.
      if (all(greaterThanEqual(shadowRayNearFar, vec2(0.0)))) {
        shadowLength = marchShadowLength(
          shadowRayNearFar.x * rayDirection + cameraPosition,
          rayDirection,
          shadowRayNearFar,
          stbn
        );
      }
      #endif // SHADOW_LENGTH

      #ifdef HAZE
      // Clamp the haze ray at the clouds.
      hazeRayNearFar.y = mix(
        hazeRayNearFar.y,
        min(frontDepth, hazeRayNearFar.y),
        color.a // Interpolate by the alpha for smoother edges.
      );
      #endif // HAZE

      // Apply aerial perspective.
      vec3 frontPosition = cameraPosition + frontDepth * rayDirection;
      applyAerialPerspective(cameraPosition, frontPosition, shadowLength, color);

      // Velocity for temporal resolution.
      vec3 frontPositionWorld = ecefToWorld(frontPosition);
      vec4 prevClip = reprojectionMatrix * vec4(frontPositionWorld, 1.0);
      prevClip /= prevClip.w;
      vec2 prevUv = prevClip.xy * 0.5 + 0.5;
      vec2 velocity = vUv - prevUv;
      depthVelocity = vec3(frontDepth, velocity);
    }
  }

  if (!hitClouds) {
    #ifdef SHADOW_LENGTH
    if (all(greaterThanEqual(shadowRayNearFar, vec2(0.0)))) {
      shadowLength = marchShadowLength(
        shadowRayNearFar.x * rayDirection + cameraPosition,
        rayDirection,
        shadowRayNearFar,
        stbn
      );
    }
    #endif // SHADOW_LENGTH

    // Velocity for temporal resolution. Here reproject in the view space for
    // greatly reducing the precision errors.
    frontDepth = sceneViewZ < 0.0 ? -sceneViewZ : cameraFar;
    vec3 frontView = vViewPosition * frontDepth;
    vec4 prevClip = viewReprojectionMatrix * vec4(frontView, 1.0);
    prevClip /= prevClip.w;
    vec2 prevUv = prevClip.xy * 0.5 + 0.5;
    vec2 velocity = vUv - prevUv;
    depthVelocity = vec3(frontDepth, velocity);
  }

  #ifdef DEBUG_SHOW_FRONT_DEPTH
  outputColor = vec4(turbo(frontDepth / maxRayDistance), 1.0);
  outputDepthVelocity = vec3(0.0);
  #ifdef SHADOW_LENGTH
  outputShadowLength = 0.0;
  #endif // SHADOW_LENGTH
  return;
  #endif // DEBUG_SHOW_FRONT_DEPTH

  #ifdef HAZE
  vec4 haze = approximateHaze(
    cameraNear * rayDirection + cameraPosition,
    rayDirection,
    hazeRayNearFar.y - hazeRayNearFar.x,
    cosTheta,
    shadowLength
  );
  color.rgb = mix(color.rgb, haze.rgb, haze.a);
  color.a = color.a * (1.0 - haze.a) + haze.a;
  #endif // HAZE

  outputColor = color;
  outputDepthVelocity = depthVelocity;
  #ifdef SHADOW_LENGTH
  outputShadowLength = shadowLength * METER_TO_LENGTH_UNIT;
  #endif // SHADOW_LENGTH
}
`,io=`float getSTBN() {
  ivec3 size = textureSize(stbnTexture, 0);
  vec3 scale = 1.0 / vec3(size);
  return texture(stbnTexture, vec3(gl_FragCoord.xy, float(frame % size.z)) * scale).r;
}

// Straightforward spherical mapping
vec2 getSphericalUv(const vec3 position) {
  vec2 st = normalize(position.yx);
  float phi = atan(st.x, st.y);
  float theta = asin(normalize(position).z);
  return vec2(phi * RECIPROCAL_PI2 + 0.5, theta * RECIPROCAL_PI + 0.5);
}

vec2 getCubeSphereUv(const vec3 position) {
  // Cube-sphere relaxation by: http://mathproofs.blogspot.com/2005/07/mapping-cube-to-sphere.html
  // TODO: Tile and fix seams.
  // Possible improvements:
  // https://iquilezles.org/articles/texturerepetition/
  // https://gamedev.stackexchange.com/questions/184388/fragment-shader-map-dot-texture-repeatedly-over-the-sphere
  // https://github.com/mmikk/hextile-demo

  vec3 n = normalize(position);
  vec3 f = abs(n);
  vec3 c = n / max(f.x, max(f.y, f.z));
  vec2 m;
  if (all(greaterThan(f.yy, f.xz))) {
    m = c.y > 0.0 ? vec2(-n.x, n.z) : n.xz;
  } else if (all(greaterThan(f.xx, f.yz))) {
    m = c.x > 0.0 ? n.yz : vec2(-n.y, n.z);
  } else {
    m = c.z > 0.0 ? n.xy : vec2(n.x, -n.y);
  }

  vec2 m2 = m * m;
  float q = dot(m2.xy, vec2(-2.0, 2.0)) - 3.0;
  float q2 = q * q;
  vec2 uv;
  uv.x = sqrt(1.5 + m2.x - m2.y - 0.5 * sqrt(-24.0 * m2.x + q2)) * (m.x > 0.0 ? 1.0 : -1.0);
  uv.y = sqrt(6.0 / (3.0 - uv.x * uv.x)) * m.y;
  return uv * 0.5 + 0.5;
}

vec2 getGlobeUv(const vec3 position) {
  return getCubeSphereUv(position);
}

float getMipLevel(const vec2 uv) {
  const float mipLevelScale = 0.1;
  vec2 coord = uv * resolution;
  vec2 ddx = dFdx(coord);
  vec2 ddy = dFdy(coord);
  float deltaMaxSqr = max(dot(ddx, ddx), dot(ddy, ddy)) * mipLevelScale;
  return max(0.0, 0.5 * log2(max(1.0, deltaMaxSqr)));
}

bool insideLayerIntervals(const float height) {
  bvec3 gt = greaterThan(vec3(height), minIntervalHeights);
  bvec3 lt = lessThan(vec3(height), maxIntervalHeights);
  return any(bvec3(gt.x && lt.x, gt.y && lt.y, gt.z && lt.z));
}

struct WeatherSample {
  vec4 heightFraction; // Normalized height of each layer
  vec4 density;
};

vec4 shapeAlteringFunction(const vec4 heightFraction, const vec4 bias) {
  // Apply a semi-circle transform to round the clouds towards the top.
  vec4 biased = pow(heightFraction, bias);
  vec4 x = clamp(biased * 2.0 - 1.0, -1.0, 1.0);
  return 1.0 - x * x;
}

WeatherSample sampleWeather(const vec2 uv, const float height, const float mipLevel) {
  WeatherSample weather;
  weather.heightFraction = remapClamped(vec4(height), minLayerHeights, maxLayerHeights);

  vec4 localWeather = pow(
    textureLod(
      localWeatherTexture,
      uv * localWeatherRepeat + localWeatherOffset,
      mipLevel
    ).LOCAL_WEATHER_CHANNELS,
    weatherExponents
  );
  #ifdef SHADOW
  localWeather *= shadowLayerMask;
  #endif // SHADOW

  vec4 heightScale = shapeAlteringFunction(weather.heightFraction, shapeAlteringBiases);

  // Modulation to control weather by coverage parameter.
  // Reference: https://github.com/Prograda/Skybolt/blob/master/Assets/Core/Shaders/Clouds.h#L63
  vec4 factor = 1.0 - coverage * heightScale;
  weather.density = remapClamped(
    mix(localWeather, vec4(1.0), coverageFilterWidths),
    factor,
    factor + coverageFilterWidths
  );

  return weather;
}

vec4 getLayerDensity(const vec4 heightFraction) {
  // prettier-ignore
  return densityProfile.expTerms * exp(densityProfile.exponents * heightFraction) +
    densityProfile.linearTerms * heightFraction +
    densityProfile.constantTerms;
}

struct MediaSample {
  float density;
  vec4 weight;
  float scattering;
  float extinction;
};

MediaSample sampleMedia(
  const WeatherSample weather,
  const vec3 position,
  const vec2 uv,
  const float mipLevel,
  const float jitter,
  out ivec3 sampleCount
) {
  vec4 density = weather.density;

  // TODO: Define in physical length.
  vec3 surfaceNormal = normalize(position);
  float localWeatherSpeed = length(localWeatherOffset);
  vec3 evolution = -surfaceNormal * localWeatherSpeed * 2e4;

  vec3 turbulence = vec3(0.0);
  #ifdef TURBULENCE
  vec2 turbulenceUv = uv * localWeatherRepeat * turbulenceRepeat;
  turbulence =
    turbulenceDisplacement *
    (texture(turbulenceTexture, turbulenceUv).rgb * 2.0 - 1.0) *
    dot(density, remapClamped(weather.heightFraction, vec4(0.3), vec4(0.0)));
  #endif // TURBULENCE

  vec3 shapePosition = (position + evolution + turbulence) * shapeRepeat + shapeOffset;
  float shape = texture(shapeTexture, shapePosition).r;
  density = remapClamped(density, vec4(1.0 - shape) * shapeAmounts, vec4(1.0));

  #ifdef DEBUG_SHOW_SAMPLE_COUNT
  ++sampleCount.y;
  #endif // DEBUG_SHOW_SAMPLE_COUNT

  #ifdef SHAPE_DETAIL
  if (mipLevel * 0.5 + (jitter - 0.5) * 0.5 < 0.5) {
    vec3 detailPosition = (position + turbulence) * shapeDetailRepeat + shapeDetailOffset;
    float detail = texture(shapeDetailTexture, detailPosition).r;
    // Fluffy at the top and whippy at the bottom.
    vec4 modifier = mix(
      vec4(pow(detail, 6.0)),
      vec4(1.0 - detail),
      remapClamped(weather.heightFraction, vec4(0.2), vec4(0.4))
    );
    modifier = mix(vec4(0.0), modifier, shapeDetailAmounts);
    density = remapClamped(density * 2.0, vec4(modifier * 0.5), vec4(1.0));

    #ifdef DEBUG_SHOW_SAMPLE_COUNT
    ++sampleCount.z;
    #endif // DEBUG_SHOW_SAMPLE_COUNT
  }
  #endif // SHAPE_DETAIL

  // Apply the density profiles.
  density = saturate(density * densityScales * getLayerDensity(weather.heightFraction));

  MediaSample media;
  float densitySum = density.x + density.y + density.z + density.w;
  media.weight = density / densitySum;
  media.scattering = densitySum * scatteringCoefficient;
  media.extinction = densitySum * absorptionCoefficient + media.scattering;
  return media;
}

MediaSample sampleMedia(
  const WeatherSample weather,
  const vec3 position,
  const vec2 uv,
  const float mipLevel,
  const float jitter
) {
  ivec3 sampleCount;
  return sampleMedia(weather, position, uv, mipLevel, jitter, sampleCount);
}
`,bh=`precision highp float;
precision highp sampler3D;

#include "atmosphere/bruneton/definitions"

uniform AtmosphereParameters ATMOSPHERE;
uniform vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
uniform vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;

uniform sampler2D transmittance_texture;
uniform sampler3D scattering_texture;
uniform sampler2D irradiance_texture;
uniform sampler3D single_mie_scattering_texture;
uniform sampler3D higher_order_scattering_texture;

#include "atmosphere/bruneton/common"
#include "atmosphere/bruneton/runtime"

#include "types"

uniform mat4 inverseProjectionMatrix;
uniform mat4 inverseViewMatrix;
uniform vec3 cameraPosition;
uniform mat4 worldToECEFMatrix;
uniform vec3 altitudeCorrection;

// Atmosphere
uniform float bottomRadius;
uniform vec3 sunDirection;

// Cloud layers
uniform float minHeight;
uniform float maxHeight;

layout(location = 0) in vec3 position;

out vec2 vUv;
out vec3 vCameraPosition;
out vec3 vCameraDirection; // Direction to the center of screen
out vec3 vRayDirection; // Direction to the texel
out vec3 vViewPosition;

out GroundIrradiance vGroundIrradiance;
out CloudsIrradiance vCloudsIrradiance;

void sampleSunSkyIrradiance(const vec3 positionECEF) {
  vGroundIrradiance.sun = GetSunAndSkyScalarIrradiance(
    positionECEF * METER_TO_LENGTH_UNIT,
    sunDirection,
    vGroundIrradiance.sky
  );

  vec3 surfaceNormal = normalize(positionECEF);
  vec2 radii = (bottomRadius + vec2(minHeight, maxHeight)) * METER_TO_LENGTH_UNIT;
  vCloudsIrradiance.minSun = GetSunAndSkyScalarIrradiance(
    surfaceNormal * radii.x,
    sunDirection,
    vCloudsIrradiance.minSky
  );
  vCloudsIrradiance.maxSun = GetSunAndSkyScalarIrradiance(
    surfaceNormal * radii.y,
    sunDirection,
    vCloudsIrradiance.maxSky
  );
}

void main() {
  vUv = position.xy * 0.5 + 0.5;

  vec3 viewPosition = (inverseProjectionMatrix * vec4(position, 1.0)).xyz;
  vec3 worldDirection = (inverseViewMatrix * vec4(viewPosition.xyz, 0.0)).xyz;
  vec3 cameraDirection = normalize((inverseViewMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
  vCameraPosition = (worldToECEFMatrix * vec4(cameraPosition, 1.0)).xyz;
  vCameraDirection = (worldToECEFMatrix * vec4(cameraDirection, 0.0)).xyz;
  vRayDirection = (worldToECEFMatrix * vec4(worldDirection, 0.0)).xyz;
  vViewPosition = viewPosition;

  sampleSunSkyIrradiance(vCameraPosition + altitudeCorrection);

  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`,no=`uniform vec2 resolution;
uniform int frame;
uniform sampler3D stbnTexture;

// Atmosphere
uniform float bottomRadius;
uniform mat4 worldToECEFMatrix;
uniform mat4 ecefToWorldMatrix;
uniform vec3 altitudeCorrection;
uniform vec3 sunDirection;

// Participating medium
uniform float scatteringCoefficient;
uniform float absorptionCoefficient;

// Primary raymarch
uniform float minDensity;
uniform float minExtinction;
uniform float minTransmittance;

// Shape and weather
uniform sampler2D localWeatherTexture;
uniform vec2 localWeatherRepeat;
uniform vec2 localWeatherOffset;
uniform float coverage;
uniform sampler3D shapeTexture;
uniform vec3 shapeRepeat;
uniform vec3 shapeOffset;

#ifdef SHAPE_DETAIL
uniform sampler3D shapeDetailTexture;
uniform vec3 shapeDetailRepeat;
uniform vec3 shapeDetailOffset;
#endif // SHAPE_DETAIL

#ifdef TURBULENCE
uniform sampler2D turbulenceTexture;
uniform vec2 turbulenceRepeat;
uniform float turbulenceDisplacement;
#endif // TURBULENCE

// Haze
#ifdef HAZE
uniform float hazeDensityScale;
uniform float hazeExponent;
uniform float hazeScatteringCoefficient;
uniform float hazeAbsorptionCoefficient;
#endif // HAZE

// Cloud layers
uniform vec4 minLayerHeights;
uniform vec4 maxLayerHeights;
uniform vec3 minIntervalHeights;
uniform vec3 maxIntervalHeights;
uniform vec4 densityScales;
uniform vec4 shapeAmounts;
uniform vec4 shapeDetailAmounts;
uniform vec4 weatherExponents;
uniform vec4 shapeAlteringBiases;
uniform vec4 coverageFilterWidths;
uniform float minHeight;
uniform float maxHeight;
uniform float shadowTopHeight;
uniform float shadowBottomHeight;
uniform vec4 shadowLayerMask;
uniform CloudDensityProfile densityProfile;
`,Xn=`struct GroundIrradiance {
  vec3 sun;
  vec3 sky;
};

struct CloudsIrradiance {
  vec3 minSun;
  vec3 minSky;
  vec3 maxSun;
  vec3 maxSky;
};

struct CloudDensityProfile {
  vec4 expTerms;
  vec4 exponents;
  vec4 linearTerms;
  vec4 constantTerms;
};
`,Oh=Object.defineProperty,Me=(r,e,t,n)=>{for(var a=void 0,s=r.length-1,c;s>=0;s--)(c=r[s])&&(a=c(e,t,a)||a);return a&&Oh(e,t,a),a},Uh=new ae,Lh=new it,xe=class extends mt{constructor({parameterUniforms:e,layerUniforms:t,atmosphereUniforms:n},a=Ot.DEFAULT){super({name:"CloudsMaterial",glslVersion:Fi,vertexShader:ze(bh,{atmosphere:{bruneton:{common:Fn,definitions:Hn,runtime:Bn}},types:Xn}),fragmentShader:bt(ze(Nh,{core:{depth:Ii,math:jt,turbo:Mn,generators:Ts,raySphereIntersection:qt,cascadedShadowMaps:Ri,interleavedGradientNoise:_i,vogelDisk:Mi},atmosphere:{bruneton:{common:Fn,definitions:Hn,runtime:Bn}},types:Xn,parameters:no,clouds:io})),uniforms:{...e,...t,...n,depthBuffer:new x(null),viewMatrix:new x(new de),inverseProjectionMatrix:new x(new de),inverseViewMatrix:new x(new de),reprojectionMatrix:new x(new de),viewReprojectionMatrix:new x(new de),resolution:new x(new se),cameraNear:new x(0),cameraFar:new x(0),cameraHeight:new x(0),frame:new x(0),temporalJitter:new x(new se),targetUvScale:new x(new se),mipLevelScale:new x(1),stbnTexture:new x(null),skyLightScale:new x(1),groundBounceScale:new x(1),powderScale:new x(.8),powderExponent:new x(150),maxIterationCount:new x(B.clouds.maxIterationCount),minStepSize:new x(B.clouds.minStepSize),maxStepSize:new x(B.clouds.maxStepSize),maxRayDistance:new x(B.clouds.maxRayDistance),perspectiveStepScale:new x(B.clouds.perspectiveStepScale),minDensity:new x(B.clouds.minDensity),minExtinction:new x(B.clouds.minExtinction),minTransmittance:new x(B.clouds.minTransmittance),maxIterationCountToSun:new x(B.clouds.maxIterationCountToSun),maxIterationCountToGround:new x(B.clouds.maxIterationCountToGround),minSecondaryStepSize:new x(B.clouds.minSecondaryStepSize),secondaryStepScale:new x(B.clouds.secondaryStepScale),shadowBuffer:new x(null),shadowTexelSize:new x(new se),shadowIntervals:new x(Array.from({length:4},()=>new se)),shadowMatrices:new x(Array.from({length:4},()=>new de)),shadowFar:new x(0),maxShadowFilterRadius:new x(6),shadowLayerMask:new x(new _e().setScalar(1)),maxShadowLengthIterationCount:new x(B.clouds.maxShadowLengthIterationCount),minShadowLengthStepSize:new x(B.clouds.minShadowLengthStepSize),maxShadowLengthRayDistance:new x(B.clouds.maxShadowLengthRayDistance),hazeDensityScale:new x(3e-5),hazeExponent:new x(.001),hazeScatteringCoefficient:new x(.9),hazeAbsorptionCoefficient:new x(.5)}},a),this.temporalUpscale=!0,this.depthPacking=0,this.localWeatherChannels="rgba",this.shapeDetail=B.shapeDetail,this.turbulence=B.turbulence,this.shadowLength=B.lightShafts,this.haze=B.haze,this.multiScatteringOctaves=B.clouds.multiScatteringOctaves,this.accurateSunSkyLight=B.clouds.accurateSunSkyLight,this.accuratePhaseFunction=B.clouds.accuratePhaseFunction,this.shadowCascadeCount=B.shadow.cascadeCount,this.shadowSampleCount=8,this.scatterAnisotropy1=.7,this.scatterAnisotropy2=-.2,this.scatterAnisotropyMix=.5}onBeforeRender(e,t,n,a,s,c){let d=this.defines.USE_LOGARITHMIC_DEPTH_BUFFER!=null,f=e.capabilities.logarithmicDepthBuffer;f!==d&&(f?this.defines.USE_LOGARITHMIC_DEPTH_BUFFER="1":delete this.defines.USE_LOGARITHMIC_DEPTH_BUFFER);let E=this.defines.POWDER!=null,w=this.uniforms.powderScale.value>0;w!==E&&(w?this.defines.POWDER="1":delete this.defines.POWDER,this.needsUpdate=!0);let y=this.defines.GROUND_BOUNCE!=null;(this.uniforms.groundBounceScale.value>0&&this.uniforms.maxIterationCountToGround.value>0)!==y&&(w?this.defines.GROUND_BOUNCE="1":delete this.defines.GROUND_BOUNCE,this.needsUpdate=!0)}copyCameraSettings(e){e.isPerspectiveCamera===!0?this.defines.PERSPECTIVE_CAMERA!=="1"&&(this.defines.PERSPECTIVE_CAMERA="1",this.needsUpdate=!0):this.defines.PERSPECTIVE_CAMERA!=null&&(delete this.defines.PERSPECTIVE_CAMERA,this.needsUpdate=!0);let t=this.uniforms;t.viewMatrix.value.copy(e.matrixWorldInverse),t.inverseViewMatrix.value.copy(e.matrixWorld);let n=this.previousProjectionMatrix??e.projectionMatrix,a=this.previousViewMatrix??e.matrixWorldInverse,s=t.inverseProjectionMatrix.value,c=t.inverseViewMatrix.value,d=t.reprojectionMatrix.value,f=t.viewReprojectionMatrix.value;if(this.temporalUpscale){let y=t.frame.value%16,L=t.resolution.value,Q=ro[y],ie=(Q.x-.5)/L.x*4,ue=(Q.y-.5)/L.y*4;t.temporalJitter.value.set(ie,ue),t.mipLevelScale.value=.25,s.copy(e.projectionMatrix),s.elements[8]+=ie*2,s.elements[9]+=ue*2,s.invert(),d.copy(n),d.elements[8]+=ie*2,d.elements[9]+=ue*2,d.multiply(a),f.copy(d).multiply(c)}else t.temporalJitter.value.setScalar(0),t.mipLevelScale.value=1,s.copy(e.projectionMatrixInverse),d.copy(n).multiply(a),f.copy(d).multiply(c);t.cameraNear.value=e.near,t.cameraFar.value=e.far;let E=e.getWorldPosition(t.cameraPosition.value),w=Uh.copy(E).applyMatrix4(t.worldToECEFMatrix.value);try{t.cameraHeight.value=Lh.setFromECEF(w).height}catch{}}copyReprojectionMatrix(e){this.previousProjectionMatrix??=new de,this.previousViewMatrix??=new de,this.previousProjectionMatrix.copy(e.projectionMatrix),this.previousViewMatrix.copy(e.matrixWorldInverse)}setSize(e,t,n,a){this.uniforms.resolution.value.set(e,t),n!=null&&a!=null?this.uniforms.targetUvScale.value.set(e/n,t/a):this.uniforms.targetUvScale.value.setScalar(1),this.previousProjectionMatrix=void 0,this.previousViewMatrix=void 0}setShadowSize(e,t){this.uniforms.shadowTexelSize.value.set(1/e,1/t)}get depthBuffer(){return this.uniforms.depthBuffer.value}set depthBuffer(e){this.uniforms.depthBuffer.value=e}};Me([dt("DEPTH_PACKING")],xe.prototype,"depthPacking");Me([Rn("LOCAL_WEATHER_CHANNELS",{validate:r=>/^[rgba]{4}$/.test(r)})],xe.prototype,"localWeatherChannels");Me([V("SHAPE_DETAIL")],xe.prototype,"shapeDetail");Me([V("TURBULENCE")],xe.prototype,"turbulence");Me([V("SHADOW_LENGTH")],xe.prototype,"shadowLength");Me([V("HAZE")],xe.prototype,"haze");Me([dt("MULTI_SCATTERING_OCTAVES",{min:1,max:12})],xe.prototype,"multiScatteringOctaves");Me([V("ACCURATE_SUN_SKY_LIGHT")],xe.prototype,"accurateSunSkyLight");Me([V("ACCURATE_PHASE_FUNCTION")],xe.prototype,"accuratePhaseFunction");Me([dt("SHADOW_CASCADE_COUNT",{min:1,max:4})],xe.prototype,"shadowCascadeCount");Me([dt("SHADOW_SAMPLE_COUNT",{min:1,max:16})],xe.prototype,"shadowSampleCount");Me([Di("SCATTER_ANISOTROPY_1")],xe.prototype,"scatterAnisotropy1");Me([Di("SCATTER_ANISOTROPY_2")],xe.prototype,"scatterAnisotropy2");Me([Di("SCATTER_ANISOTROPY_MIX")],xe.prototype,"scatterAnisotropyMix");var Bh=`// Taken from https://gist.github.com/TheRealMJP/c83b8c0f46b63f3a88a5986f4fa982b1
// TODO: Use 5-taps version: https://www.shadertoy.com/view/MtVGWz
// Or even 4 taps (requires preprocessing in the input buffer):
// https://www.shadertoy.com/view/4tyGDD

/**
 * MIT License
 *
 * Copyright (c) 2019 MJP
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

vec4 textureCatmullRom(sampler2D tex, vec2 uv) {
  vec2 texSize = vec2(textureSize(tex, 0));

  // We're going to sample a a 4x4 grid of texels surrounding the target UV
  // coordinate. We'll do this by rounding down the sample location to get the
  // exact center of our "starting" texel. The starting texel will be at
  // location [1, 1] in the grid, where [0, 0] is the top left corner.
  vec2 samplePos = uv * texSize;
  vec2 texPos1 = floor(samplePos - 0.5) + 0.5;

  // Compute the fractional offset from our starting texel to our original
  // sample location, which we'll feed into the Catmull-Rom spline function to
  // get our filter weights.
  vec2 f = samplePos - texPos1;

  // Compute the Catmull-Rom weights using the fractional offset that we
  // calculated earlier. These equations are pre-expanded based on our knowledge
  // of where the texels will be located, which lets us avoid having to evaluate
  // a piece-wise function.
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);

  // Work out weighting factors and sampling offsets that will let us use
  // bilinear filtering to simultaneously evaluate the middle 2 samples from the
  // 4x4 grid.
  vec2 w12 = w1 + w2;
  vec2 offset12 = w2 / (w1 + w2);

  // Compute the final UV coordinates we'll use for sampling the texture
  vec2 texPos0 = texPos1 - 1.0;
  vec2 texPos3 = texPos1 + 2.0;
  vec2 texPos12 = texPos1 + offset12;

  texPos0 /= texSize;
  texPos3 /= texSize;
  texPos12 /= texSize;

  vec4 result = vec4(0.0);
  result += texture(tex, vec2(texPos0.x, texPos0.y)) * w0.x * w0.y;
  result += texture(tex, vec2(texPos12.x, texPos0.y)) * w12.x * w0.y;
  result += texture(tex, vec2(texPos3.x, texPos0.y)) * w3.x * w0.y;

  result += texture(tex, vec2(texPos0.x, texPos12.y)) * w0.x * w12.y;
  result += texture(tex, vec2(texPos12.x, texPos12.y)) * w12.x * w12.y;
  result += texture(tex, vec2(texPos3.x, texPos12.y)) * w3.x * w12.y;

  result += texture(tex, vec2(texPos0.x, texPos3.y)) * w0.x * w3.y;
  result += texture(tex, vec2(texPos12.x, texPos3.y)) * w12.x * w3.y;
  result += texture(tex, vec2(texPos3.x, texPos3.y)) * w3.x * w3.y;

  return result;
}

vec4 textureCatmullRom(sampler2DArray tex, vec3 uv) {
  vec2 texSize = vec2(textureSize(tex, 0));
  vec2 samplePos = uv.xy * texSize;
  vec2 texPos1 = floor(samplePos - 0.5) + 0.5;
  vec2 f = samplePos - texPos1;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 offset12 = w2 / (w1 + w2);
  vec2 texPos0 = texPos1 - 1.0;
  vec2 texPos3 = texPos1 + 2.0;
  vec2 texPos12 = texPos1 + offset12;
  texPos0 /= texSize;
  texPos3 /= texSize;
  texPos12 /= texSize;
  vec4 result = vec4(0.0);
  result += texture(tex, vec3(texPos0.x, texPos0.y, uv.z)) * w0.x * w0.y;
  result += texture(tex, vec3(texPos12.x, texPos0.y, uv.z)) * w12.x * w0.y;
  result += texture(tex, vec3(texPos3.x, texPos0.y, uv.z)) * w3.x * w0.y;
  result += texture(tex, vec3(texPos0.x, texPos12.y, uv.z)) * w0.x * w12.y;
  result += texture(tex, vec3(texPos12.x, texPos12.y, uv.z)) * w12.x * w12.y;
  result += texture(tex, vec3(texPos3.x, texPos12.y, uv.z)) * w3.x * w12.y;
  result += texture(tex, vec3(texPos0.x, texPos3.y, uv.z)) * w0.x * w3.y;
  result += texture(tex, vec3(texPos12.x, texPos3.y, uv.z)) * w12.x * w3.y;
  result += texture(tex, vec3(texPos3.x, texPos3.y, uv.z)) * w3.x * w3.y;
  return result;
}
`,Fh=`precision highp float;
precision highp sampler2DArray;

#include "core/turbo"
#include "catmullRomSampling"
#include "varianceClipping"

uniform sampler2D colorBuffer;
uniform sampler2D depthVelocityBuffer;
uniform sampler2D colorHistoryBuffer;

#ifdef SHADOW_LENGTH
uniform sampler2D shadowLengthBuffer;
uniform sampler2D shadowLengthHistoryBuffer;
#endif // SHADOW_LENGTH

uniform vec2 texelSize;
uniform int frame;
uniform float varianceGamma;
uniform float temporalAlpha;
uniform vec2 jitterOffset;

in vec2 vUv;

layout(location = 0) out vec4 outputColor;
#ifdef SHADOW_LENGTH
layout(location = 1) out float outputShadowLength;
#endif // SHADOW_LENGTH

const ivec2 neighborOffsets[9] = ivec2[9](
  ivec2(-1, -1),
  ivec2(-1, 0),
  ivec2(-1, 1),
  ivec2(0, -1),
  ivec2(0, 0),
  ivec2(0, 1),
  ivec2(1, -1),
  ivec2(1, 0),
  ivec2(1, 1)
);

const ivec4[4] bayerIndices = ivec4[4](
  ivec4(0, 12, 3, 15),
  ivec4(8, 4, 11, 7),
  ivec4(2, 14, 1, 13),
  ivec4(10, 6, 9, 5)
);

vec4 getClosestFragment(const ivec2 coord) {
  vec4 result = vec4(1e7, 0.0, 0.0, 0.0);
  vec4 neighbor;
  #pragma unroll_loop_start
  for (int i = 0; i < 9; ++i) {
    neighbor = texelFetchOffset(depthVelocityBuffer, coord, 0, neighborOffsets[i]);
    if (neighbor.r < result.r) {
      result = neighbor;
    }
  }
  #pragma unroll_loop_end
  return result;
}

void temporalUpscale(
  const ivec2 coord,
  const ivec2 lowResCoord,
  const bool currentFrame,
  out vec4 outputColor,
  out float outputShadowLength
) {
  vec4 currentColor = texelFetch(colorBuffer, lowResCoord, 0);
  #ifdef SHADOW_LENGTH
  vec4 currentShadowLength = vec4(texelFetch(shadowLengthBuffer, lowResCoord, 0).rgb, 1.0);
  #endif // SHADOW_LENGTH

  if (currentFrame) {
    // Use the texel just rendered without any accumulation.
    outputColor = currentColor;
    #ifdef SHADOW_LENGTH
    outputShadowLength = currentShadowLength.r;
    #endif // SHADOW_LENGTH
    return;
  }

  vec4 depthVelocity = getClosestFragment(lowResCoord);
  vec2 velocity = depthVelocity.gb;
  vec2 prevUv = vUv - velocity;
  if (prevUv.x < 0.0 || prevUv.x > 1.0 || prevUv.y < 0.0 || prevUv.y > 1.0) {
    outputColor = currentColor;
    #ifdef SHADOW_LENGTH
    outputShadowLength = currentShadowLength.r;
    #endif // SHADOW_LENGTH
    return; // Rejection
  }

  // Variance clipping with a large variance gamma seems to work fine for
  // upsampling. This increases ghosting, of course, but it's hard to notice on
  // clouds.
  // vec4 historyColor = textureCatmullRom(colorHistoryBuffer, prevUv);
  vec4 historyColor = texture(colorHistoryBuffer, prevUv);
  vec4 clippedColor = varianceClipping(colorBuffer, vUv, currentColor, historyColor, varianceGamma);
  outputColor = clippedColor;

  #ifdef SHADOW_LENGTH
  // Sampling the shadow length history using scene depth doesn't make much
  // sense, but it's too hard to derive it properly. At least this approach
  // resolves the edges of scene objects.
  // vec4 historyShadowLength = vec4(textureCatmullRom(shadowLengthHistoryBuffer, prevUv).rgb, 1.0);
  vec4 historyShadowLength = vec4(texture(shadowLengthHistoryBuffer, prevUv).rgb, 1.0);
  vec4 clippedShadowLength = varianceClipping(
    shadowLengthBuffer,
    vUv,
    currentShadowLength,
    historyShadowLength,
    varianceGamma
  );
  outputShadowLength = clippedShadowLength.r;
  #endif // SHADOW_LENGTH
}

void temporalAntialiasing(const ivec2 coord, out vec4 outputColor, out float outputShadowLength) {
  vec4 currentColor = texelFetch(colorBuffer, coord, 0);
  #ifdef SHADOW_LENGTH
  vec4 currentShadowLength = vec4(texelFetch(shadowLengthBuffer, coord, 0).rgb, 1.0);
  #endif // SHADOW_LENGTH

  vec4 depthVelocity = getClosestFragment(coord);
  vec2 velocity = depthVelocity.gb;

  vec2 prevUv = vUv - velocity;
  if (prevUv.x < 0.0 || prevUv.x > 1.0 || prevUv.y < 0.0 || prevUv.y > 1.0) {
    outputColor = currentColor;
    #ifdef SHADOW_LENGTH
    outputShadowLength = currentShadowLength.r;
    #endif // SHADOW_LENGTH
    return; // Rejection
  }

  vec4 historyColor = texture(colorHistoryBuffer, prevUv);
  vec4 clippedColor = varianceClipping(colorBuffer, coord, currentColor, historyColor);
  outputColor = mix(clippedColor, currentColor, temporalAlpha);

  #ifdef SHADOW_LENGTH
  vec4 historyShadowLength = vec4(texture(shadowLengthHistoryBuffer, prevUv).rgb, 1.0);
  vec4 clippedShadowLength = varianceClipping(
    shadowLengthBuffer,
    coord,
    currentShadowLength,
    historyShadowLength
  );
  outputShadowLength = mix(clippedShadowLength.r, currentShadowLength.r, temporalAlpha);
  #endif // SHADOW_LENGTH
}

void main() {
  ivec2 coord = ivec2(gl_FragCoord.xy);

  #if !defined(SHADOW_LENGTH)
  float outputShadowLength;
  #endif // !defined(SHADOW_LENGTH)

  #ifdef TEMPORAL_UPSCALE
  ivec2 lowResCoord = coord / 4;
  int bayerValue = bayerIndices[coord.x % 4][coord.y % 4];
  bool currentFrame = bayerValue == frame % 16;
  temporalUpscale(coord, lowResCoord, currentFrame, outputColor, outputShadowLength);
  #else // TEMPORAL_UPSCALE
  temporalAntialiasing(coord, outputColor, outputShadowLength);
  #endif // TEMPORAL_UPSCALE

  #if defined(SHADOW_LENGTH) && defined(DEBUG_SHOW_SHADOW_LENGTH)
  outputColor = vec4(turbo(outputShadowLength * 0.05), 1.0);
  #endif // defined(SHADOW_LENGTH) && defined(DEBUG_SHOW_SHADOW_LENGTH)

  #ifdef DEBUG_SHOW_VELOCITY
  outputColor.rgb = outputColor.rgb + vec3(abs(texture(depthVelocityBuffer, vUv).gb) * 10.0, 0.0);
  #endif // DEBUG_SHOW_VELOCITY
}
`,Hh=`precision highp float;

layout(location = 0) in vec3 position;

out vec2 vUv;

void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`,ao=`#ifdef VARIANCE_9_SAMPLES
#define VARIANCE_OFFSET_COUNT 8
const ivec2 varianceOffsets[8] = ivec2[8](
  ivec2(-1, -1),
  ivec2(-1, 1),
  ivec2(1, -1),
  ivec2(1, 1),
  ivec2(1, 0),
  ivec2(0, -1),
  ivec2(0, 1),
  ivec2(-1, 0)
);
#else // VARIANCE_9_SAMPLES
#define VARIANCE_OFFSET_COUNT 4
const ivec2 varianceOffsets[4] = ivec2[4](ivec2(1, 0), ivec2(0, -1), ivec2(0, 1), ivec2(-1, 0));
#endif // VARIANCE_9_SAMPLES

// Reference: https://github.com/playdeadgames/temporal
vec4 clipAABB(const vec4 current, const vec4 history, const vec4 minColor, const vec4 maxColor) {
  vec3 pClip = 0.5 * (maxColor.rgb + minColor.rgb);
  vec3 eClip = 0.5 * (maxColor.rgb - minColor.rgb) + 1e-7;
  vec4 vClip = history - vec4(pClip, current.a);
  vec3 vUnit = vClip.xyz / eClip;
  vec3 aUnit = abs(vUnit);
  float maUnit = max(aUnit.x, max(aUnit.y, aUnit.z));
  if (maUnit > 1.0) {
    return vec4(pClip, current.a) + vClip / maUnit;
  }
  return history;
}

#ifdef VARIANCE_SAMPLER_ARRAY
#define VARIANCE_SAMPLER sampler2DArray
#define VARIANCE_SAMPLER_COORD ivec3
#else // VARIANCE_SAMPLER_ARRAY
#define VARIANCE_SAMPLER sampler2D
#define VARIANCE_SAMPLER_COORD ivec2
#endif // VARIANCE_SAMPLER_ARRAY

// Variance clipping
// Reference: https://developer.download.nvidia.com/gameworks/events/GDC2016/msalvi_temporal_supersampling.pdf
vec4 varianceClipping(
  const VARIANCE_SAMPLER inputBuffer,
  const VARIANCE_SAMPLER_COORD coord,
  const vec4 current,
  const vec4 history,
  const float gamma
) {
  vec4 moment1 = current;
  vec4 moment2 = current * current;
  vec4 neighbor;
  #pragma unroll_loop_start
  for (int i = 0; i < 8; ++i) {
    #if UNROLLED_LOOP_INDEX < VARIANCE_OFFSET_COUNT
    neighbor = texelFetchOffset(inputBuffer, coord, 0, varianceOffsets[i]);
    moment1 += neighbor;
    moment2 += neighbor * neighbor;
    #endif // UNROLLED_LOOP_INDEX < VARIANCE_OFFSET_COUNT
  }
  #pragma unroll_loop_end

  const float N = float(VARIANCE_OFFSET_COUNT + 1);
  vec4 mean = moment1 / N;
  vec4 varianceGamma = sqrt(max(moment2 / N - mean * mean, 0.0)) * gamma;
  vec4 minColor = mean - varianceGamma;
  vec4 maxColor = mean + varianceGamma;
  return clipAABB(clamp(mean, minColor, maxColor), history, minColor, maxColor);
}

vec4 varianceClipping(
  const VARIANCE_SAMPLER inputBuffer,
  const VARIANCE_SAMPLER_COORD coord,
  const vec4 current,
  const vec4 history
) {
  return varianceClipping(inputBuffer, coord, current, history, 1.0);
}

vec4 varianceClipping(
  const sampler2D inputBuffer,
  const vec2 coord,
  const vec4 current,
  const vec4 history,
  const float gamma
) {
  vec4 moment1 = current;
  vec4 moment2 = current * current;
  vec4 neighbor;
  #pragma unroll_loop_start
  for (int i = 0; i < 8; ++i) {
    #if UNROLLED_LOOP_INDEX < VARIANCE_OFFSET_COUNT
    neighbor = textureOffset(inputBuffer, coord, varianceOffsets[i]);
    moment1 += neighbor;
    moment2 += neighbor * neighbor;
    #endif // UNROLLED_LOOP_INDEX < VARIANCE_OFFSET_COUNT
  }
  #pragma unroll_loop_end

  const float N = float(VARIANCE_OFFSET_COUNT + 1);
  vec4 mean = moment1 / N;
  vec4 varianceGamma = sqrt(max(moment2 / N - mean * mean, 0.0)) * gamma;
  vec4 minColor = mean - varianceGamma;
  vec4 maxColor = mean + varianceGamma;
  return clipAABB(clamp(mean, minColor, maxColor), history, minColor, maxColor);
}

vec4 varianceClipping(
  const sampler2D inputBuffer,
  const vec2 coord,
  const vec4 current,
  const vec4 history
) {
  return varianceClipping(inputBuffer, coord, current, history, 1.0);
}
`,Gh=Object.defineProperty,so=(r,e,t,n)=>{for(var a=void 0,s=r.length-1,c;s>=0;s--)(c=r[s])&&(a=c(e,t,a)||a);return a&&Gh(e,t,a),a},Wr=class extends Kn{constructor({colorBuffer:e=null,depthVelocityBuffer:t=null,shadowLengthBuffer:n=null,colorHistoryBuffer:a=null,shadowLengthHistoryBuffer:s=null}={}){super({name:"CloudsResolveMaterial",glslVersion:Fi,vertexShader:Hh,fragmentShader:bt(ze(Fh,{core:{turbo:Mn},catmullRomSampling:Bh,varianceClipping:ao})),uniforms:{colorBuffer:new x(e),depthVelocityBuffer:new x(t),shadowLengthBuffer:new x(n),colorHistoryBuffer:new x(a),shadowLengthHistoryBuffer:new x(s),texelSize:new x(new se),frame:new x(0),jitterOffset:new x(new se),varianceGamma:new x(2),temporalAlpha:new x(.1)}}),this.temporalUpscale=!0,this.shadowLength=!0}setSize(e,t){this.uniforms.texelSize.value.set(1/e,1/t)}onBeforeRender(e,t,n,a,s,c){let d=this.uniforms.frame.value%16,f=ro[d],E=(f.x-.5)*4,w=(f.y-.5)*4;this.uniforms.jitterOffset.value.set(E,w)}};so([V("TEMPORAL_UPSCALE")],Wr.prototype,"temporalUpscale");so([V("SHADOW_LENGTH")],Wr.prototype,"shadowLength");var Ui=class extends dr{constructor(e,t){super(e),this._mainCamera=new qs;let{shadow:n}=t;this.shadow=n}get mainCamera(){return this._mainCamera}set mainCamera(e){this._mainCamera=e}};function Gn(r,{depthVelocity:e,shadowLength:t}){let n=new ph(1,1,{depthBuffer:!1,type:Js});n.texture.minFilter=bi,n.texture.magFilter=bi,n.texture.name=r;let a;e&&(a=n.texture.clone(),a.isRenderTargetTexture=!0,n.depthVelocity=a,n.textures.push(a));let s;return t&&(s=n.texture.clone(),s.isRenderTargetTexture=!0,s.format=gh,n.shadowLength=s,n.textures.push(s)),Object.assign(n,{depthVelocity:a??null,shadowLength:s??null})}var Qn=class extends Ui{constructor({parameterUniforms:e,layerUniforms:t,atmosphereUniforms:n,...a},s){super("CloudsPass",a),this.atmosphere=s,this.width=0,this.height=0,this.currentMaterial=new xe({parameterUniforms:e,layerUniforms:t,atmosphereUniforms:n},s),this.currentPass=new mr(this.currentMaterial),this.resolveMaterial=new Wr,this.resolvePass=new mr(this.resolveMaterial),this.initRenderTargets({depthVelocity:!0,shadowLength:B.lightShafts})}copyCameraSettings(e){this.currentMaterial.copyCameraSettings(e)}initialize(e,t,n){this.currentPass.initialize(e,t,n),this.resolvePass.initialize(e,t,n)}initRenderTargets(e){this.currentRenderTarget?.dispose(),this.resolveRenderTarget?.dispose(),this.historyRenderTarget?.dispose();let t=Gn("Clouds",e),n=Gn("Clouds.A",{...e,depthVelocity:!1}),a=Gn("Clouds.B",{...e,depthVelocity:!1});this.currentRenderTarget=t,this.resolveRenderTarget=n,this.historyRenderTarget=a;let s=this.resolveMaterial.uniforms;s.colorBuffer.value=t.texture,s.depthVelocityBuffer.value=t.depthVelocity,s.shadowLengthBuffer.value=t.shadowLength,s.colorHistoryBuffer.value=a.texture,s.shadowLengthHistoryBuffer.value=a.shadowLength}copyShadow(){let e=this.shadow,t=this.currentMaterial.uniforms;for(let n=0;n<e.cascadeCount;++n){let a=e.cascades[n];t.shadowIntervals.value[n].copy(a.interval),t.shadowMatrices.value[n].copy(a.matrix)}t.shadowFar.value=e.far}copyReprojection(){this.currentMaterial.copyReprojectionMatrix(this.mainCamera)}swapBuffers(){let e=this.historyRenderTarget,t=this.resolveRenderTarget;this.resolveRenderTarget=e,this.historyRenderTarget=t;let n=this.resolveMaterial.uniforms;n.colorHistoryBuffer.value=t.texture,n.shadowLengthHistoryBuffer.value=t.shadowLength}update(e,t,n){this.currentMaterial.uniforms.frame.value=t,this.resolveMaterial.uniforms.frame.value=t,this.copyCameraSettings(this.mainCamera),this.copyShadow(),this.currentPass.render(e,null,this.currentRenderTarget),this.resolvePass.render(e,null,this.resolveRenderTarget),this.copyReprojection(),this.swapBuffers()}setSize(e,t){if(this.width=e,this.height=t,this.temporalUpscale){let n=Math.ceil(e/4),a=Math.ceil(t/4);this.currentRenderTarget.setSize(n,a),this.currentMaterial.setSize(n*4,a*4,e,t)}else this.currentRenderTarget.setSize(e,t),this.currentMaterial.setSize(e,t);this.resolveRenderTarget.setSize(e,t),this.resolveMaterial.setSize(e,t),this.historyRenderTarget.setSize(e,t)}setShadowSize(e,t,n){this.currentMaterial.shadowCascadeCount=n,this.currentMaterial.setShadowSize(e,t)}setDepthTexture(e,t){this.currentMaterial.depthBuffer=e,this.currentMaterial.depthPacking=t??0}get outputBuffer(){return this.historyRenderTarget.texture}get shadowBuffer(){return this.currentMaterial.uniforms.shadowBuffer.value}set shadowBuffer(e){this.currentMaterial.uniforms.shadowBuffer.value=e}get shadowLengthBuffer(){return this.historyRenderTarget.shadowLength}get temporalUpscale(){return this.currentMaterial.temporalUpscale}set temporalUpscale(e){e!==this.temporalUpscale&&(this.currentMaterial.temporalUpscale=e,this.resolveMaterial.temporalUpscale=e,this.setSize(this.width,this.height))}get lightShafts(){return this.currentMaterial.shadowLength}set lightShafts(e){e!==this.lightShafts&&(this.currentMaterial.shadowLength=e,this.resolveMaterial.shadowLength=e,this.initRenderTargets({depthVelocity:!0,shadowLength:e}),this.setSize(this.width,this.height))}};function zh(r,e){let t=r.properties.get(e.texture).__webglTexture,n=r.getContext();Ct(n instanceof WebGL2RenderingContext),r.setRenderTarget(e);let a=[];if(t!=null)for(let s=0;s<e.depth;++s)n.framebufferTextureLayer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+s,t,0,s),a.push(n.COLOR_ATTACHMENT0+s);n.drawBuffers(a)}var Li=class extends mr{render(e,t,n,a,s){let c=this.fullscreenMaterial.uniforms;t!==null&&c?.[this.input]!=null&&(c[this.input].value=t.texture),zh(e,n),e.render(this.scene,this.camera)}},kh=`precision highp float;
precision highp sampler3D;

#include <common>

#include "core/math"
#include "core/raySphereIntersection"
#include "types"
#include "parameters"
#include "structuredSampling"
#include "clouds"

uniform mat4 inverseShadowMatrices[CASCADE_COUNT];
uniform mat4 reprojectionMatrices[CASCADE_COUNT];

// Primary raymarch
uniform int maxIterationCount;
uniform float minStepSize;
uniform float maxStepSize;
uniform float opticalDepthTailScale;

in vec2 vUv;

layout(location = 0) out vec4 outputColor[CASCADE_COUNT];

// Redundant notation for prettier.
#if CASCADE_COUNT == 1
layout(location = 1) out vec3 outputDepthVelocity[CASCADE_COUNT];
#elif CASCADE_COUNT == 2
layout(location = 2) out vec3 outputDepthVelocity[CASCADE_COUNT];
#elif CASCADE_COUNT == 3
layout(location = 3) out vec3 outputDepthVelocity[CASCADE_COUNT];
#elif CASCADE_COUNT == 4
layout(location = 4) out vec3 outputDepthVelocity[CASCADE_COUNT];
#endif // CASCADE_COUNT

vec4 marchClouds(
  const vec3 rayOrigin,
  const vec3 rayDirection,
  const float maxRayDistance,
  const float jitter,
  const float mipLevel
) {
  // Setup structured volume sampling (SVS).
  // While SVS introduces spatial aliasing, it is indeed temporally stable,
  // which is important for lower-resolution shadow maps where a flickering
  // single pixel can be highly noticeable.
  vec3 normal = getStructureNormal(rayDirection, jitter);
  float rayDistance;
  float stepSize;
  intersectStructuredPlanes(
    normal,
    rayOrigin,
    rayDirection,
    clamp(maxRayDistance / float(maxIterationCount), minStepSize, maxStepSize),
    rayDistance,
    stepSize
  );

  #ifdef TEMPORAL_JITTER
  rayDistance -= stepSize * jitter;
  #endif // TEMPORAL_JITTER

  float extinctionSum = 0.0;
  float maxOpticalDepth = 0.0;
  float maxOpticalDepthTail = 0.0;
  float transmittanceIntegral = 1.0;
  float weightedDistanceSum = 0.0;
  float transmittanceSum = 0.0;

  int sampleCount = 0;
  for (int i = 0; i < maxIterationCount; ++i) {
    if (rayDistance > maxRayDistance) {
      break; // Termination
    }

    vec3 position = rayDistance * rayDirection + rayOrigin;
    float height = length(position) - bottomRadius;

    #if !defined(DEBUG_MARCH_INTERVALS)
    if (insideLayerIntervals(height)) {
      rayDistance += stepSize;
      continue;
    }
    #endif // !defined(DEBUG_MARCH_INTERVALS)

    // Sample rough weather.
    vec2 uv = getGlobeUv(position);
    WeatherSample weather = sampleWeather(uv, height, mipLevel);

    if (any(greaterThan(weather.density, vec4(minDensity)))) {
      // Sample detailed participating media.
      // Note this assumes an homogeneous medium.
      MediaSample media = sampleMedia(weather, position, uv, mipLevel, jitter);
      if (media.extinction > minExtinction) {
        extinctionSum += media.extinction;
        maxOpticalDepth += media.extinction * stepSize;
        transmittanceIntegral *= exp(-media.extinction * stepSize);
        weightedDistanceSum += rayDistance * transmittanceIntegral;
        transmittanceSum += transmittanceIntegral;
        ++sampleCount;
      }
    }

    if (transmittanceIntegral <= minTransmittance) {
      // A large amount of optical depth accumulates in the tail, beyond the
      // point of minimum transmittance. The expected optical depth seems to
      // decrease exponentially with the number of samples taken before reaching
      // the minimum transmittance.
      // See the discussion here: https://x.com/shotamatsuda/status/1886259549931520437
      maxOpticalDepthTail = min(
        opticalDepthTailScale * stepSize * exp(float(1 - sampleCount)),
        stepSize * 0.5 // Excessive optical depth only introduces aliasing.
      );
      break; // Early termination
    }
    rayDistance += stepSize;
  }

  if (sampleCount == 0) {
    return vec4(maxRayDistance, 0.0, 0.0, 0.0);
  }
  float frontDepth = min(weightedDistanceSum / transmittanceSum, maxRayDistance);
  float meanExtinction = extinctionSum / float(sampleCount);
  return vec4(frontDepth, meanExtinction, maxOpticalDepth, maxOpticalDepthTail);
}

void getRayNearFar(
  const vec3 sunPosition,
  const vec3 rayDirection,
  out float rayNear,
  out float rayFar
) {
  vec4 firstIntersections = raySphereFirstIntersection(
    sunPosition,
    rayDirection,
    vec3(0.0),
    bottomRadius + vec4(shadowTopHeight, shadowBottomHeight, 0.0, 0.0)
  );
  rayNear = max(0.0, firstIntersections.x);
  rayFar = firstIntersections.y;
  if (rayFar < 0.0) {
    rayFar = 1e6;
  }
}

void cascade(
  const int cascadeIndex,
  const float mipLevel,
  out vec4 outputColor,
  out vec3 outputDepthVelocity
) {
  vec2 clip = vUv * 2.0 - 1.0;
  vec4 point = inverseShadowMatrices[cascadeIndex] * vec4(clip.xy, -1.0, 1.0);
  point /= point.w;
  vec3 sunPosition = (worldToECEFMatrix * vec4(point.xyz, 1.0)).xyz + altitudeCorrection;

  vec3 rayDirection = normalize(-sunDirection);
  float rayNear;
  float rayFar;
  getRayNearFar(sunPosition, rayDirection, rayNear, rayFar);

  vec3 rayOrigin = rayNear * rayDirection + sunPosition;
  float stbn = getSTBN();
  vec4 color = marchClouds(rayOrigin, rayDirection, rayFar - rayNear, stbn, mipLevel);
  outputColor = color;

  // Velocity for temporal resolution.
  #ifdef TEMPORAL_PASS
  vec3 frontPosition = color.x * rayDirection + rayOrigin;
  vec3 frontPositionWorld = (ecefToWorldMatrix * vec4(frontPosition - altitudeCorrection, 1.0)).xyz;
  vec4 prevClip = reprojectionMatrices[cascadeIndex] * vec4(frontPositionWorld, 1.0);
  prevClip /= prevClip.w;
  vec2 prevUv = prevClip.xy * 0.5 + 0.5;
  vec2 velocity = (vUv - prevUv) * resolution;
  outputDepthVelocity = vec3(color.x, velocity);
  #else // TEMPORAL_PASS
  outputDepthVelocity = vec3(0.0);
  #endif // TEMPORAL_PASS
}

// TODO: Calculate from the main camera frustum perhaps?
const float mipLevels[4] = float[4](0.0, 0.5, 1.0, 2.0);

void main() {
  #pragma unroll_loop_start
  for (int i = 0; i < 4; ++i) {
    #if UNROLLED_LOOP_INDEX < CASCADE_COUNT
    cascade(UNROLLED_LOOP_INDEX, mipLevels[i], outputColor[i], outputDepthVelocity[i]);
    #endif // UNROLLED_LOOP_INDEX < CASCADE_COUNT
  }
  #pragma unroll_loop_end
}
`,Wh=`precision highp float;

layout(location = 0) in vec3 position;

out vec2 vUv;

void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`,Vh=`// Implements Structured Volume Sampling in fragment shader:
// https://github.com/huwb/volsample
// Implementation reference:
// https://www.shadertoy.com/view/ttVfDc

void getIcosahedralVertices(const vec3 direction, out vec3 v1, out vec3 v2, out vec3 v3) {
  // Normalization scalers to fit dodecahedron to unit sphere.
  const float a = 0.85065080835204; // phi / sqrt(2 + phi)
  const float b = 0.5257311121191336; // 1 / sqrt(2 + phi)

  // Derive the vertices of icosahedron where triangle intersects the direction.
  // See: https://www.ppsloan.org/publications/AmbientDice.pdf
  const float kT = 0.6180339887498948; // 1 / phi
  const float kT2 = 0.38196601125010515; // 1 / phi^2
  vec3 absD = abs(direction);
  float selector1 = dot(absD, vec3(1.0, kT2, -kT));
  float selector2 = dot(absD, vec3(-kT, 1.0, kT2));
  float selector3 = dot(absD, vec3(kT2, -kT, 1.0));
  v1 = selector1 > 0.0 ? vec3(a, b, 0.0) : vec3(-b, 0.0, a);
  v2 = selector2 > 0.0 ? vec3(0.0, a, b) : vec3(a, -b, 0.0);
  v3 = selector3 > 0.0 ? vec3(b, 0.0, a) : vec3(0.0, a, -b);
  vec3 octantSign = sign(direction);
  v1 *= octantSign;
  v2 *= octantSign;
  v3 *= octantSign;
}

void swapIfBigger(inout vec4 a, inout vec4 b) {
  if (a.w > b.w) {
    vec4 t = a;
    a = b;
    b = t;
  }
}

void sortVertices(inout vec3 a, inout vec3 b, inout vec3 c) {
  const vec3 base = vec3(0.5, 0.5, 1.0);
  vec4 aw = vec4(a, dot(a, base));
  vec4 bw = vec4(b, dot(b, base));
  vec4 cw = vec4(c, dot(c, base));
  swapIfBigger(aw, bw);
  swapIfBigger(bw, cw);
  swapIfBigger(aw, bw);
  a = aw.xyz;
  b = bw.xyz;
  c = cw.xyz;
}

vec3 getPentagonalWeights(const vec3 direction, const vec3 v1, const vec3 v2, const vec3 v3) {
  float d1 = dot(v1, direction);
  float d2 = dot(v2, direction);
  float d3 = dot(v3, direction);
  vec3 w = exp(vec3(d1, d2, d3) * 40.0);
  return w / (w.x + w.y + w.z);
}

vec3 getStructureNormal(
  const vec3 direction,
  const float jitter,
  out vec3 a,
  out vec3 b,
  out vec3 c,
  out vec3 weights
) {
  getIcosahedralVertices(direction, a, b, c);
  sortVertices(a, b, c);
  weights = getPentagonalWeights(direction, a, b, c);
  return jitter < weights.x
    ? a
    : jitter < weights.x + weights.y
      ? b
      : c;
}

vec3 getStructureNormal(const vec3 direction, const float jitter) {
  vec3 a, b, c, weights;
  return getStructureNormal(direction, jitter, a, b, c, weights);
}

// Reference: https://github.com/huwb/volsample/blob/master/src/unity/Assets/Shaders/RayMarchCore.cginc
void intersectStructuredPlanes(
  const vec3 normal,
  const vec3 rayOrigin,
  const vec3 rayDirection,
  const float samplePeriod,
  out float stepOffset,
  out float stepSize
) {
  float NoD = dot(rayDirection, normal);
  stepSize = samplePeriod / abs(NoD);

  // Skips leftover bit to get from rayOrigin to first strata plane.
  stepOffset = -mod(dot(rayOrigin, normal), samplePeriod) / NoD;

  // mod() gives different results depending on if the arg is negative or
  // positive. This line makes it consistent, and ensures the first sample is in
  // front of the viewer.
  if (stepOffset < 0.0) {
    stepOffset += stepSize;
  }
}
`,Yh=Object.defineProperty,sr=(r,e,t,n)=>{for(var a=void 0,s=r.length-1,c;s>=0;s--)(c=r[s])&&(a=c(e,t,a)||a);return a&&Yh(e,t,a),a},vt=class extends Kn{constructor({parameterUniforms:e,layerUniforms:t,atmosphereUniforms:n}){super({name:"ShadowMaterial",glslVersion:Fi,vertexShader:Wh,fragmentShader:bt(ze(kh,{core:{math:jt,raySphereIntersection:qt},types:Xn,parameters:no,structuredSampling:Vh,clouds:io})),uniforms:{...e,...t,...n,inverseShadowMatrices:new x(Array.from({length:4},()=>new de)),reprojectionMatrices:new x(Array.from({length:4},()=>new de)),resolution:new x(new se),frame:new x(0),stbnTexture:new x(null),maxIterationCount:new x(B.shadow.maxIterationCount),minStepSize:new x(B.shadow.minStepSize),maxStepSize:new x(B.shadow.maxStepSize),minDensity:new x(B.shadow.minDensity),minExtinction:new x(B.shadow.minExtinction),minTransmittance:new x(B.shadow.minTransmittance),opticalDepthTailScale:new x(2)},defines:{SHADOW:"1",TEMPORAL_PASS:"1",TEMPORAL_JITTER:"1"}}),this.localWeatherChannels="rgba",this.cascadeCount=B.shadow.cascadeCount,this.temporalPass=!0,this.temporalJitter=!0,this.shapeDetail=B.shapeDetail,this.turbulence=B.turbulence,this.cascadeCount=B.shadow.cascadeCount}setSize(e,t){this.uniforms.resolution.value.set(e,t)}};sr([Rn("LOCAL_WEATHER_CHANNELS",{validate:r=>/^[rgba]{4}$/.test(r)})],vt.prototype,"localWeatherChannels");sr([dt("CASCADE_COUNT",{min:1,max:4})],vt.prototype,"cascadeCount");sr([V("TEMPORAL_PASS")],vt.prototype,"temporalPass");sr([V("TEMPORAL_JITTER")],vt.prototype,"temporalJitter");sr([V("SHAPE_DETAIL")],vt.prototype,"shapeDetail");sr([V("TURBULENCE")],vt.prototype,"turbulence");var Xh=`precision highp float;
precision highp sampler2DArray;

#define VARIANCE_9_SAMPLES 1
#define VARIANCE_SAMPLER_ARRAY 1

#include "varianceClipping"

uniform sampler2DArray inputBuffer;
uniform sampler2DArray historyBuffer;

uniform vec2 texelSize;
uniform float varianceGamma;
uniform float temporalAlpha;

in vec2 vUv;

layout(location = 0) out vec4 outputColor[CASCADE_COUNT];

const ivec2 neighborOffsets[9] = ivec2[9](
  ivec2(-1, -1),
  ivec2(-1, 0),
  ivec2(-1, 1),
  ivec2(0, -1),
  ivec2(0, 0),
  ivec2(0, 1),
  ivec2(1, -1),
  ivec2(1, 0),
  ivec2(1, 1)
);

vec4 getClosestFragment(const ivec3 coord) {
  vec4 result = vec4(1e7, 0.0, 0.0, 0.0);
  vec4 neighbor;
  #pragma unroll_loop_start
  for (int i = 0; i < 9; ++i) {
    neighbor = texelFetchOffset(
      inputBuffer,
      coord + ivec3(0, 0, CASCADE_COUNT),
      0,
      neighborOffsets[i]
    );
    if (neighbor.r < result.r) {
      result = neighbor;
    }
  }
  #pragma unroll_loop_end
  return result;
}

void cascade(const int cascadeIndex, out vec4 outputColor) {
  ivec3 coord = ivec3(gl_FragCoord.xy, cascadeIndex);
  vec4 current = texelFetch(inputBuffer, coord, 0);

  vec4 depthVelocity = getClosestFragment(coord);
  vec2 velocity = depthVelocity.gb * texelSize;
  vec2 prevUv = vUv - velocity;
  if (prevUv.x < 0.0 || prevUv.x > 1.0 || prevUv.y < 0.0 || prevUv.y > 1.0) {
    outputColor = current;
    return; // Rejection
  }

  vec4 history = texture(historyBuffer, vec3(prevUv, float(cascadeIndex)));
  vec4 clippedHistory = varianceClipping(inputBuffer, coord, current, history, varianceGamma);
  outputColor = mix(clippedHistory, current, temporalAlpha);
}

void main() {
  #pragma unroll_loop_start
  for (int i = 0; i < 4; ++i) {
    #if UNROLLED_LOOP_INDEX < CASCADE_COUNT
    cascade(UNROLLED_LOOP_INDEX, outputColor[i]);
    #endif // UNROLLED_LOOP_INDEX < CASCADE_COUNT
  }
  #pragma unroll_loop_end
}
`,Qh=`precision highp float;

layout(location = 0) in vec3 position;

out vec2 vUv;

void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`,Zh=Object.defineProperty,Kh=(r,e,t,n)=>{for(var a=void 0,s=r.length-1,c;s>=0;s--)(c=r[s])&&(a=c(e,t,a)||a);return a&&Zh(e,t,a),a},Bi=class extends Kn{constructor({inputBuffer:e=null,historyBuffer:t=null}={}){super({name:"ShadowResolveMaterial",glslVersion:Fi,vertexShader:Qh,fragmentShader:bt(ze(Xh,{varianceClipping:ao})),uniforms:{inputBuffer:new x(e),historyBuffer:new x(t),texelSize:new x(new se),varianceGamma:new x(1),temporalAlpha:new x(.01)},defines:{}}),this.cascadeCount=B.shadow.cascadeCount}setSize(e,t){this.uniforms.texelSize.value.set(1/e,1/t)}};Kh([dt("CASCADE_COUNT",{min:1,max:4})],Bi.prototype,"cascadeCount");function zn(r){let e=new vh(1,1,1,{depthBuffer:!1});return e.texture.type=Js,e.texture.minFilter=bi,e.texture.magFilter=bi,e.texture.name=r,e}var Zn=class extends Ui{constructor({parameterUniforms:e,layerUniforms:t,atmosphereUniforms:n,...a}){super("ShadowPass",a),this.width=0,this.height=0,this.currentMaterial=new vt({parameterUniforms:e,layerUniforms:t,atmosphereUniforms:n}),this.currentPass=new Li(this.currentMaterial),this.resolveMaterial=new Bi,this.resolvePass=new Li(this.resolveMaterial),this.initRenderTargets()}initialize(e,t,n){this.currentPass.initialize(e,t,n),this.resolvePass.initialize(e,t,n)}initRenderTargets(){this.currentRenderTarget?.dispose(),this.resolveRenderTarget?.dispose(),this.historyRenderTarget?.dispose();let e=zn("Shadow"),t=this.temporalPass?zn("Shadow.A"):null,n=this.temporalPass?zn("Shadow.B"):null;this.currentRenderTarget=e,this.resolveRenderTarget=t,this.historyRenderTarget=n;let a=this.resolveMaterial.uniforms;a.inputBuffer.value=e.texture,a.historyBuffer.value=n?.texture??null}copyShadow(){let e=this.shadow,t=this.currentMaterial.uniforms;for(let n=0;n<e.cascadeCount;++n){let a=e.cascades[n];t.inverseShadowMatrices.value[n].copy(a.inverseMatrix)}}copyReprojection(){let e=this.shadow,t=this.currentMaterial.uniforms;for(let n=0;n<e.cascadeCount;++n){let a=e.cascades[n];t.reprojectionMatrices.value[n].copy(a.matrix)}}swapBuffers(){Ct(this.historyRenderTarget!=null),Ct(this.resolveRenderTarget!=null);let e=this.historyRenderTarget,t=this.resolveRenderTarget;this.resolveRenderTarget=e,this.historyRenderTarget=t,this.resolveMaterial.uniforms.historyBuffer.value=t.texture}update(e,t,n){this.currentMaterial.uniforms.frame.value=t,this.copyShadow(),this.currentPass.render(e,null,this.currentRenderTarget),this.temporalPass&&(Ct(this.resolveRenderTarget!=null),this.resolvePass.render(e,null,this.resolveRenderTarget),this.copyReprojection(),this.swapBuffers())}setSize(e,t,n=this.shadow.cascadeCount){this.width=e,this.height=t,this.currentMaterial.cascadeCount=n,this.resolveMaterial.cascadeCount=n,this.currentMaterial.setSize(e,t),this.resolveMaterial.setSize(e,t),this.currentRenderTarget.setSize(e,t,this.temporalPass?n*2:n),this.resolveRenderTarget?.setSize(e,t,n),this.historyRenderTarget?.setSize(e,t,n)}get outputBuffer(){return this.temporalPass?(Ct(this.historyRenderTarget!=null),this.historyRenderTarget.texture):this.currentRenderTarget.texture}get temporalPass(){return this.currentMaterial.temporalPass}set temporalPass(e){e!==this.temporalPass&&(this.currentMaterial.temporalPass=e,this.initRenderTargets(),this.setSize(this.width,this.height))}};function jh(r){return{scatteringCoefficient:new x(1),absorptionCoefficient:new x(0),coverage:new x(.3),localWeatherTexture:new x(r.localWeatherTexture),localWeatherRepeat:new x(r.localWeatherRepeat),localWeatherOffset:new x(r.localWeatherOffset),shapeTexture:new x(r.shapeTexture),shapeRepeat:new x(r.shapeRepeat),shapeOffset:new x(r.shapeOffset),shapeDetailTexture:new x(r.shapeDetailTexture),shapeDetailRepeat:new x(r.shapeDetailRepeat),shapeDetailOffset:new x(r.shapeDetailOffset),turbulenceTexture:new x(r.turbulenceTexture),turbulenceRepeat:new x(r.turbulenceRepeat),turbulenceDisplacement:new x(350)}}function qh(){return{minLayerHeights:new x(new _e),maxLayerHeights:new x(new _e),minIntervalHeights:new x(new ae),maxIntervalHeights:new x(new ae),densityScales:new x(new _e),shapeAmounts:new x(new _e),shapeDetailAmounts:new x(new _e),weatherExponents:new x(new _e),shapeAlteringBiases:new x(new _e),coverageFilterWidths:new x(new _e),minHeight:new x(0),maxHeight:new x(0),shadowTopHeight:new x(0),shadowBottomHeight:new x(0),shadowLayerMask:new x(new _e),densityProfile:new x({expTerms:new _e,exponents:new _e,linearTerms:new _e,constantTerms:new _e})}}var kn=[0,0,0,0];function Jh(r,e){e.packValues("altitude",r.minLayerHeights.value),e.packSums("altitude","height",r.maxLayerHeights.value),e.packIntervalHeights(r.minIntervalHeights.value,r.maxIntervalHeights.value),e.packValues("densityScale",r.densityScales.value),e.packValues("shapeAmount",r.shapeAmounts.value),e.packValues("shapeDetailAmount",r.shapeDetailAmounts.value),e.packValues("weatherExponent",r.weatherExponents.value),e.packValues("shapeAlteringBias",r.shapeAlteringBiases.value),e.packValues("coverageFilterWidth",r.coverageFilterWidths.value);let t=r.densityProfile.value;e.packDensityProfiles("expTerm",t.expTerms),e.packDensityProfiles("exponent",t.exponents),e.packDensityProfiles("linearTerm",t.linearTerms),e.packDensityProfiles("constantTerm",t.constantTerms);let n=1/0,a=0,s=1/0,c=0;kn.fill(0);for(let d=0;d<e.length;++d){let{altitude:f,height:E,shadow:w}=e[d],y=f+E;E>0&&(f<n&&(n=f),w&&f<s&&(s=f),y>a&&(a=y),w&&y>c&&(c=y)),kn[d]=w?1:0}n!==1/0?(r.minHeight.value=n,r.maxHeight.value=a):(Ct(a===0),r.minHeight.value=0),s!==1/0?(r.shadowBottomHeight.value=s,r.shadowTopHeight.value=c):(Ct(c===0),r.shadowBottomHeight.value=0),r.shadowLayerMask.value.fromArray(kn)}function $h(r,e){return{bottomRadius:new x(r.bottomRadius),topRadius:new x(r.topRadius),worldToECEFMatrix:new x(e.worldToECEFMatrix),ecefToWorldMatrix:new x(e.ecefToWorldMatrix),altitudeCorrection:new x(e.altitudeCorrection),sunDirection:new x(e.sunDirection)}}var ed=`uniform sampler2D cloudsBuffer;

void mainImage(const vec4 inputColor, const vec2 uv, out vec4 outputColor) {
  #ifdef SKIP_RENDERING
  outputColor = inputColor;
  #else // SKIP_RENDERING
  vec4 clouds = texture(cloudsBuffer, uv);
  outputColor.rgb = inputColor.rgb * (1.0 - clouds.a) + clouds.rgb;
  outputColor.a = inputColor.a * (1.0 - clouds.a) + clouds.a;
  #endif // SKIP_RENDERING
}
`,td=Object.defineProperty,rd=(r,e,t,n)=>{for(var a=void 0,s=r.length-1,c;s>=0;s--)(c=r[s])&&(a=c(e,t,a)||a);return a&&td(e,t,a),a},zr=new ae,id=new se,nd=new Th,ad=["maxIterationCount","minStepSize","maxStepSize","maxRayDistance","perspectiveStepScale","minDensity","minExtinction","minTransmittance","maxIterationCountToSun","maxIterationCountToGround","minSecondaryStepSize","secondaryStepScale","maxShadowFilterRadius","maxShadowLengthIterationCount","minShadowLengthStepSize","maxShadowLengthRayDistance","hazeDensityScale","hazeExponent","hazeScatteringCoefficient","hazeAbsorptionCoefficient"],sd=["multiScatteringOctaves","accurateSunSkyLight","accuratePhaseFunction"],od=["maxIterationCount","minStepSize","maxStepSize","minDensity","minExtinction","minTransmittance","opticalDepthTailScale"],cd=["temporalJitter"],ld=["temporalPass"],ud=["cascadeCount","mapSize","maxFar","farScale","splitMode","splitLambda"],pt={type:"change"},oo={resolutionScale:B.resolutionScale,width:ai.AUTO_SIZE,height:ai.AUTO_SIZE},Vr=class extends si{constructor(e=new qs,t,n=Ot.DEFAULT){super("CloudsEffect",ed,{attributes:fr.DEPTH,uniforms:new Map([["cloudsBuffer",new x(null)]])}),this.camera=e,this.atmosphere=n,this.cloudLayers=to.DEFAULT.clone(),this.correctAltitude=!0,this.localWeatherRepeat=new se().setScalar(100),this.localWeatherOffset=new se,this.shapeRepeat=new ae().setScalar(3e-4),this.shapeOffset=new ae,this.shapeDetailRepeat=new ae().setScalar(.006),this.shapeDetailOffset=new ae,this.turbulenceRepeat=new se().setScalar(20),this.worldToECEFMatrix=new de,this.ecefToWorldMatrix=new de,this.altitudeCorrection=new ae,this.sunDirection=new ae,this.localWeatherVelocity=new se,this.shapeVelocity=new ae,this.shapeDetailVelocity=new ae,this._atmosphereOverlay=null,this._atmosphereShadow=null,this._atmosphereShadowLength=null,this.events=new Ah,this.frame=0,this.shadowCascadeCount=0,this.shadowMapSize=new se,this.onResolutionChange=()=>{this.setSize(this.resolution.baseWidth,this.resolution.baseHeight)},this.skipRendering=!0;let{resolutionScale:a,width:s,height:c,resolutionX:d=s,resolutionY:f=c}={...oo,...t};this.shadowMaps=new Yn({cascadeCount:B.shadow.cascadeCount,mapSize:B.shadow.mapSize,splitLambda:.6}),this.parameterUniforms=jh({localWeatherTexture:this.proceduralLocalWeather?.texture??null,localWeatherRepeat:this.localWeatherRepeat,localWeatherOffset:this.localWeatherOffset,shapeTexture:this.proceduralShape?.texture??null,shapeRepeat:this.shapeRepeat,shapeOffset:this.shapeOffset,shapeDetailTexture:this.proceduralShapeDetail?.texture??null,shapeDetailRepeat:this.shapeDetailRepeat,shapeDetailOffset:this.shapeDetailOffset,turbulenceTexture:this.proceduralTurbulence?.texture??null,turbulenceRepeat:this.turbulenceRepeat}),this.layerUniforms=qh(),this.atmosphereUniforms=$h(n,{worldToECEFMatrix:this.worldToECEFMatrix,ecefToWorldMatrix:this.ecefToWorldMatrix,altitudeCorrection:this.altitudeCorrection,sunDirection:this.sunDirection});let E={shadow:this.shadowMaps,parameterUniforms:this.parameterUniforms,layerUniforms:this.layerUniforms,atmosphereUniforms:this.atmosphereUniforms};this.shadowPass=new Zn(E),this.shadowPass.mainCamera=e,this.cloudsPass=new Qn(E,n),this.cloudsPass.mainCamera=e,this.clouds=In(_n({},this.cloudsPass.currentMaterial,ad),this.cloudsPass.currentMaterial,sd),this.shadow=In(_n({},this.shadowPass.currentMaterial,od),this.shadowPass.currentMaterial,cd,this.shadowPass,ld,this.shadowMaps,ud),this.resolution=new ai(this,d,f,a),this.resolution.addEventListener("change",this.onResolutionChange)}get mainCamera(){return this.camera}set mainCamera(e){this.camera=e,this.shadowPass.mainCamera=e,this.cloudsPass.mainCamera=e}initialize(e,t,n){this.shadowPass.initialize(e,t,n),this.cloudsPass.initialize(e,t,n)}updateSharedUniforms(e){Jh(this.layerUniforms,this.cloudLayers);let{parameterUniforms:t}=this;t.localWeatherOffset.value.add(id.copy(this.localWeatherVelocity).multiplyScalar(e)),t.shapeOffset.value.add(zr.copy(this.shapeVelocity).multiplyScalar(e)),t.shapeDetailOffset.value.add(zr.copy(this.shapeDetailVelocity).multiplyScalar(e));let n=this.worldToECEFMatrix;this.ecefToWorldMatrix.copy(n).invert();let a=this.camera.getWorldPosition(zr).applyMatrix4(this.worldToECEFMatrix),s=this.altitudeCorrection;this.correctAltitude?$t(a,this.atmosphere.bottomRadius,this.ellipsoid,s):s.setScalar(0);let c=this.ellipsoid.getSurfaceNormal(a,zr),d=this.sunDirection.dot(c),f=Dn(1e6,1e3,d),E=nd.setFromMatrix4(n).transpose();this.shadowMaps.update(this.camera,zr.copy(this.sunDirection).applyMatrix3(E),f)}updateWeatherTextureChannels(){let e=this.cloudLayers.localWeatherChannels;this.cloudsPass.currentMaterial.localWeatherChannels=e,this.shadowPass.currentMaterial.localWeatherChannels=e}updateAtmosphereComposition(){let{shadowMaps:e,shadowPass:t,cloudsPass:n}=this,a=t.currentMaterial.uniforms,s=n.currentMaterial.uniforms,c=this._atmosphereOverlay,d=Object.assign(this._atmosphereOverlay??{},{map:n.outputBuffer});c!==d&&(this._atmosphereOverlay=d,pt.target=this,pt.property="atmosphereOverlay",this.events.dispatchEvent(pt));let f=this._atmosphereShadow,E=Object.assign(this._atmosphereShadow??{},{map:t.outputBuffer,mapSize:e.mapSize,cascadeCount:e.cascadeCount,intervals:s.shadowIntervals.value,matrices:s.shadowMatrices.value,inverseMatrices:a.inverseShadowMatrices.value,far:e.far,topHeight:s.shadowTopHeight.value});f!==E&&(this._atmosphereShadow=E,pt.target=this,pt.property="atmosphereShadow",this.events.dispatchEvent(pt));let w=this._atmosphereShadowLength,y=n.shadowLengthBuffer!=null?Object.assign(this._atmosphereShadowLength??{},{map:n.shadowLengthBuffer}):null;w!==y&&(this._atmosphereShadowLength=y,pt.target=this,pt.property="atmosphereShadowLength",this.events.dispatchEvent(pt))}update(e,t,n=0){let{shadowMaps:a,shadowPass:s,cloudsPass:c}=this;if(a.cascadeCount!==this.shadowCascadeCount||!a.mapSize.equals(this.shadowMapSize)){let{width:d,height:f}=a.mapSize,E=a.cascadeCount;this.shadowMapSize.set(d,f),this.shadowCascadeCount=E,s.setSize(d,f,E),c.setShadowSize(d,f,E)}this.proceduralLocalWeather?.render(e,n),this.proceduralShape?.render(e,n),this.proceduralShapeDetail?.render(e,n),this.proceduralTurbulence?.render(e,n),++this.frame,this.updateSharedUniforms(n),this.updateWeatherTextureChannels(),s.update(e,this.frame,n),c.shadowBuffer=s.outputBuffer,c.update(e,this.frame,n),this.updateAtmosphereComposition(),this.uniforms.get("cloudsBuffer").value=this.cloudsPass.outputBuffer}setSize(e,t){let{resolution:n}=this;n.setBaseSize(e,t);let{width:a,height:s}=n;this.cloudsPass.setSize(a,s)}setDepthTexture(e,t){this.shadowPass.setDepthTexture(e,t),this.cloudsPass.setDepthTexture(e,t)}set qualityPreset(e){let{clouds:t,shadow:n,...a}=Ph[e];Object.assign(this,a),Object.assign(this.clouds,t),Object.assign(this.shadow,n)}get localWeatherTexture(){return this.proceduralLocalWeather??this.parameterUniforms.localWeatherTexture.value}set localWeatherTexture(e){e instanceof Vs||e==null?(this.proceduralLocalWeather=void 0,this.parameterUniforms.localWeatherTexture.value=e):(this.proceduralLocalWeather=e,this.parameterUniforms.localWeatherTexture.value=e.texture)}get shapeTexture(){return this.proceduralShape??this.parameterUniforms.shapeTexture.value}set shapeTexture(e){e instanceof Ys||e==null?(this.proceduralShape=void 0,this.parameterUniforms.shapeTexture.value=e):(this.proceduralShape=e,this.parameterUniforms.shapeTexture.value=e.texture)}get shapeDetailTexture(){return this.proceduralShapeDetail??this.parameterUniforms.shapeDetailTexture.value}set shapeDetailTexture(e){e instanceof Ys||e==null?(this.proceduralShapeDetail=void 0,this.parameterUniforms.shapeDetailTexture.value=e):(this.proceduralShapeDetail=e,this.parameterUniforms.shapeDetailTexture.value=e.texture)}get turbulenceTexture(){return this.proceduralTurbulence??this.parameterUniforms.turbulenceTexture.value}set turbulenceTexture(e){e instanceof Vs||e==null?(this.proceduralTurbulence=void 0,this.parameterUniforms.turbulenceTexture.value=e):(this.proceduralTurbulence=e,this.parameterUniforms.turbulenceTexture.value=e.texture)}get stbnTexture(){return this.cloudsPass.currentMaterial.uniforms.stbnTexture.value}set stbnTexture(e){this.cloudsPass.currentMaterial.uniforms.stbnTexture.value=e,this.shadowPass.currentMaterial.uniforms.stbnTexture.value=e}get resolutionScale(){return this.resolution.scale}set resolutionScale(e){this.resolution.scale=e}get temporalUpscale(){return this.cloudsPass.temporalUpscale}set temporalUpscale(e){this.cloudsPass.temporalUpscale=e}get lightShafts(){return this.cloudsPass.lightShafts}set lightShafts(e){this.cloudsPass.lightShafts=e}get shapeDetail(){return this.cloudsPass.currentMaterial.shapeDetail}set shapeDetail(e){this.cloudsPass.currentMaterial.shapeDetail=e,this.shadowPass.currentMaterial.shapeDetail=e}get turbulence(){return this.cloudsPass.currentMaterial.turbulence}set turbulence(e){this.cloudsPass.currentMaterial.turbulence=e,this.shadowPass.currentMaterial.turbulence=e}get haze(){return this.cloudsPass.currentMaterial.haze}set haze(e){this.cloudsPass.currentMaterial.haze=e}get scatteringCoefficient(){return this.parameterUniforms.scatteringCoefficient.value}set scatteringCoefficient(e){this.parameterUniforms.scatteringCoefficient.value=e}get absorptionCoefficient(){return this.parameterUniforms.absorptionCoefficient.value}set absorptionCoefficient(e){this.parameterUniforms.absorptionCoefficient.value=e}get coverage(){return this.parameterUniforms.coverage.value}set coverage(e){this.parameterUniforms.coverage.value=e}get turbulenceDisplacement(){return this.parameterUniforms.turbulenceDisplacement.value}set turbulenceDisplacement(e){this.parameterUniforms.turbulenceDisplacement.value=e}get scatterAnisotropy1(){return this.cloudsPass.currentMaterial.scatterAnisotropy1}set scatterAnisotropy1(e){this.cloudsPass.currentMaterial.scatterAnisotropy1=e}get scatterAnisotropy2(){return this.cloudsPass.currentMaterial.scatterAnisotropy2}set scatterAnisotropy2(e){this.cloudsPass.currentMaterial.scatterAnisotropy2=e}get scatterAnisotropyMix(){return this.cloudsPass.currentMaterial.scatterAnisotropyMix}set scatterAnisotropyMix(e){this.cloudsPass.currentMaterial.scatterAnisotropyMix=e}get skyLightScale(){return this.cloudsPass.currentMaterial.uniforms.skyLightScale.value}set skyLightScale(e){this.cloudsPass.currentMaterial.uniforms.skyLightScale.value=e}get groundBounceScale(){return this.cloudsPass.currentMaterial.uniforms.groundBounceScale.value}set groundBounceScale(e){this.cloudsPass.currentMaterial.uniforms.groundBounceScale.value=e}get powderScale(){return this.cloudsPass.currentMaterial.uniforms.powderScale.value}set powderScale(e){this.cloudsPass.currentMaterial.uniforms.powderScale.value=e}get powderExponent(){return this.cloudsPass.currentMaterial.uniforms.powderExponent.value}set powderExponent(e){this.cloudsPass.currentMaterial.uniforms.powderExponent.value=e}get atmosphereOverlay(){return this._atmosphereOverlay}get atmosphereShadow(){return this._atmosphereShadow}get atmosphereShadowLength(){return this._atmosphereShadowLength}get irradianceTexture(){return this.cloudsPass.currentMaterial.irradianceTexture}set irradianceTexture(e){this.cloudsPass.currentMaterial.irradianceTexture=e}get scatteringTexture(){return this.cloudsPass.currentMaterial.scatteringTexture}set scatteringTexture(e){this.cloudsPass.currentMaterial.scatteringTexture=e}get transmittanceTexture(){return this.cloudsPass.currentMaterial.transmittanceTexture}set transmittanceTexture(e){this.cloudsPass.currentMaterial.transmittanceTexture=e}get singleMieScatteringTexture(){return this.cloudsPass.currentMaterial.singleMieScatteringTexture}set singleMieScatteringTexture(e){this.cloudsPass.currentMaterial.singleMieScatteringTexture=e}get higherOrderScatteringTexture(){return this.cloudsPass.currentMaterial.higherOrderScatteringTexture}set higherOrderScatteringTexture(e){this.cloudsPass.currentMaterial.higherOrderScatteringTexture=e}get ellipsoid(){return this.cloudsPass.currentMaterial.ellipsoid}set ellipsoid(e){this.cloudsPass.currentMaterial.ellipsoid=e}get sunAngularRadius(){return this.cloudsPass.currentMaterial.sunAngularRadius}set sunAngularRadius(e){this.cloudsPass.currentMaterial.sunAngularRadius=e}};rd([V("SKIP_RENDERING")],Vr.prototype,"skipRendering");var Hi="45a1c6c1bb9fd38b3680fd120795ff4c32df68ff",hd=`https://media.githubusercontent.com/media/takram-design-engineering/three-geospatial/${Hi}/packages/clouds/assets/local_weather.png`,dd=`https://media.githubusercontent.com/media/takram-design-engineering/three-geospatial/${Hi}/packages/clouds/assets/shape.bin`,fd=`https://media.githubusercontent.com/media/takram-design-engineering/three-geospatial/${Hi}/packages/clouds/assets/shape_detail.bin`,md=`https://media.githubusercontent.com/media/takram-design-engineering/three-geospatial/${Hi}/packages/clouds/assets/turbulence.png`;import{Camera as mT,RawShaderMaterial as pT,Uniform as gT,GLSL3 as vT,Mesh as AT,PlaneGeometry as TT,WebGL3DRenderTarget as ST,RedFormat as xT,LinearFilter as ET,RepeatWrapping as wT,NoColorSpace as yT,WebGLRenderTarget as CT,RGBAFormat as DT,LinearMipMapLinearFilter as RT}from"three";export{Ot as AtmosphereParameters,Vr as CloudsEffect,Pi as PrecomputedTexturesLoader,oi as STBNLoader};
/*! Bundled license information:

postprocessing/build/index.js:
  (**
   * postprocessing v6.39.6 build Sun Nov 01 2026
   * https://github.com/pmndrs/postprocessing
   * Copyright 2015-2026 Raoul van Rüschen
   * @license Zlib
   *)

three/examples/jsm/libs/fflate.module.js:
  (*!
  fflate - fast JavaScript compression/decompression
  <https://101arrowz.github.io/fflate>
  Licensed under MIT. https://github.com/101arrowz/fflate/blob/master/LICENSE
  version 0.8.3
  *)

@takram/three-atmosphere/build/shared.js:
  (**
      @preserve

      Astronomy library for JavaScript (browser and Node.js).
      https://github.com/cosinekitty/astronomy

      MIT License

      Copyright (c) 2019-2023 Don Cross <cosinekitty@gmail.com>

      Permission is hereby granted, free of charge, to any person obtaining a copy
      of this software and associated documentation files (the "Software"), to deal
      in the Software without restriction, including without limitation the rights
      to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
      copies of the Software, and to permit persons to whom the Software is
      furnished to do so, subject to the following conditions:

      The above copyright notice and this permission notice shall be included in all
      copies or substantial portions of the Software.

      THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
      IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
      FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
      AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
      LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
      OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
      SOFTWARE.
  *)
  (**
   * @fileoverview Astronomy calculation library for browser scripting and Node.js.
   * @author Don Cross <cosinekitty@gmail.com>
   * @license MIT
   *)
*/
