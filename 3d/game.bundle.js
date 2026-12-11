(()=>{var Km=0,Xu=1,Jm=2;var ko=1,Tc=2,Ea=3,zi=0,Un=1,Hn=2,Mr=0,Aa=1,$u=2,qu=3,Yu=4,jm=5;var br=100,Qm=101,e0=102,t0=103,n0=104,i0=200,s0=201,r0=202,a0=203,Zu=204,Ku=205,o0=206,l0=207,c0=208,h0=209,u0=210,f0=211,d0=212,p0=213,m0=214,Ql=0,ec=1,tc=2,la=3,nc=4,ic=5,sc=6,rc=7,Ju=0,g0=1,_0=2,Hi=0,ju=1,Qu=2,ef=3,zo=4,tf=5,nf=6,sf=7,Uu="attached",x0="detached",rf=300,Sr=301,Ra=302,Ec=303,Ac=304,Ui=1e3,ai=1001,ca=1002,qt=1003,Rc=1004;var wr=1005;var sn=1006,Ca=1007;var li=1008;var Gn=1009,af=1010,of=1011,Pa=1012,Cc=1013,Mi=1014,Kn=1015,bi=1016,Pc=1017,Ic=1018,Tr=1020,lf=35902,cf=35899,hf=1021,uf=1022,ci=1023,as=1026,gs=1027,Lc=1028,Nc=1029,Hs=1030,Dc=1031;var Uc=1033,Ho=33776,Go=33777,Vo=33778,Wo=33779,Fc=35840,Oc=35841,Bc=35842,kc=35843,zc=36196,Hc=37492,Gc=37496,Vc=37488,Wc=37489,Xo=37490,Xc=37491,$c=37808,qc=37809,Yc=37810,Zc=37811,Kc=37812,Jc=37813,jc=37814,Qc=37815,eh=37816,th=37817,nh=37818,ih=37819,sh=37820,rh=37821,ah=36492,oh=36494,lh=36495,ch=36283,hh=36284,$o=36285,uh=36286,qo=2200,Yo=2201,v0=2202,hr=2300,ur=2301,Jl=2302,Fu=2303,or=2400,lr=2401,uo=2402,fh=2500,y0=2501,ff=0,Zo=1,Ia=2,M0=3200;var dh=0,b0=1,_s="",Dt="srgb",In="srgb-linear",fo="linear",gt="srgb";var jl=7680;var S0=519,w0=512,T0=513,E0=514,df=515,A0=516,R0=517,pf=518,mf=519,gf=35044,_f=35048;var xf="300 es",oi=2e3,ha=2001;function rx(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function ax(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function ua(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function C0(){let n=ua("canvas");return n.style.display="block",n}var am={},fa=null;function po(...n){let e="THREE."+n.shift();fa?fa("log",e,...n):console.log(e,...n)}function P0(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Ie(...n){n=P0(n);let e="THREE."+n.shift();if(fa)fa("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Xe(...n){n=P0(n);let e="THREE."+n.shift();if(fa)fa("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function cr(...n){let e=n.join(" ");e in am||(am[e]=!0,Ie(...n))}function I0(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var L0={[Ql]:Ql,[tc]:sc,[nc]:nc,[la]:ic,[ec]:ec,[sc]:tc,[rc]:rc,[ic]:la},vi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},bn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],om=1234567,co=Math.PI/180,fr=180/Math.PI;function Gi(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(bn[n&255]+bn[n>>8&255]+bn[n>>16&255]+bn[n>>24&255]+"-"+bn[e&255]+bn[e>>8&255]+"-"+bn[e>>16&15|64]+bn[e>>24&255]+"-"+bn[t&63|128]+bn[t>>8&255]+"-"+bn[t>>16&255]+bn[t>>24&255]+bn[i&255]+bn[i>>8&255]+bn[i>>16&255]+bn[i>>24&255]).toLowerCase()}function st(n,e,t){return Math.max(e,Math.min(t,n))}function vf(n,e){return(n%e+e)%e}function ox(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function lx(n,e,t){return n!==e?(t-n)/(e-n):0}function ho(n,e,t){return(1-t)*n+t*e}function cx(n,e,t,i){return ho(n,e,1-Math.exp(-t*i))}function hx(n,e=1){return e-Math.abs(vf(n,e*2)-e)}function ux(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function fx(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function dx(n,e){return n+Math.floor(Math.random()*(e-n+1))}function px(n,e){return n+Math.random()*(e-n)}function mx(n){return n*(.5-Math.random())}function gx(n){n!==void 0&&(om=n);let e=om+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function _x(n){return n*co}function xx(n){return n*fr}function vx(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function yx(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function yf(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Mx(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),h=a((e+i)/2),u=r((e-i)/2),f=a((e-i)/2),d=r((i-e)/2),g=a((i-e)/2);switch(s){case"XYX":n.set(o*h,l*u,l*f,o*c);break;case"YZY":n.set(l*f,o*h,l*u,o*c);break;case"ZXZ":n.set(l*u,l*f,o*h,o*c);break;case"XZX":n.set(o*h,l*g,l*d,o*c);break;case"YXY":n.set(l*d,o*h,l*g,o*c);break;case"ZYZ":n.set(l*g,l*d,o*h,o*c);break;default:Ie("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ph(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Mf(n,e){if(e.constructor===Float32Array)return n;let t=ph(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function bf(n,e){if(e.constructor===Float32Array)return n;let t=ph(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var mh={DEG2RAD:co,RAD2DEG:fr,generateUUID:Gi,clamp:st,euclideanModulo:vf,mapLinear:ox,inverseLerp:lx,lerp:ho,damp:cx,pingpong:hx,smoothstep:ux,smootherstep:fx,randInt:dx,randFloat:px,randFloatSpread:mx,seededRandom:gx,degToRad:_x,radToDeg:xx,isPowerOfTwo:vx,ceilPowerOfTwo:yx,floorPowerOfTwo:yf,setQuaternionFromProperEuler:Mx,normalize:bf,denormalize:Mf},Af=class Af{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(st(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(st(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Af.prototype.isVector2=!0;var Ve=Af,Xt=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],f=r[a+0],d=r[a+1],g=r[a+2],v=r[a+3];if(u!==v||l!==f||c!==d||h!==g){let _=l*f+c*d+h*g+u*v;_<0&&(f=-f,d=-d,g=-g,v=-v,_=-_);let m=1-o;if(_<.9995){let w=Math.acos(_),E=Math.sin(w);m=Math.sin(m*w)/E,o=Math.sin(o*w)/E,l=l*m+f*o,c=c*m+d*o,h=h*m+g*o,u=u*m+v*o}else{l=l*m+f*o,c=c*m+d*o,h=h*m+g*o,u=u*m+v*o;let w=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=w,c*=w,h*=w,u*=w}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[a],f=r[a+1],d=r[a+2],g=r[a+3];return e[t]=o*g+h*u+l*d-c*f,e[t+1]=l*g+h*f+c*u-o*d,e[t+2]=c*g+h*d+o*f-l*u,e[t+3]=h*g-o*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(s/2),u=o(r/2),f=l(i/2),d=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"YXZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"ZXY":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"ZYX":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"YZX":this._x=f*h*u+c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u-f*d*g;break;case"XZY":this._x=f*h*u-c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u+f*d*g;break;default:Ie("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=i+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-s)*d}else if(i>o&&i>u){let d=2*Math.sqrt(1+i-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-i-u);this._w=(r-c)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-i-o);this._w=(a-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(st(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-s*o,this._w=a*h-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Rf=class Rf{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(lm.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(lm.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),h=2*(o*t-r*s),u=2*(r*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this.z=st(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this.z=st(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(st(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return hu.copy(this).projectOnVector(e),this.sub(hu)}reflect(e){return this.sub(hu.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(st(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Rf.prototype.isVector3=!0;var F=Rf,hu=new F,lm=new Xt,Cf=class Cf{constructor(e,t,i,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],g=i[8],v=s[0],_=s[3],m=s[6],w=s[1],E=s[4],T=s[7],R=s[2],S=s[5],x=s[8];return r[0]=a*v+o*w+l*R,r[3]=a*_+o*E+l*S,r[6]=a*m+o*T+l*x,r[1]=c*v+h*w+u*R,r[4]=c*_+h*E+u*S,r[7]=c*m+h*T+u*x,r[2]=f*v+d*w+g*R,r[5]=f*_+d*E+g*S,r[8]=f*m+d*T+g*x,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,g=t*u+i*f+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/g;return e[0]=u*v,e[1]=(s*c-h*i)*v,e[2]=(o*i-s*a)*v,e[3]=f*v,e[4]=(h*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=d*v,e[7]=(i*l-c*t)*v,e[8]=(a*t-i*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return cr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(uu.makeScale(e,t)),this}rotate(e){return cr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(uu.makeRotation(-e)),this}translate(e,t){return cr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(uu.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Cf.prototype.isMatrix3=!0;var Ye=Cf,uu=new Ye,cm=new Ye().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),hm=new Ye().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function bx(){let n={enabled:!0,workingColorSpace:In,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===gt&&(s.r=rs(s.r),s.g=rs(s.g),s.b=rs(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===gt&&(s.r=oa(s.r),s.g=oa(s.g),s.b=oa(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===_s?fo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[In]:{primaries:e,whitePoint:i,transfer:fo,toXYZ:cm,fromXYZ:hm,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Dt},outputColorSpaceConfig:{drawingBufferColorSpace:Dt}},[Dt]:{primaries:e,whitePoint:i,transfer:gt,toXYZ:cm,fromXYZ:hm,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Dt}}}),n}var nt=bx();function rs(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function oa(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Vr,ac=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement=="undefined")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Vr===void 0&&(Vr=ua("canvas")),Vr.width=e.width,Vr.height=e.height;let s=Vr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Vr}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement!="undefined"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&e instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&e instanceof ImageBitmap){let t=ua("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=rs(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(rs(t[i]/255)*255):t[i]=rs(t[i]);return{data:t,width:e.width,height:e.height}}else return Ie("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Sx=0,da=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Sx++}),this.uuid=Gi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement!="undefined"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame!="undefined"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(fu(s[a].image)):r.push(fu(s[a]))}else r=fu(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function fu(n){return typeof HTMLImageElement!="undefined"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&n instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&n instanceof ImageBitmap?ac.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Ie("Texture: Unable to serialize Texture."),{})}var wx=0,du=new F,rn=class n extends vi{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=ai,s=ai,r=sn,a=li,o=ci,l=Gn,c=n.DEFAULT_ANISOTROPY,h=_s){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wx++}),this.uuid=Gi(),this.name="",this.source=new da(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ve(0,0),this.repeat=new Ve(1,1),this.center=new Ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ye,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(du).x}get height(){return this.source.getSize(du).y}get depth(){return this.source.getSize(du).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Ie(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ie(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==rf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ui:e.x=e.x-Math.floor(e.x);break;case ai:e.x=e.x<0?0:1;break;case ca:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ui:e.y=e.y-Math.floor(e.y);break;case ai:e.y=e.y<0?0:1;break;case ca:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};rn.DEFAULT_IMAGE=null;rn.DEFAULT_MAPPING=rf;rn.DEFAULT_ANISOTROPY=1;var Pf=class Pf{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],g=l[9],v=l[2],_=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-v)<.01&&Math.abs(g-_)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+v)<.1&&Math.abs(g+_)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let E=(c+1)/2,T=(d+1)/2,R=(m+1)/2,S=(h+f)/4,x=(u+v)/4,b=(g+_)/4;return E>T&&E>R?E<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(E),s=S/i,r=x/i):T>R?T<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(T),i=S/s,r=b/s):R<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),i=x/r,s=b/r),this.set(i,s,r,t),this}let w=Math.sqrt((_-g)*(_-g)+(u-v)*(u-v)+(f-h)*(f-h));return Math.abs(w)<.001&&(w=1),this.x=(_-g)/w,this.y=(u-v)/w,this.z=(f-h)/w,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=st(this.x,e.x,t.x),this.y=st(this.y,e.y,t.y),this.z=st(this.z,e.z,t.z),this.w=st(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=st(this.x,e,t),this.y=st(this.y,e,t),this.z=st(this.z,e,t),this.w=st(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(st(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Pf.prototype.isVector4=!0;var Mt=Pf,oc=class extends vi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:sn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Mt(0,0,e,t),this.scissorTest=!1,this.viewport=new Mt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new rn({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:sn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new da(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Yn=class extends oc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},mo=class extends rn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=qt,this.minFilter=qt,this.wrapR=ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var lc=class extends rn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=qt,this.minFilter=qt,this.wrapR=ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var wc=class wc{constructor(e,t,i,s,r,a,o,l,c,h,u,f,d,g,v,_){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,h,u,f,d,g,v,_)}set(e,t,i,s,r,a,o,l,c,h,u,f,d,g,v,_){let m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=g,m[11]=v,m[15]=_,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new wc().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/Wr.setFromMatrixColumn(e,0).length(),r=1/Wr.setFromMatrixColumn(e,1).length(),a=1/Wr.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=a*h,d=a*u,g=o*h,v=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+g*c,t[5]=f-v*c,t[9]=-o*l,t[2]=v-f*c,t[6]=g+d*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,g=c*h,v=c*u;t[0]=f+v*o,t[4]=g*o-d,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=d*o-g,t[6]=v+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,g=c*h,v=c*u;t[0]=f-v*o,t[4]=-a*u,t[8]=g+d*o,t[1]=d+g*o,t[5]=a*h,t[9]=v-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*h,d=a*u,g=o*h,v=o*u;t[0]=l*h,t[4]=g*c-d,t[8]=f*c+v,t[1]=l*u,t[5]=v*c+f,t[9]=d*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,d=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=v-f*u,t[8]=g*u+d,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*u+g,t[10]=f-v*u}else if(e.order==="XZY"){let f=a*l,d=a*c,g=o*l,v=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+v,t[5]=a*h,t[9]=d*u-g,t[2]=g*u-d,t[6]=o*h,t[10]=v*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Tx,e,Ex)}lookAt(e,t,i){let s=this.elements;return Xn.subVectors(e,t),Xn.lengthSq()===0&&(Xn.z=1),Xn.normalize(),Ps.crossVectors(i,Xn),Ps.lengthSq()===0&&(Math.abs(i.z)===1?Xn.x+=1e-4:Xn.z+=1e-4,Xn.normalize(),Ps.crossVectors(i,Xn)),Ps.normalize(),Sl.crossVectors(Xn,Ps),s[0]=Ps.x,s[4]=Sl.x,s[8]=Xn.x,s[1]=Ps.y,s[5]=Sl.y,s[9]=Xn.y,s[2]=Ps.z,s[6]=Sl.z,s[10]=Xn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],g=i[2],v=i[6],_=i[10],m=i[14],w=i[3],E=i[7],T=i[11],R=i[15],S=s[0],x=s[4],b=s[8],N=s[12],P=s[1],D=s[5],k=s[9],W=s[13],L=s[2],$=s[6],Y=s[10],V=s[14],ie=s[3],X=s[7],ee=s[11],se=s[15];return r[0]=a*S+o*P+l*L+c*ie,r[4]=a*x+o*D+l*$+c*X,r[8]=a*b+o*k+l*Y+c*ee,r[12]=a*N+o*W+l*V+c*se,r[1]=h*S+u*P+f*L+d*ie,r[5]=h*x+u*D+f*$+d*X,r[9]=h*b+u*k+f*Y+d*ee,r[13]=h*N+u*W+f*V+d*se,r[2]=g*S+v*P+_*L+m*ie,r[6]=g*x+v*D+_*$+m*X,r[10]=g*b+v*k+_*Y+m*ee,r[14]=g*N+v*W+_*V+m*se,r[3]=w*S+E*P+T*L+R*ie,r[7]=w*x+E*D+T*$+R*X,r[11]=w*b+E*k+T*Y+R*ee,r[15]=w*N+E*W+T*V+R*se,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],g=e[3],v=e[7],_=e[11],m=e[15],w=l*d-c*f,E=o*d-c*u,T=o*f-l*u,R=a*d-c*h,S=a*f-l*h,x=a*u-o*h;return t*(v*w-_*E+m*T)-i*(g*w-_*R+m*S)+s*(g*E-v*R+m*x)-r*(g*T-v*S+_*x)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-i*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],g=e[12],v=e[13],_=e[14],m=e[15],w=t*o-i*a,E=t*l-s*a,T=t*c-r*a,R=i*l-s*o,S=i*c-r*o,x=s*c-r*l,b=h*v-u*g,N=h*_-f*g,P=h*m-d*g,D=u*_-f*v,k=u*m-d*v,W=f*m-d*_,L=w*W-E*k+T*D+R*P-S*N+x*b;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let $=1/L;return e[0]=(o*W-l*k+c*D)*$,e[1]=(s*k-i*W-r*D)*$,e[2]=(v*x-_*S+m*R)*$,e[3]=(f*S-u*x-d*R)*$,e[4]=(l*P-a*W-c*N)*$,e[5]=(t*W-s*P+r*N)*$,e[6]=(_*T-g*x-m*E)*$,e[7]=(h*x-f*T+d*E)*$,e[8]=(a*k-o*P+c*b)*$,e[9]=(i*P-t*k-r*b)*$,e[10]=(g*S-v*T+m*w)*$,e[11]=(u*T-h*S-d*w)*$,e[12]=(o*N-a*D-l*b)*$,e[13]=(t*D-i*N+s*b)*$,e[14]=(v*E-g*R-_*w)*$,e[15]=(h*R-u*E+f*w)*$,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+i,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,g=r*u,v=a*h,_=a*u,m=o*u,w=l*c,E=l*h,T=l*u,R=i.x,S=i.y,x=i.z;return s[0]=(1-(v+m))*R,s[1]=(d+T)*R,s[2]=(g-E)*R,s[3]=0,s[4]=(d-T)*S,s[5]=(1-(f+m))*S,s[6]=(_+w)*S,s[7]=0,s[8]=(g+E)*x,s[9]=(_-w)*x,s[10]=(1-(f+v))*x,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=Wr.set(s[0],s[1],s[2]).length(),o=Wr.set(s[4],s[5],s[6]).length(),l=Wr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),gi.copy(this);let c=1/a,h=1/o,u=1/l;return gi.elements[0]*=c,gi.elements[1]*=c,gi.elements[2]*=c,gi.elements[4]*=h,gi.elements[5]*=h,gi.elements[6]*=h,gi.elements[8]*=u,gi.elements[9]*=u,gi.elements[10]*=u,t.setFromRotationMatrix(gi),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,s,r,a,o=oi,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),f=(t+e)/(t-e),d=(i+s)/(i-s),g,v;if(l)g=r/(a-r),v=a*r/(a-r);else if(o===oi)g=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===ha)g=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=oi,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),f=-(t+e)/(t-e),d=-(i+s)/(i-s),g,v;if(l)g=1/(a-r),v=a/(a-r);else if(o===oi)g=-2/(a-r),v=-(a+r)/(a-r);else if(o===ha)g=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};wc.prototype.isMatrix4=!0;var Be=wc,Wr=new F,gi=new Be,Tx=new F(0,0,0),Ex=new F(1,1,1),Ps=new F,Sl=new F,Xn=new F,um=new Be,fm=new Xt,yi=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(st(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-st(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(st(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-st(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(st(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-st(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Ie("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return um.makeRotationFromQuaternion(e),this.setFromRotationMatrix(um,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return fm.setFromEuler(this),this.setFromQuaternion(fm,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yi.DEFAULT_ORDER="XYZ";var pa=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Ax=0,dm=new F,Xr=new Xt,ji=new Be,wl=new F,Ja=new F,Rx=new F,Cx=new Xt,pm=new F(1,0,0),mm=new F(0,1,0),gm=new F(0,0,1),_m={type:"added"},Px={type:"removed"},$r={type:"childadded",child:null},pu={type:"childremoved",child:null},St=class n extends vi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ax++}),this.uuid=Gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new F,t=new yi,i=new Xt,s=new F(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Be},normalMatrix:{value:new Ye}}),this.matrix=new Be,this.matrixWorld=new Be,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new pa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Xr.setFromAxisAngle(e,t),this.quaternion.multiply(Xr),this}rotateOnWorldAxis(e,t){return Xr.setFromAxisAngle(e,t),this.quaternion.premultiply(Xr),this}rotateX(e){return this.rotateOnAxis(pm,e)}rotateY(e){return this.rotateOnAxis(mm,e)}rotateZ(e){return this.rotateOnAxis(gm,e)}translateOnAxis(e,t){return dm.copy(e).applyQuaternion(this.quaternion),this.position.add(dm.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(pm,e)}translateY(e){return this.translateOnAxis(mm,e)}translateZ(e){return this.translateOnAxis(gm,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ji.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?wl.copy(e):wl.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Ja.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ji.lookAt(Ja,wl,this.up):ji.lookAt(wl,Ja,this.up),this.quaternion.setFromRotationMatrix(ji),s&&(ji.extractRotation(s.matrixWorld),Xr.setFromRotationMatrix(ji),this.quaternion.premultiply(Xr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Xe("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(_m),$r.child=e,this.dispatchEvent($r),$r.child=null):Xe("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Px),pu.child=e,this.dispatchEvent(pu),pu.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ji.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ji.multiply(e.parent.matrixWorld)),e.applyMatrix4(ji),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(_m),$r.child=e,this.dispatchEvent($r),$r.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ja,e,Rx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ja,Cx,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),f=a(e.skeletons),d=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};St.DEFAULT_UP=new F(0,1,0);St.DEFAULT_MATRIX_AUTO_UPDATE=!0;St.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var yt=class extends St{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ix={type:"move"},ma=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new yt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new yt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new yt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let _=t.getJointPose(v,i),m=this._getHandJoint(c,v);_!==null&&(m.matrix.fromArray(_.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=_.radius),m.visible=_!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ix)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new yt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},N0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Is={h:0,s:0,l:0},Tl={h:0,s:0,l:0};function mu(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var we=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Dt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,nt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=nt.workingColorSpace){return this.r=e,this.g=t,this.b=i,nt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=nt.workingColorSpace){if(e=vf(e,1),t=st(t,0,1),i=st(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=mu(a,r,e+1/3),this.g=mu(a,r,e),this.b=mu(a,r,e-1/3)}return nt.colorSpaceToWorking(this,s),this}setStyle(e,t=Dt){function i(r){r!==void 0&&parseFloat(r)<1&&Ie("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ie("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ie("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Dt){let i=N0[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Ie("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=rs(e.r),this.g=rs(e.g),this.b=rs(e.b),this}copyLinearToSRGB(e){return this.r=oa(e.r),this.g=oa(e.g),this.b=oa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Dt){return nt.workingToColorSpace(Sn.copy(this),e),Math.round(st(Sn.r*255,0,255))*65536+Math.round(st(Sn.g*255,0,255))*256+Math.round(st(Sn.b*255,0,255))}getHexString(e=Dt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=nt.workingColorSpace){nt.workingToColorSpace(Sn.copy(this),t);let i=Sn.r,s=Sn.g,r=Sn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=nt.workingColorSpace){return nt.workingToColorSpace(Sn.copy(this),t),e.r=Sn.r,e.g=Sn.g,e.b=Sn.b,e}getStyle(e=Dt){nt.workingToColorSpace(Sn.copy(this),e);let t=Sn.r,i=Sn.g,s=Sn.b;return e!==Dt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Is),this.setHSL(Is.h+e,Is.s+t,Is.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Is),e.getHSL(Tl);let i=ho(Is.h,Tl.h,t),s=ho(Is.s,Tl.s,t),r=ho(Is.l,Tl.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Sn=new we;we.NAMES=N0;var go=class n{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new we(e),this.density=t}clone(){return new n(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var _o=class extends St{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new yi,this.environmentIntensity=1,this.environmentRotation=new yi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},_i=new F,Qi=new F,gu=new F,es=new F,qr=new F,Yr=new F,xm=new F,_u=new F,xu=new F,vu=new F,yu=new Mt,Mu=new Mt,bu=new Mt,ss=class n{constructor(e=new F,t=new F,i=new F){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),_i.subVectors(e,t),s.cross(_i);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){_i.subVectors(s,t),Qi.subVectors(i,t),gu.subVectors(e,t);let a=_i.dot(_i),o=_i.dot(Qi),l=_i.dot(gu),c=Qi.dot(Qi),h=Qi.dot(gu),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,g=(a*h-o*l)*f;return r.set(1-d-g,g,d)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,es)===null?!1:es.x>=0&&es.y>=0&&es.x+es.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,es)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,es.x),l.addScaledVector(a,es.y),l.addScaledVector(o,es.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return yu.setScalar(0),Mu.setScalar(0),bu.setScalar(0),yu.fromBufferAttribute(e,t),Mu.fromBufferAttribute(e,i),bu.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(yu,r.x),a.addScaledVector(Mu,r.y),a.addScaledVector(bu,r.z),a}static isFrontFacing(e,t,i,s){return _i.subVectors(i,t),Qi.subVectors(e,t),_i.cross(Qi).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _i.subVectors(this.c,this.b),Qi.subVectors(this.a,this.b),_i.cross(Qi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;qr.subVectors(s,i),Yr.subVectors(r,i),_u.subVectors(e,i);let l=qr.dot(_u),c=Yr.dot(_u);if(l<=0&&c<=0)return t.copy(i);xu.subVectors(e,s);let h=qr.dot(xu),u=Yr.dot(xu);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(i).addScaledVector(qr,a);vu.subVectors(e,r);let d=qr.dot(vu),g=Yr.dot(vu);if(g>=0&&d<=g)return t.copy(r);let v=d*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(Yr,o);let _=h*g-d*u;if(_<=0&&u-h>=0&&d-g>=0)return xm.subVectors(r,s),o=(u-h)/(u-h+(d-g)),t.copy(s).addScaledVector(xm,o);let m=1/(_+v+f);return a=v*m,o=f*m,t.copy(i).addScaledVector(qr,a).addScaledVector(Yr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Zn=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(xi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(xi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=xi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,xi):xi.fromBufferAttribute(r,a),xi.applyMatrix4(e.matrixWorld),this.expandByPoint(xi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),El.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),El.copy(i.boundingBox)),El.applyMatrix4(e.matrixWorld),this.union(El)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,xi),xi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ja),Al.subVectors(this.max,ja),Zr.subVectors(e.a,ja),Kr.subVectors(e.b,ja),Jr.subVectors(e.c,ja),Ls.subVectors(Kr,Zr),Ns.subVectors(Jr,Kr),ir.subVectors(Zr,Jr);let t=[0,-Ls.z,Ls.y,0,-Ns.z,Ns.y,0,-ir.z,ir.y,Ls.z,0,-Ls.x,Ns.z,0,-Ns.x,ir.z,0,-ir.x,-Ls.y,Ls.x,0,-Ns.y,Ns.x,0,-ir.y,ir.x,0];return!Su(t,Zr,Kr,Jr,Al)||(t=[1,0,0,0,1,0,0,0,1],!Su(t,Zr,Kr,Jr,Al))?!1:(Rl.crossVectors(Ls,Ns),t=[Rl.x,Rl.y,Rl.z],Su(t,Zr,Kr,Jr,Al))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,xi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(xi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ts[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ts[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ts[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ts[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ts[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ts[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ts[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ts[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ts),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ts=[new F,new F,new F,new F,new F,new F,new F,new F],xi=new F,El=new Zn,Zr=new F,Kr=new F,Jr=new F,Ls=new F,Ns=new F,ir=new F,ja=new F,Al=new F,Rl=new F,sr=new F;function Su(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){sr.fromArray(n,r);let o=s.x*Math.abs(sr.x)+s.y*Math.abs(sr.y)+s.z*Math.abs(sr.z),l=e.dot(sr),c=t.dot(sr),h=i.dot(sr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Jt=new F,Cl=new Ve,Lx=0,$t=class extends vi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Lx++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=gf,this.updateRanges=[],this.gpuType=Kn,this.version=0,this._normalizationScale=e!==void 0?ph(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Cl.fromBufferAttribute(this,t),Cl.applyMatrix3(e),this.setXY(t,Cl.x,Cl.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix3(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix4(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.applyNormalMatrix(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.transformDirection(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Mf(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):bf(e,this.array)}};var xo=class extends $t{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var vo=class extends $t{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Tt=class extends $t{constructor(e,t,i){super(new Float32Array(e),t,i)}},Nx=new Zn,Qa=new F,wu=new F,kn=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Nx.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Qa.subVectors(e,this.center);let t=Qa.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Qa,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(wu.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Qa.copy(e.center).add(wu)),this.expandByPoint(Qa.copy(e.center).sub(wu))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Dx=0,ri=new Be,Tu=new St,jr=new F,$n=new Zn,eo=new Zn,fn=new F,Ht=class n extends vi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Dx++}),this.uuid=Gi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(rx(e)?vo:xo)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Ye().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ri.makeRotationFromQuaternion(e),this.applyMatrix4(ri),this}rotateX(e){return ri.makeRotationX(e),this.applyMatrix4(ri),this}rotateY(e){return ri.makeRotationY(e),this.applyMatrix4(ri),this}rotateZ(e){return ri.makeRotationZ(e),this.applyMatrix4(ri),this}translate(e,t,i){return ri.makeTranslation(e,t,i),this.applyMatrix4(ri),this}scale(e,t,i){return ri.makeScale(e,t,i),this.applyMatrix4(ri),this}lookAt(e){return Tu.lookAt(e),Tu.updateMatrix(),this.applyMatrix4(Tu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(jr).negate(),this.translate(jr.x,jr.y,jr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Tt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ie("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Zn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Xe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];$n.setFromBufferAttribute(r),this.morphTargetsRelative?(fn.addVectors(this.boundingBox.min,$n.min),this.boundingBox.expandByPoint(fn),fn.addVectors(this.boundingBox.max,$n.max),this.boundingBox.expandByPoint(fn)):(this.boundingBox.expandByPoint($n.min),this.boundingBox.expandByPoint($n.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Xe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new kn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Xe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let i=this.boundingSphere.center;if($n.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];eo.setFromBufferAttribute(o),this.morphTargetsRelative?(fn.addVectors($n.min,eo.min),$n.expandByPoint(fn),fn.addVectors($n.max,eo.max),$n.expandByPoint(fn)):($n.expandByPoint(eo.min),$n.expandByPoint(eo.max))}$n.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)fn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(fn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)fn.fromBufferAttribute(o,c),l&&(jr.fromBufferAttribute(e,c),fn.add(jr)),s=Math.max(s,i.distanceToSquared(fn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Xe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Xe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new $t(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let N=0;N<i.count;N++)o[N]=new F,l[N]=new F;let h=new F,u=new F,f=new F,d=new Ve,g=new Ve,v=new Ve,_=new F,m=new F;function w(N,P,D){c[N]=c[P]=c[D]=1,h.fromBufferAttribute(i,N),u.fromBufferAttribute(i,P),f.fromBufferAttribute(i,D),d.fromBufferAttribute(r,N),g.fromBufferAttribute(r,P),v.fromBufferAttribute(r,D),u.sub(h),f.sub(h),g.sub(d),v.sub(d);let k=1/(g.x*v.y-v.x*g.y);isFinite(k)&&(_.copy(u).multiplyScalar(v.y).addScaledVector(f,-g.y).multiplyScalar(k),m.copy(f).multiplyScalar(g.x).addScaledVector(u,-v.x).multiplyScalar(k),o[N].add(_),o[P].add(_),o[D].add(_),l[N].add(m),l[P].add(m),l[D].add(m))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let N=0,P=E.length;N<P;++N){let D=E[N],k=D.start,W=D.count;for(let L=k,$=k+W;L<$;L+=3)w(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let T=new F,R=new F,S=new F,x=new F;function b(N){S.fromBufferAttribute(s,N),x.copy(S);let P=o[N];T.copy(P),T.sub(S.multiplyScalar(S.dot(P))).normalize(),R.crossVectors(x,P);let k=R.dot(l[N])<0?-1:1;a.setXYZW(N,T.x,T.y,T.z,k)}for(let N=0,P=i.count;N<P;++N)c[N]&&b(N);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new $t(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new F,r=new F,a=new F,o=new F,l=new F,c=new F,h=new F,u=new F;if(e)for(let f=0,d=e.count;f<d;f+=3){let g=e.getX(f+0),v=e.getX(f+1),_=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,_),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,_),o.add(h),l.add(h),c.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(_,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)fn.fromBufferAttribute(e,t),fn.normalize(),e.setXYZ(t,fn.x,fn.y,fn.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,g=0;for(let v=0,_=l.length;v<_;v++){o.isInterleavedBufferAttribute?d=l[v]*o.data.stride+o.offset:d=l[v]*h;for(let m=0;m<h;m++)f[g++]=c[d++]}return new $t(f,h,u)}if(this.index===null)return Ie("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,i);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},dr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=gf,this.updateRanges=[],this.version=0,this.uuid=Gi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=vm(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=vm(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function vm(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=Gi()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var Pn=new F,Fs=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s,this._normalizationScale=e!==void 0?ph(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Pn.fromBufferAttribute(this,t),Pn.applyMatrix4(e),this.setXYZ(t,Pn.x,Pn.y,Pn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Pn.fromBufferAttribute(this,t),Pn.applyNormalMatrix(e),this.setXYZ(t,Pn.x,Pn.y,Pn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Pn.fromBufferAttribute(this,t),Pn.transformDirection(e),this.setXYZ(t,Pn.x,Pn.y,Pn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){po("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new $t(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){po("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Mf(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):bf(e,this.data.array)}},Eu=new F,Ux=new F,Fx=new Ye,qn=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Eu.subVectors(i,t).cross(Ux.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(Eu),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Fx.getNormalMatrix(e),s=this.coplanarPoint(Eu).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Ox=0,Ln=class extends vi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ox++}),this.uuid=Gi(),this.name="",this.type="Material",this.blending=Aa,this.side=zi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Zu,this.blendDst=Ku,this.blendEquation=br,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new we(0,0,0),this.blendAlpha=0,this.depthFunc=la,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=S0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=jl,this.stencilZFail=jl,this.stencilZPass=jl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Ie(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ie(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new we().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new qn().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ve().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ve().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},pr=class extends Ln{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new we(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Qr,to=new F,ea=new F,ta=new F,na=new Ve,no=new Ve,D0=new Be,Pl=new F,io=new F,Il=new F,ym=new Ve,Au=new Ve,Mm=new Ve,ga=class extends St{constructor(e=new pr){if(super(),this.isSprite=!0,this.type="Sprite",Qr===void 0){Qr=new Ht;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new dr(t,5);Qr.setIndex([0,1,2,0,2,3]),Qr.setAttribute("position",new Fs(i,3,0,!1)),Qr.setAttribute("uv",new Fs(i,2,3,!1))}this.geometry=Qr,this.material=e,this.center=new Ve(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Xe('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ea.setFromMatrixScale(this.matrixWorld),D0.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ta.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ea.multiplyScalar(-ta.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let a=this.center;Ll(Pl.set(-.5,-.5,0),ta,a,ea,s,r),Ll(io.set(.5,-.5,0),ta,a,ea,s,r),Ll(Il.set(.5,.5,0),ta,a,ea,s,r),ym.set(0,0),Au.set(1,0),Mm.set(1,1);let o=e.ray.intersectTriangle(Pl,io,Il,!1,to);if(o===null&&(Ll(io.set(-.5,.5,0),ta,a,ea,s,r),Au.set(0,1),o=e.ray.intersectTriangle(Pl,Il,io,!1,to),o===null))return;let l=e.ray.origin.distanceTo(to);l<e.near||l>e.far||t.push({distance:l,point:to.clone(),uv:ss.getInterpolation(to,Pl,io,Il,ym,Au,Mm,new Ve),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function Ll(n,e,t,i,s,r){na.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(no.x=r*na.x-s*na.y,no.y=s*na.x+r*na.y):no.copy(na),n.copy(e),n.x+=no.x,n.y+=no.y,n.applyMatrix4(D0)}var ns=new F,Ru=new F,Nl=new F,Dl=new F,Os=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ns)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ns.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ns.copy(this.origin).addScaledVector(this.direction,t),ns.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Ru.copy(e).add(t).multiplyScalar(.5),Nl.copy(t).sub(e).normalize(),Dl.copy(this.origin).sub(Ru);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Nl),o=Dl.dot(this.direction),l=-Dl.dot(Nl),c=Dl.lengthSq(),h=Math.abs(1-a*a),u,f,d,g;if(h>0)if(u=a*l-o,f=a*o-l,g=r*h,u>=0)if(f>=-g)if(f<=g){let v=1/h;u*=v,f*=v,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Ru).addScaledVector(Nl,f),d}intersectSphere(e,t){if(e.radius<0)return null;ns.subVectors(e.center,this.origin);let i=ns.dot(this.direction),s=ns.dot(ns)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,a=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,a=(e.min.y-f.y)*h),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(o=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,ns)!==null}intersectTriangle(e,t,i,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,f=e.y-a.y,d=e.z-a.z,g=t.x-a.x,v=t.y-a.y,_=t.z-a.z,m=i.x-a.x,w=i.y-a.y,E=i.z-a.z,T=Math.abs(l),R=Math.abs(c),S=Math.abs(h),x,b,N,P,D,k,W,L,$,Y,V,ie;if(T>=R&&T>=S?(N=l,k=u,$=g,ie=m,l>=0?(x=c,b=h,P=f,D=d,W=v,L=_,Y=w,V=E):(x=h,b=c,P=d,D=f,W=_,L=v,Y=E,V=w)):R>=S?(N=c,k=f,$=v,ie=w,c>=0?(x=h,b=l,P=d,D=u,W=_,L=g,Y=E,V=m):(x=l,b=h,P=u,D=d,W=g,L=_,Y=m,V=E)):(N=h,k=d,$=_,ie=E,h>=0?(x=l,b=c,P=u,D=f,W=g,L=v,Y=m,V=w):(x=c,b=l,P=f,D=u,W=v,L=g,Y=w,V=m)),N===0)return null;let X=x/N,ee=b/N,se=1/N,be=P-X*k,Fe=D-ee*k,K=W-X*$,he=L-ee*$,Se=Y-X*ie,Ue=V-ee*ie,xe=Se*he-Ue*K,qe=be*Ue-Fe*Se,zt=K*Fe-he*be;if(s){if(xe<0||qe<0||zt<0)return null}else if((xe<0||qe<0||zt<0)&&(xe>0||qe>0||zt>0))return null;let ze=xe+qe+zt;if(ze===0)return null;let ft=se*(xe*k+qe*$+zt*ie);return(ze>0?ft<0:ft>0)?null:this.at(ft/ze,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Gt=class extends Ln{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new we(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yi,this.combine=Ju,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},bm=new Be,rr=new Os,Ul=new kn,Sm=new F,Fl=new F,Ol=new F,Bl=new F,Cu=new F,kl=new F,wm=new F,zl=new F,rt=class extends St{constructor(e=new Ht,t=new Gt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){kl.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Cu.fromBufferAttribute(u,e),a?kl.addScaledVector(Cu,h):kl.addScaledVector(Cu.sub(t),h))}t.add(kl)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ul.copy(i.boundingSphere),Ul.applyMatrix4(r),rr.copy(e.ray).recast(e.near),!(Ul.containsPoint(rr.origin)===!1&&(rr.intersectSphere(Ul,Sm)===null||rr.origin.distanceToSquared(Sm)>(e.far-e.near)**2))&&(bm.copy(r).invert(),rr.copy(e.ray).applyMatrix4(bm),!(i.boundingBox!==null&&rr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,rr)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){let _=f[g],m=a[_.materialIndex],w=Math.max(_.start,d.start),E=Math.min(o.count,Math.min(_.start+_.count,d.start+d.count));for(let T=w,R=E;T<R;T+=3){let S=o.getX(T),x=o.getX(T+1),b=o.getX(T+2);s=Hl(this,m,e,i,c,h,u,S,x,b),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=_.materialIndex,t.push(s))}}else{let g=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let _=g,m=v;_<m;_+=3){let w=o.getX(_),E=o.getX(_+1),T=o.getX(_+2);s=Hl(this,a,e,i,c,h,u,w,E,T),s&&(s.faceIndex=Math.floor(_/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){let _=f[g],m=a[_.materialIndex],w=Math.max(_.start,d.start),E=Math.min(l.count,Math.min(_.start+_.count,d.start+d.count));for(let T=w,R=E;T<R;T+=3){let S=T,x=T+1,b=T+2;s=Hl(this,m,e,i,c,h,u,S,x,b),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=_.materialIndex,t.push(s))}}else{let g=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let _=g,m=v;_<m;_+=3){let w=_,E=_+1,T=_+2;s=Hl(this,a,e,i,c,h,u,w,E,T),s&&(s.faceIndex=Math.floor(_/3),t.push(s))}}}};function Bx(n,e,t,i,s,r,a,o){let l;if(e.side===Un?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===zi,o),l===null)return null;zl.copy(o),zl.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(zl);return c<t.near||c>t.far?null:{distance:c,point:zl.clone(),object:n}}function Hl(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,Fl),n.getVertexPosition(l,Ol),n.getVertexPosition(c,Bl);let h=Bx(n,e,t,i,Fl,Ol,Bl,wm);if(h){let u=new F;ss.getBarycoord(wm,Fl,Ol,Bl,u),s&&(h.uv=ss.getInterpolatedAttribute(s,o,l,c,u,new Ve)),r&&(h.uv1=ss.getInterpolatedAttribute(r,o,l,c,u,new Ve)),a&&(h.normal=ss.getInterpolatedAttribute(a,o,l,c,u,new F),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new F,materialIndex:0};ss.getNormal(Fl,Ol,Bl,f.normal),h.face=f,h.barycoord=u}return h}var so=new Mt,Tm=new Mt,Em=new Mt,kx=new Mt,Am=new Be,Gl=new F,Pu=new kn,Rm=new Be,Iu=new Os,yo=class extends rt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Uu,this.bindMatrix=new Be,this.bindMatrixInverse=new Be,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Zn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Gl),this.boundingBox.expandByPoint(Gl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new kn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Gl),this.boundingSphere.expandByPoint(Gl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let i=this.material,s=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Pu.copy(this.boundingSphere),Pu.applyMatrix4(s),e.ray.intersectsSphere(Pu)!==!1&&(Rm.copy(s).invert(),Iu.copy(e.ray).applyMatrix4(Rm),!(this.boundingBox!==null&&Iu.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Iu)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Mt,t=this.geometry.attributes.skinWeight;for(let i=0,s=t.count;i<s;i++){e.fromBufferAttribute(t,i);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Uu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===x0?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ie("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,s=this.geometry;Tm.fromBufferAttribute(s.attributes.skinIndex,e),Em.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(so.copy(t),t.set(0,0,0,0)):(so.set(t.x,t.y,t.z,1),t.set(0,0,0)),so.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Em.getComponent(r);if(a!==0){let o=Tm.getComponent(r);Am.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),t.addScaledVector(kx.copy(so).applyMatrix4(Am),a)}}return t.isVector4&&(t.w=so.w),t.applyMatrix4(this.bindMatrixInverse)}},_a=class extends St{constructor(){super(),this.isBone=!0,this.type="Bone"}},xa=class extends rn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=qt,h=qt,u,f){super(null,a,o,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Cm=new Be,zx=new Be,Mo=class n{constructor(e=[],t=[]){this.uuid=Gi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Ie("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,s=this.bones.length;i<s;i++)this.boneInverses.push(new Be)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new Be;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:zx;Cm.multiplyMatrices(o,t[r]),Cm.toArray(i,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new n(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new xa(t,e,e,ci,Kn);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,s=e.bones.length;i<s;i++){let r=e.bones[i],a=t[r];a===void 0&&(Ie("Skeleton: No bone found with UUID:",r),a=new _a),this.bones.push(a),this.boneInverses.push(new Be().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=i[s];e.boneInverses.push(o.toArray())}return e}},os=class extends $t{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ia=new Be,Pm=new Be,Vl=[],Im=new Zn,Hx=new Be,ro=new rt,ao=new kn,ls=class extends rt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new os(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Hx)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Zn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ia),Im.copy(e.boundingBox).applyMatrix4(ia),this.boundingBox.union(Im)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new kn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ia),ao.copy(e.boundingSphere).applyMatrix4(ia),this.boundingSphere.union(ao)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(ro.geometry=this.geometry,ro.material=this.material,ro.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ao.copy(this.boundingSphere),ao.applyMatrix4(i),e.ray.intersectsSphere(ao)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ia),Pm.multiplyMatrices(i,ia),ro.matrixWorld=Pm,ro.raycast(e,Vl);for(let a=0,o=Vl.length;a<o;a++){let l=Vl[a];l.instanceId=r,l.object=this,t.push(l)}Vl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new os(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new xa(new Float32Array(s*this.count),s,this.count,Lc,Kn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ar=new kn,Gx=new Ve(.5,.5),Wl=new F,Bs=class{constructor(e=new qn,t=new qn,i=new qn,s=new qn,r=new qn,a=new qn){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=oi,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],g=r[8],v=r[9],_=r[10],m=r[11],w=r[12],E=r[13],T=r[14],R=r[15];if(s[0].setComponents(c-a,d-h,m-g,R-w).normalize(),s[1].setComponents(c+a,d+h,m+g,R+w).normalize(),s[2].setComponents(c+o,d+u,m+v,R+E).normalize(),s[3].setComponents(c-o,d-u,m-v,R-E).normalize(),i)s[4].setComponents(l,f,_,T).normalize(),s[5].setComponents(c-l,d-f,m-_,R-T).normalize();else if(s[4].setComponents(c-l,d-f,m-_,R-T).normalize(),t===oi)s[5].setComponents(c+l,d+f,m+_,R+T).normalize();else if(t===ha)s[5].setComponents(l,f,_,T).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ar.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ar.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ar)}intersectsSprite(e){ar.center.set(0,0,0);let t=Gx.distanceTo(e.center);return ar.radius=.7071067811865476+t,ar.applyMatrix4(e.matrixWorld),this.intersectsSphere(ar)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Wl.x=s.normal.x>0?e.max.x:e.min.x,Wl.y=s.normal.y>0?e.max.y:e.min.y,Wl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Wl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Lm=new Be,cc=class n{constructor(){this.coordinateSystem=oi,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Lm.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Bs),i[s].setFromProjectionMatrix(Lm,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Bs),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var va=class extends Ln{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new we(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},hc=new F,uc=new F,Nm=new Be,oo=new Os,Xl=new kn,Lu=new F,Dm=new F,mr=class extends St{constructor(e=new Ht,t=new va){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)hc.fromBufferAttribute(t,s-1),uc.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=hc.distanceTo(uc);e.setAttribute("lineDistance",new Tt(i,1))}else Ie("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Xl.copy(i.boundingSphere),Xl.applyMatrix4(s),Xl.radius+=r,e.ray.intersectsSphere(Xl)===!1)return;Nm.copy(s).invert(),oo.copy(e.ray).applyMatrix4(Nm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=i.index,f=i.attributes.position;if(h!==null){let d=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let v=d,_=g-1;v<_;v+=c){let m=h.getX(v),w=h.getX(v+1),E=$l(this,e,oo,l,m,w,v);E&&t.push(E)}if(this.isLineLoop){let v=h.getX(g-1),_=h.getX(d),m=$l(this,e,oo,l,v,_,g-1);m&&t.push(m)}}else{let d=Math.max(0,a.start),g=Math.min(f.count,a.start+a.count);for(let v=d,_=g-1;v<_;v+=c){let m=$l(this,e,oo,l,v,v+1,v);m&&t.push(m)}if(this.isLineLoop){let v=$l(this,e,oo,l,g-1,d,g-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function $l(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(hc.fromBufferAttribute(o,s),uc.fromBufferAttribute(o,r),t.distanceSqToSegment(hc,uc,Lu,Dm)>i)return;Lu.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Lu);if(!(c<e.near||c>e.far))return{distance:c,point:Dm.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var Um=new F,Fm=new F,bo=class extends mr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)Um.fromBufferAttribute(t,s),Fm.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Um.distanceTo(Fm);e.setAttribute("lineDistance",new Tt(i,1))}else Ie("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},So=class extends mr{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},ya=class extends Ln{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new we(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Om=new Be,Ou=new Os,ql=new kn,Yl=new F,wo=class extends St{constructor(e=new Ht,t=new ya){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ql.copy(i.boundingSphere),ql.applyMatrix4(s),ql.radius+=r,e.ray.intersectsSphere(ql)===!1)return;Om.copy(s).invert(),Ou.copy(e.ray).applyMatrix4(Om);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let g=f,v=d;g<v;g++){let _=c.getX(g);Yl.fromBufferAttribute(u,_),Bm(Yl,_,l,s,e,t,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let g=f,v=d;g<v;g++)Yl.fromBufferAttribute(u,g),Bm(Yl,g,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Bm(n,e,t,i,s,r,a){let o=Ou.distanceSqToPoint(n);if(o<t){let l=new F;Ou.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var To=class extends rn{constructor(e=[],t=Sr,i,s,r,a,o,l,c,h){super(e,t,i,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ks=class extends rn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var cs=class extends rn{constructor(e,t,i=Mi,s,r,a,o=qt,l=qt,c,h=as,u=1){if(h!==as&&h!==gs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new da(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Eo=class extends cs{constructor(e,t=Mi,i=Sr,s,r,a=qt,o=qt,l,c=as){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,i,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ao=class extends rn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},dn=class n extends Ht{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;g("z","y","x",-1,-1,i,t,e,a,r,0),g("z","y","x",1,-1,i,t,-e,a,r,1),g("x","z","y",1,1,e,i,t,s,a,2),g("x","z","y",1,-1,e,i,-t,s,a,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Tt(c,3)),this.setAttribute("normal",new Tt(h,3)),this.setAttribute("uv",new Tt(u,2));function g(v,_,m,w,E,T,R,S,x,b,N){let P=T/x,D=R/b,k=T/2,W=R/2,L=S/2,$=x+1,Y=b+1,V=0,ie=0,X=new F;for(let ee=0;ee<Y;ee++){let se=ee*D-W;for(let be=0;be<$;be++){let Fe=be*P-k;X[v]=Fe*w,X[_]=se*E,X[m]=L,c.push(X.x,X.y,X.z),X[v]=0,X[_]=0,X[m]=S>0?1:-1,h.push(X.x,X.y,X.z),u.push(be/x),u.push(1-ee/b),V+=1}}for(let ee=0;ee<b;ee++)for(let se=0;se<x;se++){let be=f+se+$*ee,Fe=f+se+$*(ee+1),K=f+(se+1)+$*(ee+1),he=f+(se+1)+$*ee;l.push(be,Fe,he),l.push(Fe,K,he),ie+=6}o.addGroup(d,ie,N),d+=ie,f+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Ro=class n extends Ht{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],g=0,v=[],_=i/2,m=0;w(),a===!1&&(e>0&&E(!0),t>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new Tt(u,3)),this.setAttribute("normal",new Tt(f,3)),this.setAttribute("uv",new Tt(d,2));function w(){let T=new F,R=new F,S=0,x=(t-e)/i;for(let b=0;b<=r;b++){let N=[],P=b/r,D=P*(t-e)+e;for(let k=0;k<=s;k++){let W=k/s,L=W*l+o,$=Math.sin(L),Y=Math.cos(L);R.x=D*$,R.y=-P*i+_,R.z=D*Y,u.push(R.x,R.y,R.z),T.set($,x,Y).normalize(),f.push(T.x,T.y,T.z),d.push(W,1-P),N.push(g++)}v.push(N)}for(let b=0;b<s;b++)for(let N=0;N<r;N++){let P=v[N][b],D=v[N+1][b],k=v[N+1][b+1],W=v[N][b+1];(e>0||N!==0)&&(h.push(P,D,W),S+=3),(t>0||N!==r-1)&&(h.push(D,k,W),S+=3)}c.addGroup(m,S,0),m+=S}function E(T){let R=g,S=new Ve,x=new F,b=0,N=T===!0?e:t,P=T===!0?1:-1;for(let k=1;k<=s;k++)u.push(0,_*P,0),f.push(0,P,0),d.push(.5,.5),g++;let D=g;for(let k=0;k<=s;k++){let L=k/s*l+o,$=Math.cos(L),Y=Math.sin(L);x.x=N*Y,x.y=_*P,x.z=N*$,u.push(x.x,x.y,x.z),f.push(0,P,0),S.x=$*.5+.5,S.y=Y*.5*P+.5,d.push(S.x,S.y),g++}for(let k=0;k<s;k++){let W=R+k,L=D+k;T===!0?h.push(L,L+1,W):h.push(L+1,L,W),b+=3}c.addGroup(m,b,T===!0?1:2),m+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Fi=class n extends Ht{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,h=l+1,u=e/o,f=t/l,d=[],g=[],v=[],_=[];for(let m=0;m<h;m++){let w=m*f-a;for(let E=0;E<c;E++){let T=E*u-r;g.push(T,-w,0),v.push(0,0,1),_.push(E/o),_.push(1-m/l)}}for(let m=0;m<l;m++)for(let w=0;w<o;w++){let E=w+c*m,T=w+c*(m+1),R=w+1+c*(m+1),S=w+1+c*m;d.push(E,T,S),d.push(T,R,S)}this.setIndex(d),this.setAttribute("position",new Tt(g,3)),this.setAttribute("normal",new Tt(v,3)),this.setAttribute("uv",new Tt(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Ma=class n extends Ht{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=e,f=(t-e)/s,d=new F,g=new Ve;for(let v=0;v<=s;v++){for(let _=0;_<=i;_++){let m=r+_/i*a;d.x=u*Math.cos(m),d.y=u*Math.sin(m),l.push(d.x,d.y,d.z),c.push(0,0,1),g.x=(d.x/t+1)/2,g.y=(d.y/t+1)/2,h.push(g.x,g.y)}u+=f}for(let v=0;v<s;v++){let _=v*(i+1);for(let m=0;m<i;m++){let w=m+_,E=w,T=w+i+1,R=w+i+2,S=w+1;o.push(E,T,S),o.push(T,R,S)}}this.setIndex(o),this.setAttribute("position",new Tt(l,3)),this.setAttribute("normal",new Tt(c,3)),this.setAttribute("uv",new Tt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Co=class n extends Ht{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new F,f=new F,d=[],g=[],v=[],_=[];for(let m=0;m<=i;m++){let w=[],E=m/i,T=a+E*o,R=e*Math.cos(T),S=Math.sqrt(e*e-R*R),x=0;m===0&&a===0?x=.5/t:m===i&&l===Math.PI&&(x=-.5/t);for(let b=0;b<=t;b++){let N=b/t,P=s+N*r;u.x=-S*Math.cos(P),u.y=R,u.z=S*Math.sin(P),g.push(u.x,u.y,u.z),f.copy(u).normalize(),v.push(f.x,f.y,f.z),_.push(N+x,1-E),w.push(c++)}h.push(w)}for(let m=0;m<i;m++)for(let w=0;w<t;w++){let E=h[m][w+1],T=h[m][w],R=h[m+1][w],S=h[m+1][w+1];(m!==0||a>0)&&d.push(E,T,S),(m!==i-1||l<Math.PI)&&d.push(T,R,S)}this.setIndex(d),this.setAttribute("position",new Tt(g,3)),this.setAttribute("normal",new Tt(v,3)),this.setAttribute("uv",new Tt(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Po=class n extends Ht{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],u=[],f=new F,d=new F,g=new F;for(let v=0;v<=i;v++){let _=a+v/i*o;for(let m=0;m<=s;m++){let w=m/s*r;d.x=(e+t*Math.cos(_))*Math.cos(w),d.y=(e+t*Math.cos(_))*Math.sin(w),d.z=t*Math.sin(_),c.push(d.x,d.y,d.z),f.x=e*Math.cos(w),f.y=e*Math.sin(w),g.subVectors(d,f).normalize(),h.push(g.x,g.y,g.z),u.push(m/s),u.push(v/i)}}for(let v=1;v<=i;v++)for(let _=1;_<=s;_++){let m=(s+1)*v+_-1,w=(s+1)*(v-1)+_-1,E=(s+1)*(v-1)+_,T=(s+1)*v+_;l.push(m,w,T),l.push(w,E,T)}this.setIndex(l),this.setAttribute("position",new Tt(c,3)),this.setAttribute("normal",new Tt(h,3)),this.setAttribute("uv",new Tt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function Er(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(km(s))s.isRenderTargetTexture?(Ie("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(km(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function wn(n){let e={};for(let t=0;t<n.length;t++){let i=Er(n[t]);for(let s in i)e[s]=i[s]}return e}function km(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Vx(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Sf(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:nt.workingColorSpace}var U0={clone:Er,merge:wn},Wx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Xx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Oi=class extends Ln{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Wx,this.fragmentShader=Xx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Er(e.uniforms),this.uniformsGroups=Vx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new we().setHex(s.value);break;case"v2":this.uniforms[i].value=new Ve().fromArray(s.value);break;case"v3":this.uniforms[i].value=new F().fromArray(s.value);break;case"v4":this.uniforms[i].value=new Mt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Ye().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Be().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},fc=class extends Oi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Nn=class extends Ln{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new we(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new we(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=dh,this.normalScale=new Ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Dn=class extends Nn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Ve(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return st(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new we(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new we(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new we(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return cr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){cr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var dc=class extends Ln{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=M0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},pc=class extends Ln{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Us(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function lo(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}function $x(n){function e(s,r){return n[s]-n[r]}let t=n.length,i=new Array(t);for(let s=0;s!==t;++s)i[s]=s;return i.sort(e),i}function zm(n,e,t){let i=n.length,s=new n.constructor(i);for(let r=0,a=0;a!==i;++r){let o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=n[o+l]}return s}function qx(n,e,t,i){let s=1,r=n[0];for(;r!==void 0&&r[i]===void 0;)r=n[s++];if(r===void 0)return;let a=r[i];if(a!==void 0)if(Array.isArray(a))do a=r[i],a!==void 0&&(e.push(r.time),t.push(...a)),r=n[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[i],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=n[s++];while(r!==void 0);else do a=r[i],a!==void 0&&(e.push(r.time),t.push(a)),r=n[s++];while(r!==void 0)}var Bi=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];e:{t:{let a;n:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break t}a=t.length;break n}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break t}a=i,i=0;break n}break e}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},mc=class extends Bi{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:or,endingEnd:or}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case lr:r=e,o=2*t-i;break;case uo:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case lr:a=e,l=2*i-t;break;case uo:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,g=(i-t)/(s-t),v=g*g,_=v*g,m=-f*_+2*f*v-f*g,w=(1+f)*_+(-1.5-2*f)*v+(-.5+f)*g+1,E=(-1-d)*_+(1.5+d)*v+.5*g,T=d*_-d*v;for(let R=0;R!==o;++R)r[R]=m*a[h+R]+w*a[c+R]+E*a[l+R]+T*a[u+R];return r}},Io=class extends Bi{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(s-t),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},gc=class extends Bi{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},_c=class extends Bi{interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let g=(i-t)/(s-t),v=1-g;for(let _=0;_!==o;++_)r[_]=a[c+_]*v+a[l+_]*g;return r}let f=o*2,d=e-1;for(let g=0;g!==o;++g){let v=a[c+g],_=a[l+g],m=d*f+g*2,w=u[m],E=u[m+1],T=e*f+g*2,R=h[T],S=h[T+1],x=Zx(i,t,w,R,s);r[g]=F0(x,v,E,S,_)}return r}};function F0(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function Yx(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function Zx(n,e,t,i,s){let r=(n-e)/(s-e);for(let a=0;a<8;a++){let o=F0(r,e,t,i,s)-n;if(Math.abs(o)<1e-10)break;let l=Yx(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var zn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Us(t,this.TimeBufferType),this.values=Us(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Us(e.times,Array),values:Us(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),lo(e.settings)&&(i.settings={inTangents:Us(e.settings.inTangents,Array),outTangents:Us(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new gc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Io(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new mc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new _c(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case hr:t=this.InterpolantFactoryMethodDiscrete;break;case ur:t=this.InterpolantFactoryMethodLinear;break;case Jl:t=this.InterpolantFactoryMethodSmooth;break;case Fu:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ie("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return hr;case this.InterpolantFactoryMethodLinear:return ur;case this.InterpolantFactoryMethodSmooth:return Jl;case this.InterpolantFactoryMethodBezier:return Fu}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;lo(this.settings)&&(Hm(this.settings.inTangents,e),Hm(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;lo(this.settings)&&(Gm(this.settings.inTangents,e),Gm(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Xe("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Xe("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){Xe("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){Xe("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&ax(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Xe("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Jl,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let u=o*i,f=u-i,d=u+i;for(let g=0;g!==i;++g){let v=t[u+g];if(v!==t[f+g]||v!==t[d+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,f=a*i;for(let d=0;d!==i;++d)t[f+d]=t[u+d]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,lo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Hm(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function Gm(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}zn.prototype.ValueTypeName="";zn.prototype.TimeBufferType=Float32Array;zn.prototype.ValueBufferType=Float32Array;zn.prototype.DefaultInterpolation=ur;var hs=class extends zn{constructor(e,t,i){super(e,t,i)}};hs.prototype.ValueTypeName="bool";hs.prototype.ValueBufferType=Array;hs.prototype.DefaultInterpolation=hr;hs.prototype.InterpolantFactoryMethodLinear=void 0;hs.prototype.InterpolantFactoryMethodSmooth=void 0;var Lo=class extends zn{constructor(e,t,i,s){super(e,t,i,s)}};Lo.prototype.ValueTypeName="color";var us=class extends zn{constructor(e,t,i,s){super(e,t,i,s)}};us.prototype.ValueTypeName="number";var xc=class extends Bi{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)Xt.slerpFlat(r,0,a,c-o,a,c,l);return r}},fs=class extends zn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new xc(this.times,this.values,this.getValueSize(),e)}};fs.prototype.ValueTypeName="quaternion";fs.prototype.InterpolantFactoryMethodSmooth=void 0;var ds=class extends zn{constructor(e,t,i){super(e,t,i)}};ds.prototype.ValueTypeName="string";ds.prototype.ValueBufferType=Array;ds.prototype.DefaultInterpolation=hr;ds.prototype.InterpolantFactoryMethodLinear=void 0;ds.prototype.InterpolantFactoryMethodSmooth=void 0;var zs=class extends zn{constructor(e,t,i,s){super(e,t,i,s)}};zs.prototype.ValueTypeName="vector";var gr=class{constructor(e="",t=-1,i=[],s=fh){this.name=e,this.tracks=i,this.duration=t,this.blendMode=s,this.uuid=Gi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],i=e.tracks,s=1/(e.fps||1);for(let a=0,o=i.length;a!==o;++a)t.push(Jx(i[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],i=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=i.length;r!==a;++r)t.push(zn.toJSON(i[r]));return s}static CreateFromMorphTargetSequence(e,t,i,s){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=$x(l);l=zm(l,1,h),c=zm(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new us(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/i))}return new this(e,-1,a)}static findByName(e,t){let i=e;if(!Array.isArray(e)){let s=e;i=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<i.length;s++)if(i[s].name===t)return i[s];return null}static CreateClipsFromMorphTargetSequences(e,t,i){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],f=s[u];f||(s[u]=f=[]),f.push(c)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,i));return a}resetDuration(){let e=this.tracks,t=0;for(let i=0,s=e.length;i!==s;++i){let r=this.tracks[i];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let i=0;i<this.tracks.length;i++)e.push(this.tracks[i].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Kx(n){switch(n.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return us;case"vector":case"vector2":case"vector3":case"vector4":return zs;case"color":return Lo;case"quaternion":return fs;case"bool":case"boolean":return hs;case"string":return ds}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+n)}function Jx(n){if(n.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Kx(n.type);if(n.times===void 0){let i=[],s=[];qx(n.keys,i,s,"value"),n.times=i,n.values=s}let t;return e.parse!==void 0?t=e.parse(n):t=new e(n.name,n.times,n.values,n.interpolation),lo(n.settings)&&(t.settings={inTangents:Us(n.settings.inTangents,Float32Array),outTangents:Us(n.settings.outTangents,Float32Array)}),t}var Di={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(Vm(n)||(this.files[n]=e))},get:function(n){if(this.enabled!==!1&&!Vm(n))return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}};function Vm(n){try{let e=n.slice(n.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var vc=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],g=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},O0=new vc,ki=class{constructor(e){this.manager=e!==void 0?e:O0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};ki.DEFAULT_MATERIAL_NAME="__DEFAULT";var is={},Bu=class extends Error{constructor(e,t){super(e),this.response=t}},ba=class extends ki{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,i,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Di.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(is[e]!==void 0){is[e].push({onLoad:t,onProgress:i,onError:s});return}is[e]=[],is[e].push({onLoad:t,onProgress:i,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Ie("FileLoader: HTTP Status 0 received."),typeof ReadableStream=="undefined"||c.body===void 0||c.body.getReader===void 0)return c;let h=is[e],u=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=f?parseInt(f):0,g=d!==0,v=0,_=new ReadableStream({start(m){w();function w(){u.read().then(({done:E,value:T})=>{if(E)m.close();else{v+=T.byteLength;let R=new ProgressEvent("progress",{lengthComputable:g,loaded:v,total:d});for(let S=0,x=h.length;S<x;S++){let b=h[S];b.onProgress&&b.onProgress(R)}m.enqueue(T),w()}},E=>{m.error(E)})}}});return new Response(_)}else throw new Bu(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return c.arrayBuffer().then(g=>d.decode(g))}}}).then(c=>{Di.add(`file:${e}`,c);let h=is[e];delete is[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=is[e];if(h===void 0)throw this.manager.itemError(e),c;delete is[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var sa=new WeakMap,yc=class extends ki{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Di.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let u=sa.get(a);u===void 0&&(u=[],sa.set(a,u)),u.push({onLoad:t,onError:s})}return a}let o=ua("img");function l(){h(),t&&t(this);let u=sa.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}sa.delete(this),r.manager.itemEnd(e)}function c(u){h(),s&&s(u),Di.remove(`image:${e}`);let f=sa.get(this)||[];for(let d=0;d<f.length;d++){let g=f[d];g.onError&&g.onError(u)}sa.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Di.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var No=class extends ki{constructor(e){super(e)}load(e,t,i,s){let r=new rn,a=new yc(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},_r=class extends St{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new we(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Do=class extends _r{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.groundColor=new we(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Nu=new Be,Wm=new F,Xm=new F,Sa=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ve(512,512),this.mapType=Gn,this.map=null,this.mapPass=null,this.matrix=new Be,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Bs,this._frameExtents=new Ve(1,1),this._viewportCount=1,this._viewports=[new Mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Wm.setFromMatrixPosition(e.matrixWorld),t.position.copy(Wm),Xm.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Xm),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){Nu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Nu,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===ha||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Nu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Zl=new F,Kl=new Xt,Ni=new F,Uo=class extends St{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Be,this.projectionMatrix=new Be,this.projectionMatrixInverse=new Be,this.coordinateSystem=oi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Zl,Kl,Ni),Ni.x===1&&Ni.y===1&&Ni.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zl,Kl,Ni.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(Zl,Kl,Ni),Ni.x===1&&Ni.y===1&&Ni.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zl,Kl,Ni.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ds=new F,$m=new Ve,qm=new Ve,nn=class extends Uo{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=fr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(co*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return fr*2*Math.atan(Math.tan(co*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Ds.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ds.x,Ds.y).multiplyScalar(-e/Ds.z),Ds.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ds.x,Ds.y).multiplyScalar(-e/Ds.z)}getViewSize(e,t){return this.getViewBounds(e,$m,qm),t.subVectors(qm,$m)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(co*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ku=class extends Sa{constructor(){super(new nn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,i=fr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(i!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=i,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},xr=class extends _r{constructor(e,t,i=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.distance=i,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new ku}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},zu=class extends Sa{constructor(){super(new nn(90,1,.5,500)),this.isPointLightShadow=!0}},ps=class extends _r{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new zu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},vr=class extends Uo{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Hu=class extends Sa{constructor(){super(new vr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},yr=class extends _r{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.shadow=new Hu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var ms=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Du=new WeakMap,Fo=class extends ki{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap=="undefined"&&Ie("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch=="undefined"&&Ie("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,i,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Di.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{Du.has(a)===!0?(s&&s(Du.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Di.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Du.set(l,c),Di.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Di.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var ra=-90,aa=1,wa=class extends St{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new nn(ra,aa,e,t);s.layers=this.layers,this.add(s);let r=new nn(ra,aa,e,t);r.layers=this.layers,this.add(r);let a=new nn(ra,aa,e,t);a.layers=this.layers,this.add(a);let o=new nn(ra,aa,e,t);o.layers=this.layers,this.add(o);let l=new nn(ra,aa,e,t);l.layers=this.layers,this.add(l);let c=new nn(ra,aa,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===oi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ha)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let _=!1;e.isWebGLRenderer===!0?_=e.state.buffers.depth.getReversed():_=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=v,e.setRenderTarget(i,5,s),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},Mc=class extends nn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var bc=class{constructor(e,t,i){this.binding=e,this.valueSize=i;let s,r,a;switch(t){case"quaternion":s=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(i*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(i*5);break;default:s=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(i*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let i=this.buffer,s=this.valueSize,r=e*s+s,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==s;++o)i[r+o]=i[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(i,r,0,o,s)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,i=this.valueSize,s=i*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,s,0,e,i),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,i=this.buffer,s=e*t+t,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=t*this._origIndex;this._mixBufferRegion(i,s,l,1-r,t)}a>0&&this._mixBufferRegionAdditive(i,s,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(i[l]!==i[l+t]){o.setValue(i,s);break}}saveOriginalState(){let e=this.binding,t=this.buffer,i=this.valueSize,s=i*this._origIndex;e.getValue(t,s);for(let r=i,a=s;r!==a;++r)t[r]=t[s+r%i];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let i=e;i<t;i++)this.buffer[i]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let i=0;i<this.valueSize;i++)this.buffer[t+i]=this.buffer[e+i]}_select(e,t,i,s,r){if(s>=.5)for(let a=0;a!==r;++a)e[t+a]=e[i+a]}_slerp(e,t,i,s){Xt.slerpFlat(e,t,e,t,e,i,s)}_slerpAdditive(e,t,i,s,r){let a=this._workIndex*r;Xt.multiplyQuaternionsFlat(e,a,e,t,e,i),Xt.slerpFlat(e,t,e,t,e,a,s)}_lerp(e,t,i,s,r){let a=1-s;for(let o=0;o!==r;++o){let l=t+o;e[l]=e[l]*a+e[i+o]*s}}_lerpAdditive(e,t,i,s,r){for(let a=0;a!==r;++a){let o=t+a;e[o]=e[o]+e[i+a]*s}}},wf="\\[\\]\\.:\\/",jx=new RegExp("["+wf+"]","g"),Tf="[^"+wf+"]",Qx="[^"+wf.replace("\\.","")+"]",ev=/((?:WC+[\/:])*)/.source.replace("WC",Tf),tv=/(WCOD+)?/.source.replace("WCOD",Qx),nv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Tf),iv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Tf),sv=new RegExp("^"+ev+tv+nv+iv+"$"),rv=["material","materials","bones","map"],Gu=class{constructor(e,t,i){let s=i||bt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},bt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(jx,"")}static parseTrackName(e){let t=sv.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);rv.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ie("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){Xe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Xe("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Xe("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Xe("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Xe("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Xe("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Xe("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;Xe("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Xe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Xe("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};bt.Composite=Gu;bt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};bt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};bt.prototype.GetterByBindingType=[bt.prototype._getValue_direct,bt.prototype._getValue_array,bt.prototype._getValue_arrayElement,bt.prototype._getValue_toArray];bt.prototype.SetterByBindingTypeAndVersioning=[[bt.prototype._setValue_direct,bt.prototype._setValue_direct_setNeedsUpdate,bt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_array,bt.prototype._setValue_array_setNeedsUpdate,bt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_arrayElement,bt.prototype._setValue_arrayElement_setNeedsUpdate,bt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_fromArray,bt.prototype._setValue_fromArray_setNeedsUpdate,bt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Sc=class{constructor(e,t,i=null,s=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=i,this.blendMode=s;let r=t.tracks,a=r.length,o=new Array(a),l={endingStart:or,endingEnd:or};for(let c=0;c!==a;++c){let h=r[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=Yo,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,i=!1){if(e.fadeOut(t),this.fadeIn(t),i===!0){let s=this._clip.duration,r=e._clip.duration,a=r/s,o=s/r;e._restoreTimeScale=e.timeScale,this._restoreTimeScale=this.timeScale,e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,i=!1){return e.crossFadeFrom(this,t,i)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,i){let s=this._mixer,r=s.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=s._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=r,l[1]=r+i,c[0]=e/a,c[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,i,s){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let l=(e-r)*i;l<0||i===0?t=0:(this._startTime=null,t=i*l)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case y0:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case fh:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(s,o)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let i=this._weightInterpolant;if(i!==null){let s=i.evaluate(e)[0];t*=s,e>i.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let i=this._timeScaleInterpolant;if(i!==null){let s=i.evaluate(e)[0];t*=s,e>i.parameterPositions[1]&&(t===0?this.paused=!0:(this._restoreTimeScale!==null&&(t=this._restoreTimeScale),this.timeScale=t),this.stopWarping())}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,i=this.loop,s=this.time+e,r=this._loopCount,a=i===v0;if(e===0)return r===-1?s:a&&(r&1)===1?t-s:s;if(i===qo){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(s>=t)s=t;else if(s<0)s=0;else{this.time=s;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),s>=t||s<0){let o=Math.floor(s/t);s-=t*o,r+=Math.abs(o);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=e>0?t:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=r,this.time=s;if(a&&(r&1)===1)return t-s}return s}_setEndings(e,t,i){let s=this._interpolantSettings;i?(s.endingStart=lr,s.endingEnd=lr):(e?s.endingStart=this.zeroSlopeAtStart?lr:or:s.endingStart=uo,t?s.endingEnd=this.zeroSlopeAtEnd?lr:or:s.endingEnd=uo)}_scheduleFading(e,t,i){let s=this._mixer,r=s.time,a=this._weightInterpolant;a===null&&(a=s._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=r,l[0]=t,o[1]=r+e,l[1]=i,this}},av=new Float32Array(1),Ta=class extends vi{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(e,t){let i=e._localRoot||this._root,s=e._clip.tracks,r=s.length,a=e._propertyBindings,o=e._interpolants,l=i.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let u=0;u!==r;++u){let f=s[u],d=f.name,g=h[d];if(g!==void 0)++g.referenceCount,a[u]=g;else{if(g=a[u],g!==void 0){g._cacheIndex===null&&(++g.referenceCount,this._addInactiveBinding(g,l,d));continue}let v=t&&t._propertyBindings[u].binding.parsedPath;g=new bc(bt.create(i,d,v),f.ValueTypeName,f.getValueSize()),++g.referenceCount,this._addInactiveBinding(g,l,d),a[u]=g}o[u].resultBuffer=g.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let i=(e._localRoot||this._root).uuid,s=e._clip.uuid,r=this._actionsByClip[s];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,s,i)}let t=e._propertyBindings;for(let i=0,s=t.length;i!==s;++i){let r=t[i];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let i=0,s=t.length;i!==s;++i){let r=t[i];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,i){let s=this._actions,r=this._actionsByClip,a=r[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=s.length,s.push(e),a.actionByRoot[i]=e}_removeInactiveAction(e){let t=this._actions,i=t[t.length-1],s=e._cacheIndex;i._cacheIndex=s,t[s]=i,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,a=this._actionsByClip,o=a[r],l=o.knownActions,c=l[l.length-1],h=e._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),e._byClipCacheIndex=null;let u=o.actionByRoot,f=(e._localRoot||this._root).uuid;delete u[f],l.length===0&&delete a[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let i=0,s=t.length;i!==s;++i){let r=t[i];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,i=e._cacheIndex,s=this._nActiveActions++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=i,t[i]=r}_takeBackAction(e){let t=this._actions,i=e._cacheIndex,s=--this._nActiveActions,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=i,t[i]=r}_addInactiveBinding(e,t,i){let s=this._bindingsByRootAndName,r=this._bindings,a=s[t];a===void 0&&(a={},s[t]=a),a[i]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,i=e.binding,s=i.rootNode.uuid,r=i.path,a=this._bindingsByRootAndName,o=a[s],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete o[r],Object.keys(o).length===0&&delete a[s]}_lendBinding(e){let t=this._bindings,i=e._cacheIndex,s=this._nActiveBindings++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=i,t[i]=r}_takeBackBinding(e){let t=this._bindings,i=e._cacheIndex,s=--this._nActiveBindings,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=i,t[i]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,i=e[t];return i===void 0&&(i=new Io(new Float32Array(2),new Float32Array(2),1,av),i.__cacheIndex=t,e[t]=i),i}_takeBackControlInterpolant(e){let t=this._controlInterpolants,i=e.__cacheIndex,s=--this._nActiveControlInterpolants,r=t[s];e.__cacheIndex=s,t[s]=e,r.__cacheIndex=i,t[i]=r}clipAction(e,t,i){let s=t||this._root,r=s.uuid,a=typeof e=="string"?gr.findByName(s,e):e,o=a!==null?a.uuid:e,l=this._actionsByClip[o],c=null;if(i===void 0&&(a!==null?i=a.blendMode:i=fh),l!==void 0){let u=l.actionByRoot[r];if(u!==void 0&&u.blendMode===i)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new Sc(this,a,t,i);return this._bindAction(h,c),this._addInactiveAction(h,o,r),h}existingAction(e,t){let i=t||this._root,s=i.uuid,r=typeof e=="string"?gr.findByName(i,e):e,a=r?r.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[s]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let i=t-1;i>=0;--i)e[i].stop();return this}update(e){e*=this.timeScale;let t=this._actions,i=this._nActiveActions,s=this.time+=e,r=Math.sign(e),a=this._accuIndex^=1;for(let c=0;c!==i;++c)t[c]._update(s,e,r,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,i=e.uuid,s=this._actionsByClip,r=s[i];if(r!==void 0){let a=r.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,u=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,t[h]=u,t.pop(),this._removeInactiveBindingsForAction(c)}delete s[i]}}uncacheRoot(e){let t=e.uuid,i=this._actionsByClip;for(let a in i){let o=i[a].actionByRoot,l=o[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let s=this._bindingsByRootAndName,r=s[t];if(r!==void 0)for(let a in r){let o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(e,t){let i=this.existingAction(e,t);i!==null&&(this._deactivateAction(i),this._removeInactiveAction(i))}};var Ym=new Be,Oo=class{constructor(e,t,i=0,s=1/0){this.ray=new Os(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new pa,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Xe("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Ym.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ym),this}intersectObject(e,t=!0,i=[]){return Vu(e,this,i,t),i.sort(Zm),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)Vu(e[s],this,i,t);return i.sort(Zm),i}};function Zm(n,e){return n.distance-e.distance}function Vu(n,e,t,i){let s=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let a=0,o=r.length;a<o;a++)Vu(r[a],e,t,!0)}}var Bo=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Ie("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};var If=class If{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};If.prototype.isMatrix2=!0;var Wu=If;function Ef(n,e,t,i){let s=ov(i);switch(t){case hf:return n*e;case Lc:return n*e/s.components*s.byteLength;case Nc:return n*e/s.components*s.byteLength;case Hs:return n*e*2/s.components*s.byteLength;case Dc:return n*e*2/s.components*s.byteLength;case uf:return n*e*3/s.components*s.byteLength;case ci:return n*e*4/s.components*s.byteLength;case Uc:return n*e*4/s.components*s.byteLength;case Ho:case Go:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Vo:case Wo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Oc:case kc:return Math.max(n,16)*Math.max(e,8)/4;case Fc:case Bc:return Math.max(n,8)*Math.max(e,8)/2;case zc:case Hc:case Vc:case Wc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Gc:case Xo:case Xc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case $c:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case qc:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Yc:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Zc:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Kc:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Jc:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case jc:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Qc:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case eh:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case th:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case nh:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case ih:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case sh:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case rh:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case ah:case oh:case lh:return Math.ceil(n/4)*Math.ceil(e/4)*16;case ch:case hh:return Math.ceil(n/4)*Math.ceil(e/4)*8;case $o:case uh:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ov(n){switch(n){case Gn:case af:return{byteLength:1,components:1};case Pa:case of:case bi:return{byteLength:2,components:1};case Pc:case Ic:return{byteLength:2,components:4};case Mi:case Cc:case Kn:return{byteLength:4,components:1};case lf:case cf:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window!="undefined"&&(window.__THREE__?Ie("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function rg(){let n=null,e=!1,t=null,i=null;function s(r,a){i=n.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function cv(n){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array!="undefined"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,o),u.length===0)n.bufferSubData(c,0,h);else{u.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<u.length;d++){let g=u[f],v=u[d];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++f,u[f]=v)}u.length=f+1;for(let d=0,g=u.length;d<g;d++){let v=u[d];n.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var hv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,uv=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,fv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,dv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,pv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,mv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,gv=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,_v=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,xv=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,vv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,yv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Mv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bv=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Sv=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,wv=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Tv=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Ev=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Av=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Rv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Cv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Pv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Iv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Lv=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Nv=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Dv=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Uv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Fv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ov=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Bv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,kv="gl_FragColor = linearToOutputTexel( gl_FragColor );",zv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Hv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Gv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Vv=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Wv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Xv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,$v=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,qv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Yv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Zv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Kv=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Jv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,jv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Qv=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ey=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,ty=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,ny=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,iy=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,sy=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ry=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ay=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,oy=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,ly=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,cy=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,hy=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,uy=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,fy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,dy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,py=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,my=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,gy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,_y=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,vy=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yy=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,My=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,by=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Sy=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,wy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ty=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ey=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ay=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Ry=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Cy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Py=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Iy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Ly=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ny=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Dy=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Uy=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Fy=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Oy=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,By=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,ky=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,zy=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hy=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Gy=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Vy=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Wy=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Xy=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,$y=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,qy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Yy=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Zy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ky=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Jy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,jy=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Qy=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,eM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,nM=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,iM=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,sM=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,rM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,aM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,oM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,lM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,cM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,hM=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,uM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fM=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,pM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,gM=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,_M=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,xM=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,vM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,yM=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,MM=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,bM=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,SM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,wM=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,TM=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,EM=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,AM=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,RM=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,CM=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,PM=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,IM=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,LM=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,NM=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,DM=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,UM=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,FM=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,OM=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,BM=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,kM=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,zM=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,HM=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,GM=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,et={alphahash_fragment:hv,alphahash_pars_fragment:uv,alphamap_fragment:fv,alphamap_pars_fragment:dv,alphatest_fragment:pv,alphatest_pars_fragment:mv,aomap_fragment:gv,aomap_pars_fragment:_v,batching_pars_vertex:xv,batching_vertex:vv,begin_vertex:yv,beginnormal_vertex:Mv,bsdfs:bv,iridescence_fragment:Sv,bumpmap_pars_fragment:wv,clipping_planes_fragment:Tv,clipping_planes_pars_fragment:Ev,clipping_planes_pars_vertex:Av,clipping_planes_vertex:Rv,color_fragment:Cv,color_pars_fragment:Pv,color_pars_vertex:Iv,color_vertex:Lv,common:Nv,defaultnormal_vertex:Dv,displacementmap_pars_vertex:Uv,displacementmap_vertex:Fv,emissivemap_fragment:Ov,emissivemap_pars_fragment:Bv,colorspace_fragment:kv,colorspace_pars_fragment:zv,envmap_fragment:Hv,envmap_common_pars_fragment:Gv,envmap_pars_fragment:Vv,envmap_pars_vertex:Wv,envmap_physical_pars_fragment:ty,envmap_vertex:Xv,fog_vertex:$v,fog_pars_vertex:qv,fog_fragment:Yv,fog_pars_fragment:Zv,gradientmap_pars_fragment:Kv,lightmap_pars_fragment:Jv,lights_lambert_fragment:jv,lights_lambert_pars_fragment:Qv,lights_pars_begin:ey,lights_toon_fragment:ny,lights_toon_pars_fragment:iy,lights_phong_fragment:sy,lights_phong_pars_fragment:ry,lights_physical_fragment:ay,lights_physical_pars_fragment:oy,lights_fragment_begin:ly,lights_fragment_maps:cy,lights_fragment_end:hy,lightprobes_pars_fragment:uy,logdepthbuf_fragment:fy,logdepthbuf_pars_fragment:dy,logdepthbuf_pars_vertex:py,logdepthbuf_vertex:my,map_fragment:gy,map_pars_fragment:_y,map_particle_fragment:xy,map_particle_pars_fragment:vy,metalnessmap_fragment:yy,metalnessmap_pars_fragment:My,morphinstance_vertex:by,morphcolor_vertex:Sy,morphnormal_vertex:wy,morphtarget_pars_vertex:Ty,morphtarget_vertex:Ey,normal_fragment_begin:Ay,normal_fragment_maps:Ry,normal_pars_fragment:Cy,normal_pars_vertex:Py,normal_vertex:Iy,normalmap_pars_fragment:Ly,clearcoat_normal_fragment_begin:Ny,clearcoat_normal_fragment_maps:Dy,clearcoat_pars_fragment:Uy,iridescence_pars_fragment:Fy,opaque_fragment:Oy,packing:By,premultiplied_alpha_fragment:ky,project_vertex:zy,dithering_fragment:Hy,dithering_pars_fragment:Gy,roughnessmap_fragment:Vy,roughnessmap_pars_fragment:Wy,shadowmap_pars_fragment:Xy,shadowmap_pars_vertex:$y,shadowmap_vertex:qy,shadowmask_pars_fragment:Yy,skinbase_vertex:Zy,skinning_pars_vertex:Ky,skinning_vertex:Jy,skinnormal_vertex:jy,specularmap_fragment:Qy,specularmap_pars_fragment:eM,tonemapping_fragment:tM,tonemapping_pars_fragment:nM,transmission_fragment:iM,transmission_pars_fragment:sM,uv_pars_fragment:rM,uv_pars_vertex:aM,uv_vertex:oM,worldpos_vertex:lM,background_vert:cM,background_frag:hM,backgroundCube_vert:uM,backgroundCube_frag:fM,cube_vert:dM,cube_frag:pM,depth_vert:mM,depth_frag:gM,distance_vert:_M,distance_frag:xM,equirect_vert:vM,equirect_frag:yM,linedashed_vert:MM,linedashed_frag:bM,meshbasic_vert:SM,meshbasic_frag:wM,meshlambert_vert:TM,meshlambert_frag:EM,meshmatcap_vert:AM,meshmatcap_frag:RM,meshnormal_vert:CM,meshnormal_frag:PM,meshphong_vert:IM,meshphong_frag:LM,meshphysical_vert:NM,meshphysical_frag:DM,meshtoon_vert:UM,meshtoon_frag:FM,points_vert:OM,points_frag:BM,shadow_vert:kM,shadow_frag:zM,sprite_vert:HM,sprite_frag:GM},ye={common:{diffuse:{value:new we(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ye},alphaMap:{value:null},alphaMapTransform:{value:new Ye},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ye}},envmap:{envMap:{value:null},envMapRotation:{value:new Ye},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ye}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ye}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ye},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ye},normalScale:{value:new Ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ye},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ye}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ye}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ye}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new we(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new we(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ye},alphaTest:{value:0},uvTransform:{value:new Ye}},sprite:{diffuse:{value:new we(16777215)},opacity:{value:1},center:{value:new Ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ye},alphaMap:{value:null},alphaMapTransform:{value:new Ye},alphaTest:{value:0}}},Wi={basic:{uniforms:wn([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.fog]),vertexShader:et.meshbasic_vert,fragmentShader:et.meshbasic_frag},lambert:{uniforms:wn([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new we(0)},envMapIntensity:{value:1}}]),vertexShader:et.meshlambert_vert,fragmentShader:et.meshlambert_frag},phong:{uniforms:wn([ye.common,ye.specularmap,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,ye.lights,{emissive:{value:new we(0)},specular:{value:new we(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:et.meshphong_vert,fragmentShader:et.meshphong_frag},standard:{uniforms:wn([ye.common,ye.envmap,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.roughnessmap,ye.metalnessmap,ye.fog,ye.lights,{emissive:{value:new we(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag},toon:{uniforms:wn([ye.common,ye.aomap,ye.lightmap,ye.emissivemap,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.gradientmap,ye.fog,ye.lights,{emissive:{value:new we(0)}}]),vertexShader:et.meshtoon_vert,fragmentShader:et.meshtoon_frag},matcap:{uniforms:wn([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,ye.fog,{matcap:{value:null}}]),vertexShader:et.meshmatcap_vert,fragmentShader:et.meshmatcap_frag},points:{uniforms:wn([ye.points,ye.fog]),vertexShader:et.points_vert,fragmentShader:et.points_frag},dashed:{uniforms:wn([ye.common,ye.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:et.linedashed_vert,fragmentShader:et.linedashed_frag},depth:{uniforms:wn([ye.common,ye.displacementmap]),vertexShader:et.depth_vert,fragmentShader:et.depth_frag},normal:{uniforms:wn([ye.common,ye.bumpmap,ye.normalmap,ye.displacementmap,{opacity:{value:1}}]),vertexShader:et.meshnormal_vert,fragmentShader:et.meshnormal_frag},sprite:{uniforms:wn([ye.sprite,ye.fog]),vertexShader:et.sprite_vert,fragmentShader:et.sprite_frag},background:{uniforms:{uvTransform:{value:new Ye},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:et.background_vert,fragmentShader:et.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ye}},vertexShader:et.backgroundCube_vert,fragmentShader:et.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:et.cube_vert,fragmentShader:et.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:et.equirect_vert,fragmentShader:et.equirect_frag},distance:{uniforms:wn([ye.common,ye.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:et.distance_vert,fragmentShader:et.distance_frag},shadow:{uniforms:wn([ye.lights,ye.fog,{color:{value:new we(0)},opacity:{value:1}}]),vertexShader:et.shadow_vert,fragmentShader:et.shadow_frag}};Wi.physical={uniforms:wn([Wi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ye},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ye},clearcoatNormalScale:{value:new Ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ye},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ye},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ye},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ye},sheen:{value:0},sheenColor:{value:new we(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ye},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ye},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ye},transmissionSamplerSize:{value:new Ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ye},attenuationDistance:{value:0},attenuationColor:{value:new we(0)},specularColor:{value:new we(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ye},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ye},anisotropyVector:{value:new Ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ye}}]),vertexShader:et.meshphysical_vert,fragmentShader:et.meshphysical_frag};var gh={r:0,b:0,g:0},VM=new Be,ag=new Ye;ag.set(-1,0,0,0,1,0,0,0,1);function WM(n,e,t,i,s,r){let a=new we(0),o=s===!0?0:1,l,c,h=null,u=0,f=null;function d(w){let E=w.isScene===!0?w.background:null;if(E&&E.isTexture){let T=w.backgroundBlurriness>0;E=e.get(E,T)}return E}function g(w){let E=!1,T=d(w);T===null?_(a,o):T&&T.isColor&&(_(T,1),E=!0);let R=n.xr.getEnvironmentBlendMode();R==="additive"?t.buffers.color.setClear(0,0,0,1,r):R==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function v(w,E){let T=d(E);T&&T.isCubeTexture?(c===void 0&&(c=new rt(new dn(1,1,1),new Oi({name:"BackgroundCubeMaterial",uniforms:Er(Wi.backgroundCube.uniforms),vertexShader:Wi.backgroundCube.vertexShader,fragmentShader:Wi.backgroundCube.fragmentShader,side:Un,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(R,S,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=T,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(VM.makeRotationFromEuler(E.backgroundRotation)).transpose(),T.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(ag),c.material.toneMapped=nt.getTransfer(T.colorSpace)!==gt,(h!==T||u!==T.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,h=T,u=T.version,f=n.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):T&&T.isTexture&&(l===void 0&&(l=new rt(new Fi(2,2),new Oi({name:"BackgroundMaterial",uniforms:Er(Wi.background.uniforms),vertexShader:Wi.background.vertexShader,fragmentShader:Wi.background.fragmentShader,side:zi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=T,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=nt.getTransfer(T.colorSpace)!==gt,T.matrixAutoUpdate===!0&&T.updateMatrix(),l.material.uniforms.uvTransform.value.copy(T.matrix),(h!==T||u!==T.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=T,u=T.version,f=n.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function _(w,E){w.getRGB(gh,Sf(n)),t.buffers.color.setClear(gh.r,gh.g,gh.b,E,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(w,E=1){a.set(w),o=E,_(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,_(a,o)},render:g,addToRenderList:v,dispose:m}}function XM(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(D,k,W,L,$){let Y=!1,V=u(D,L,W,k);r!==V&&(r=V,c(r.object)),Y=d(D,L,W,$),Y&&g(D,L,W,$),$!==null&&e.update($,n.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,T(D,k,W,L),$!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get($).buffer))}function l(){return n.createVertexArray()}function c(D){return n.bindVertexArray(D)}function h(D){return n.deleteVertexArray(D)}function u(D,k,W,L){let $=L.wireframe===!0,Y=i[k.id];Y===void 0&&(Y={},i[k.id]=Y);let V=D.isInstancedMesh===!0?D.id:0,ie=Y[V];ie===void 0&&(ie={},Y[V]=ie);let X=ie[W.id];X===void 0&&(X={},ie[W.id]=X);let ee=X[$];return ee===void 0&&(ee=f(l()),X[$]=ee),ee}function f(D){let k=[],W=[],L=[];for(let $=0;$<t;$++)k[$]=0,W[$]=0,L[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:W,attributeDivisors:L,object:D,attributes:{},index:null}}function d(D,k,W,L){let $=r.attributes,Y=k.attributes,V=0,ie=W.getAttributes();for(let X in ie)if(ie[X].location>=0){let se=$[X],be=Y[X];if(be===void 0&&(X==="instanceMatrix"&&D.instanceMatrix&&(be=D.instanceMatrix),X==="instanceColor"&&D.instanceColor&&(be=D.instanceColor)),se===void 0||se.attribute!==be||be&&se.data!==be.data)return!0;V++}return r.attributesNum!==V||r.index!==L}function g(D,k,W,L){let $={},Y=k.attributes,V=0,ie=W.getAttributes();for(let X in ie)if(ie[X].location>=0){let se=Y[X];se===void 0&&(X==="instanceMatrix"&&D.instanceMatrix&&(se=D.instanceMatrix),X==="instanceColor"&&D.instanceColor&&(se=D.instanceColor));let be={};be.attribute=se,se&&se.data&&(be.data=se.data),$[X]=be,V++}r.attributes=$,r.attributesNum=V,r.index=L}function v(){let D=r.newAttributes;for(let k=0,W=D.length;k<W;k++)D[k]=0}function _(D){m(D,0)}function m(D,k){let W=r.newAttributes,L=r.enabledAttributes,$=r.attributeDivisors;W[D]=1,L[D]===0&&(n.enableVertexAttribArray(D),L[D]=1),$[D]!==k&&(n.vertexAttribDivisor(D,k),$[D]=k)}function w(){let D=r.newAttributes,k=r.enabledAttributes;for(let W=0,L=k.length;W<L;W++)k[W]!==D[W]&&(n.disableVertexAttribArray(W),k[W]=0)}function E(D,k,W,L,$,Y,V){V===!0?n.vertexAttribIPointer(D,k,W,$,Y):n.vertexAttribPointer(D,k,W,L,$,Y)}function T(D,k,W,L){v();let $=L.attributes,Y=W.getAttributes(),V=k.defaultAttributeValues;for(let ie in Y){let X=Y[ie];if(X.location>=0){let ee=$[ie];if(ee===void 0&&(ie==="instanceMatrix"&&D.instanceMatrix&&(ee=D.instanceMatrix),ie==="instanceColor"&&D.instanceColor&&(ee=D.instanceColor)),ee!==void 0){let se=ee.normalized,be=ee.itemSize,Fe=e.get(ee);if(Fe===void 0)continue;let K=Fe.buffer,he=Fe.type,Se=Fe.bytesPerElement,Ue=he===n.INT||he===n.UNSIGNED_INT||ee.gpuType===Cc;if(ee.isInterleavedBufferAttribute){let xe=ee.data,qe=xe.isInterleavedBuffer===!0?xe.stride:xe.itemSize,zt=ee.offset;if(xe.isInstancedInterleavedBuffer||xe.isInstancedBufferAttribute){for(let ze=0;ze<X.locationSize;ze++)m(X.location+ze,xe.meshPerAttribute);D.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=xe.meshPerAttribute*xe.count)}else for(let ze=0;ze<X.locationSize;ze++)_(X.location+ze);n.bindBuffer(n.ARRAY_BUFFER,K);for(let ze=0;ze<X.locationSize;ze++)E(X.location+ze,be/X.locationSize,he,se,qe*Se,(zt+be/X.locationSize*ze)*Se,Ue)}else{if(ee.isInstancedBufferAttribute){for(let xe=0;xe<X.locationSize;xe++)m(X.location+xe,ee.meshPerAttribute);D.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let xe=0;xe<X.locationSize;xe++)_(X.location+xe);n.bindBuffer(n.ARRAY_BUFFER,K);for(let xe=0;xe<X.locationSize;xe++)E(X.location+xe,be/X.locationSize,he,se,be*Se,be/X.locationSize*xe*Se,Ue)}}else if(V!==void 0){let se=V[ie];if(se!==void 0)switch(se.length){case 2:n.vertexAttrib2fv(X.location,se);break;case 3:n.vertexAttrib3fv(X.location,se);break;case 4:n.vertexAttrib4fv(X.location,se);break;default:n.vertexAttrib1fv(X.location,se)}}}}w()}function R(){N();for(let D in i){let k=i[D];for(let W in k){let L=k[W];for(let $ in L){let Y=L[$];for(let V in Y)h(Y[V].object),delete Y[V];delete L[$]}}delete i[D]}}function S(D){if(i[D.id]===void 0)return;let k=i[D.id];for(let W in k){let L=k[W];for(let $ in L){let Y=L[$];for(let V in Y)h(Y[V].object),delete Y[V];delete L[$]}}delete i[D.id]}function x(D){for(let k in i){let W=i[k];for(let L in W){let $=W[L];if($[D.id]===void 0)continue;let Y=$[D.id];for(let V in Y)h(Y[V].object),delete Y[V];delete $[D.id]}}}function b(D){for(let k in i){let W=i[k],L=D.isInstancedMesh===!0?D.id:0,$=W[L];if($!==void 0){for(let Y in $){let V=$[Y];for(let ie in V)h(V[ie].object),delete V[ie];delete $[Y]}delete W[L],Object.keys(W).length===0&&delete i[k]}}}function N(){P(),a=!0,r!==s&&(r=s,c(r.object))}function P(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:N,resetDefaultState:P,dispose:R,releaseStatesOfGeometry:S,releaseStatesOfObject:b,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:_,disableUnusedAttributes:w}}function $M(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];t.update(f,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function qM(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let x=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(x){return!(x!==ci&&i.convert(x)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let b=x===bi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(x!==Gn&&x!==Kn&&!b&&i.convert(x)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Ie("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Ie("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Ie("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),_=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),w=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),E=n.getParameter(n.MAX_VARYING_VECTORS),T=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),R=n.getParameter(n.MAX_SAMPLES),S=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:_,maxAttributes:m,maxVertexUniforms:w,maxVaryings:E,maxFragmentUniforms:T,maxSamples:R,samples:S}}function YM(n){let e=this,t=null,i=0,s=!1,r=!1,a=new qn,o=new Ye,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let g=u.clippingPlanes,v=u.clipIntersection,_=u.clipShadows,m=n.get(u);if(!s||g===null||g.length===0||r&&!_)r?h(null):c();else{let w=r?0:i,E=w*4,T=m.clippingState||null;l.value=T,T=h(g,f,E,d);for(let R=0;R!==E;++R)T[R]=t[R];m.clippingState=T,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=w}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,f,d,g){let v=u!==null?u.length:0,_=null;if(v!==0){if(_=l.value,g!==!0||_===null){let m=d+v*4,w=f.matrixWorldInverse;o.getNormalMatrix(w),(_===null||_.length<m)&&(_=new Float32Array(m));for(let E=0,T=d;E!==v;++E,T+=4)a.copy(u[E]).applyMatrix4(w,o),a.normal.toArray(_,T),_[T+3]=a.constant}l.value=_,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,_}}var jo=class extends Yn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new To(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new dn(5,5,5),r=new Oi({name:"CubemapFromEquirect",uniforms:Er(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Un,blending:Mr});r.uniforms.tEquirect.value=t;let a=new rt(s,r),o=t.minFilter;return t.minFilter===li&&(t.minFilter=sn),new wa(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},B0=256,ZM=3,KM=20,og=256,lg=16,JM=3,jM=new F,QM=new we,xh=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new wa(1,10,null),this._boxMesh=new rt(new dn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=jM}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,g=l.autoClearStencil,v=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(e.background=l.getClearColor(QM));let _=new wa(i,s,h);return _.position.copy(o),_.update(l,e),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=g,e.background=v,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=H0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=z0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(B0,yf(e))}_fromTexture(e,t){e.mapping===Sr||e.mapping===Ra?this._setSize(e.image.length===0?B0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=k0(e,!1,!1),i=Math.log2(e)-ZM;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=k0(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Sr||e.mapping===Ra?(this._cubemapMaterial===null&&(this._cubemapMaterial=H0()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=z0()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=eb(),this._integrationMaterial=tb());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/lg);for(let a=0;a<=i;a++){let o=n.lodToRoughness(a,i);if(a>i-JM)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(og*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=nb());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}};function k0(n,e,t){return new jo(n,{minFilter:li,generateMipmaps:e,type:bi,colorSpace:In,depthBuffer:t})}function Qo(n,e,t){return new Oi({name:n,uniforms:e,vertexShader:et.cube_vert,fragmentShader:t,side:Un,blending:Mr,depthTest:!1,depthWrite:!1})}function eb(){return Qo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${og}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function tb(){return Qo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:lg}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function nb(){return Qo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${KM}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function z0(){return Qo("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function H0(){return Qo("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function ib(n){let e=new WeakMap,t=new WeakMap,i=null;function s(f,d=!1){return f==null?null:d?a(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===Ec||d===Ac)if(e.has(f)){let g=e.get(f).texture;return o(g,f.mapping)}else{let g=f.image;if(g&&g.height>0){let v=new jo(g.height);return v.fromEquirectangularTexture(n,f),e.set(f,v),f.addEventListener("dispose",c),o(v.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,g=d===Ec||d===Ac,v=d===Sr||d===Ra;if(g||v){let _=t.get(f),m=_!==void 0?_.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==m)return i===null&&(i=new xh(n)),_=g?i.fromEquirectangular(f,_):i.fromCubemap(f,_),_.texture.pmremVersion=f.pmremVersion,t.set(f,_),_.texture;if(_!==void 0)return _.texture;{let w=f.image;return g&&w&&w.height>0||v&&w&&l(w)?(i===null&&(i=new xh(n)),_=g?i.fromEquirectangular(f):i.fromCubemap(f),_.texture.pmremVersion=f.pmremVersion,t.set(f,_),f.addEventListener("dispose",h),_.texture):null}}}return f}function o(f,d){return d===Ec?f.mapping=Sr:d===Ac&&(f.mapping=Ra),f}function l(f){let d=0,g=6;for(let v=0;v<g;v++)f[v]!==void 0&&d++;return d===g}function c(f){let d=f.target;d.removeEventListener("dispose",c);let g=e.get(d);g!==void 0&&(e.delete(d),g.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let g=t.get(d);g!==void 0&&(t.delete(d),g.dispose())}function u(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function sb(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&cr("WebGLRenderer: "+i+" extension not supported."),s}}}function rb(n,e,t,i){let s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(let _ in g.attributes)e.remove(g.attributes[_]);g.removeEventListener("dispose",o),delete s[g.id],a.unregister(g);let v=r.get(g);v&&(e.remove(v),r.delete(g)),i.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),t.memory.geometries++),v}function h(g){let v=g.attributes;for(let _ in v)e.update(v[_],n.ARRAY_BUFFER)}function u(g){let v=g.index,_=g.attributes.position,m=0;if(_===void 0)return;let w=v!==null?v.array.length:_.array.length/3-1,E=_.count>=65535?vo:xo,T=new E(Math.ceil(w/3)*6,1),R=T.array;if(v!==null){let x=v.array;m=v.version;for(let b=0,N=0;b<w;b+=3){let P=x[b+0],D=x[b+1],k=x[b+2];R[N++]=P,R[N++]=D,R[N++]=D,R[N++]=k,R[N++]=k,R[N++]=P}}else{m=_.version;for(let x=0,b=0;x<w;x+=3){let N=x+0,P=x+1,D=x+2;R[b++]=N,R[b++]=P,R[b++]=P,R[b++]=D,R[b++]=D,R[b++]=N}}T.version=m;let S=r.get(g);S&&e.remove(S),r.set(g,T)}function f(g){let v=r.get(g);if(v){let _=g.index;_!==null&&v.version<_.version&&u(g)}else u(g);return r.get(g)}function d(){for(let g in s){let v=s[g].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function ab(n,e,t){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,f){n.drawElements(i,f,r,u*a),t.update(f,i,1)}function c(u,f,d){d!==0&&(n.drawElementsInstanced(i,f,r,u*a,d),t.update(f,i,d))}function h(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,u,0,d);let v=0;for(let _=0;_<d;_++)v+=f[_];t.update(v,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function ob(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:Xe("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function lb(n,e,t){let i=new WeakMap,s=new Mt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(o);if(f===void 0||f.count!==u){let N=function(){x.dispose(),i.delete(o),o.removeEventListener("dispose",N)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,_=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],w=o.morphAttributes.color||[],E=0;d===!0&&(E=1),g===!0&&(E=2),v===!0&&(E=3);let T=o.attributes.position.count*E,R=1;T>e.maxTextureSize&&(R=Math.ceil(T/e.maxTextureSize),T=e.maxTextureSize);let S=new Float32Array(T*R*4*u),x=new mo(S,T,R,u);x.type=Kn,x.needsUpdate=!0;let b=E*4;for(let P=0;P<u;P++){let D=_[P],k=m[P],W=w[P],L=T*R*4*P;for(let $=0;$<D.count;$++){let Y=$*b;d===!0&&(s.fromBufferAttribute(D,$),S[L+Y+0]=s.x,S[L+Y+1]=s.y,S[L+Y+2]=s.z,S[L+Y+3]=0),g===!0&&(s.fromBufferAttribute(k,$),S[L+Y+4]=s.x,S[L+Y+5]=s.y,S[L+Y+6]=s.z,S[L+Y+7]=0),v===!0&&(s.fromBufferAttribute(W,$),S[L+Y+8]=s.x,S[L+Y+9]=s.y,S[L+Y+10]=s.z,S[L+Y+11]=W.itemSize===4?s.w:1)}}f={count:u,texture:x,size:new Ve(T,R)},i.set(o,f),o.addEventListener("dispose",N)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let d=0;for(let v=0;v<c.length;v++)d+=c[v];let g=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function cb(n,e,t,i,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,f=e.get(c,u);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var hb={[ju]:"LINEAR_TONE_MAPPING",[Qu]:"REINHARD_TONE_MAPPING",[ef]:"CINEON_TONE_MAPPING",[zo]:"ACES_FILMIC_TONE_MAPPING",[nf]:"AGX_TONE_MAPPING",[sf]:"NEUTRAL_TONE_MAPPING",[tf]:"CUSTOM_TONE_MAPPING"};function ub(n,e,t,i,s,r){let a=new Yn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Ht;h.setAttribute("position",new Tt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Tt([0,2,0,0,2,0],2));let u=new fc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new rt(h,u),d=new vr(-1,1,1,-1,0,1),g=null,v=null,_=!1,m,w=null,E=[],T=!1;this.setSize=function(R,S){a.setSize(R,S),o!==null&&o.setSize(R,S),l!==null&&l.setSize(R,S);for(let x=0;x<E.length;x++){let b=E[x];b.setSize&&b.setSize(R,S)}},this.setEffects=function(R){E=R,T=E.length>0&&E[0].isRenderPass===!0;let S=a.width,x=a.height;E.length>0&&o===null&&(o=new Yn(S,x,{type:bi,depthBuffer:!1,stencilBuffer:!1}),l=new Yn(S,x,{type:bi,depthBuffer:!1,stencilBuffer:!1}));let b=s===!0&&E.some(N=>N.needsDepthTexture===!0);b!==(a.depthTexture!==null)&&(b===!0&&c===null&&(c=new cs(S,x),r===!0&&(c.format=gs,c.type=Tr)),a.dispose(),a.depthTexture=b?c:null,a.resolveDepthBuffer=b,a.storeMultisampledDepthBuffer=b);for(let N=0;N<E.length;N++){let P=E[N];P.setSize&&P.setSize(S,x),b&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(R,S){if(_||R.toneMapping===Hi&&E.length===0)return!1;if(w=S,S!==null){let x=S.width,b=S.height;(a.width!==x||a.height!==b)&&this.setSize(x,b)}return T===!1&&R.setRenderTarget(a),m=R.toneMapping,R.toneMapping=Hi,!0},this.hasRenderPass=function(){return T},this.end=function(R,S){R.toneMapping=m,_=!0;let x=a,b=o;for(let N=0;N<E.length;N++){let P=E[N];P.enabled!==!1&&(P.render(R,b,x,S),P.needsSwap!==!1&&(x=b,b=b===o?l:o))}if(g!==R.outputColorSpace||v!==R.toneMapping){g=R.outputColorSpace,v=R.toneMapping,u.defines={},nt.getTransfer(g)===gt&&(u.defines.SRGB_TRANSFER="");let N=hb[v];N&&(u.defines[N]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=x.texture,R.setRenderTarget(w),R.render(f,d),w=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var cg=new rn,hg=new cs(1,1),ug=new Eo(1),fg=new mo,dg=new lc,pg=new To,G0=[],V0=[],W0=new Float32Array(16),X0=new Float32Array(9),$0=new Float32Array(4);function Na(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=G0[s];if(r===void 0&&(r=new Float32Array(s),G0[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function an(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function on(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function yh(n,e){let t=V0[e];t===void 0&&(t=new Int32Array(e),V0[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function fb(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function db(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;n.uniform2fv(this.addr,e),on(t,e)}}function pb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(an(t,e))return;n.uniform3fv(this.addr,e),on(t,e)}}function mb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;n.uniform4fv(this.addr,e),on(t,e)}}function gb(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(an(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),on(t,e)}else{if(an(t,i))return;$0.set(i),n.uniformMatrix2fv(this.addr,!1,$0),on(t,i)}}function _b(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(an(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),on(t,e)}else{if(an(t,i))return;X0.set(i),n.uniformMatrix3fv(this.addr,!1,X0),on(t,i)}}function xb(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(an(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),on(t,e)}else{if(an(t,i))return;W0.set(i),n.uniformMatrix4fv(this.addr,!1,W0),on(t,i)}}function vb(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function yb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;n.uniform2iv(this.addr,e),on(t,e)}}function Mb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(an(t,e))return;n.uniform3iv(this.addr,e),on(t,e)}}function bb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;n.uniform4iv(this.addr,e),on(t,e)}}function Sb(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function wb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;n.uniform2uiv(this.addr,e),on(t,e)}}function Tb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(an(t,e))return;n.uniform3uiv(this.addr,e),on(t,e)}}function Eb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;n.uniform4uiv(this.addr,e),on(t,e)}}function Mh(n){return n.version===0&&(n.compareFunction=mf,n.needsUpdate=!0),n}function Ab(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=Mh(hg):r=cg,t.setTexture2D(e||r,s)}function Rb(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||dg,s)}function Cb(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=Mh(ug):r=pg,t.setTextureCube(e||r,s)}function Pb(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||fg,s)}function Ib(n){switch(n){case 5126:return fb;case 35664:return db;case 35665:return pb;case 35666:return mb;case 35674:return gb;case 35675:return _b;case 35676:return xb;case 5124:case 35670:return vb;case 35667:case 35671:return yb;case 35668:case 35672:return Mb;case 35669:case 35673:return bb;case 5125:return Sb;case 36294:return wb;case 36295:return Tb;case 36296:return Eb;case 35678:case 36198:case 36298:case 36306:case 35682:return Ab;case 35679:case 36299:case 36307:return Rb;case 35680:case 36300:case 36308:case 36293:return Cb;case 36289:case 36303:case 36311:case 36292:return Pb}}function Lb(n,e){n.uniform1fv(this.addr,e)}function Nb(n,e){let t=Na(e,this.size,2);n.uniform2fv(this.addr,t)}function Db(n,e){let t=Na(e,this.size,3);n.uniform3fv(this.addr,t)}function Ub(n,e){let t=Na(e,this.size,4);n.uniform4fv(this.addr,t)}function Fb(n,e){let t=Na(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Ob(n,e){let t=Na(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Bb(n,e){let t=Na(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function kb(n,e){n.uniform1iv(this.addr,e)}function zb(n,e){n.uniform2iv(this.addr,e)}function Hb(n,e){n.uniform3iv(this.addr,e)}function Gb(n,e){n.uniform4iv(this.addr,e)}function Vb(n,e){n.uniform1uiv(this.addr,e)}function Wb(n,e){n.uniform2uiv(this.addr,e)}function Xb(n,e){n.uniform3uiv(this.addr,e)}function $b(n,e){n.uniform4uiv(this.addr,e)}function qb(n,e,t){let i=this.cache,s=e.length,r=yh(t,s);an(i,r)||(n.uniform1iv(this.addr,r),on(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Mh(hg):a=cg;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Yb(n,e,t){let i=this.cache,s=e.length,r=yh(t,s);an(i,r)||(n.uniform1iv(this.addr,r),on(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||dg,r[a])}function Zb(n,e,t){let i=this.cache,s=e.length,r=yh(t,s);an(i,r)||(n.uniform1iv(this.addr,r),on(i,r));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Mh(ug):a=pg;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function Kb(n,e,t){let i=this.cache,s=e.length,r=yh(t,s);an(i,r)||(n.uniform1iv(this.addr,r),on(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||fg,r[a])}function Jb(n){switch(n){case 5126:return Lb;case 35664:return Nb;case 35665:return Db;case 35666:return Ub;case 35674:return Fb;case 35675:return Ob;case 35676:return Bb;case 5124:case 35670:return kb;case 35667:case 35671:return zb;case 35668:case 35672:return Hb;case 35669:case 35673:return Gb;case 5125:return Vb;case 36294:return Wb;case 36295:return Xb;case 36296:return $b;case 35678:case 36198:case 36298:case 36306:case 35682:return qb;case 35679:case 36299:case 36307:return Yb;case 35680:case 36300:case 36308:case 36293:return Zb;case 36289:case 36303:case 36311:case 36292:return Kb}}var Df=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Ib(t.type)}},Uf=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Jb(t.type)}},Ff=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},Lf=/(\w+)(\])?(\[|\.)?/g;function q0(n,e){n.seq.push(e),n.map[e.id]=e}function jb(n,e,t){let i=n.name,s=i.length;for(Lf.lastIndex=0;;){let r=Lf.exec(i),a=Lf.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){q0(t,c===void 0?new Df(o,n,e):new Uf(o,n,e));break}else{let u=t.map[o];u===void 0&&(u=new Ff(o),q0(t,u)),t=u}}}var La=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);jb(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function Y0(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var Qb=37297,eS=0;function tS(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var Z0=new Ye;function nS(n){nt._getMatrix(Z0,nt.workingColorSpace,n);let e=`mat3( ${Z0.elements.map(t=>t.toFixed(4))} )`;switch(nt.getTransfer(n)){case fo:return[e,"LinearTransferOETF"];case gt:return[e,"sRGBTransferOETF"];default:return Ie("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function K0(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+tS(n.getShaderSource(e),o)}else return r}function iS(n,e){let t=nS(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var sS={[ju]:"Linear",[Qu]:"Reinhard",[ef]:"Cineon",[zo]:"ACESFilmic",[nf]:"AgX",[sf]:"Neutral",[tf]:"Custom"};function rS(n,e){let t=sS[e];return t===void 0?(Ie("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var _h=new F;function aS(){nt.getLuminanceCoefficients(_h);let n=_h.x.toFixed(4),e=_h.y.toFixed(4),t=_h.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function oS(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Jo).join(`
`)}function lS(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function cS(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function Jo(n){return n!==""}function J0(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function j0(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var hS=/^[ \t]*#include +<([\w\d./]+)>/gm;function Of(n){return n.replace(hS,uS)}function uS(n,e){let t=et[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Of(t)}var fS=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Q0(n){return n.replace(fS,dS)}function dS(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function eg(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var pS={[ko]:"SHADOWMAP_TYPE_PCF",[Ea]:"SHADOWMAP_TYPE_VSM"};function mS(n){return pS[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var gS={[Ra]:"ENVMAP_MODE_REFRACTION"};function _S(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":gS[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var xS={[Ju]:"ENVMAP_BLENDING_MULTIPLY",[g0]:"ENVMAP_BLENDING_MIX",[_0]:"ENVMAP_BLENDING_ADD"};function vS(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":xS[n.combine]||"ENVMAP_BLENDING_NONE"}function yS(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=mS(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=_S(t),u=vS(t),f=oS(t),d=lS(r),g=s.createProgram(),v,_,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(v=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Jo).join(`
`),v.length>0&&(v+=`
`),_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Jo).join(`
`),_.length>0&&(_+=`
`)):(v=[eg(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Jo).join(`
`),_=[eg(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Hi?"#define TONE_MAPPING":"",t.toneMapping!==Hi?et.tonemapping_pars_fragment:"",t.toneMapping!==Hi?rS("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",et.colorspace_pars_fragment,iS("linearToOutputTexel",t.outputColorSpace),aS(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Jo).join(`
`)),a=Of(a),a=J0(a,t),a=j0(a,t),o=Of(o),o=J0(o,t),o=j0(o,t),a=Q0(a),o=Q0(o),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,v=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,_=["#define varying in",t.glslVersion===xf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===xf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+_);let w=m+v+a,E=m+_+o,T=Y0(s,s.VERTEX_SHADER,w),R=Y0(s,s.FRAGMENT_SHADER,E);s.attachShader(g,T),s.attachShader(g,R),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function S(P){if(n.debug.checkShaderErrors){let D=s.getProgramInfoLog(g)||"",k=s.getShaderInfoLog(T)||"",W=s.getShaderInfoLog(R)||"",L=D.trim(),$=k.trim(),Y=W.trim(),V=!0,ie=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(V=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,T,R);else{let X=K0(s,T,"vertex"),ee=K0(s,R,"fragment");Xe("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+L+`
`+X+`
`+ee)}else L!==""?Ie("WebGLProgram: Program Info Log:",L):($===""||Y==="")&&(ie=!1);ie&&(P.diagnostics={runnable:V,programLog:L,vertexShader:{log:$,prefix:v},fragmentShader:{log:Y,prefix:_}})}s.deleteShader(T),s.deleteShader(R),x=new La(s,g),b=cS(s,g)}let x;this.getUniforms=function(){return x===void 0&&S(this),x};let b;this.getAttributes=function(){return b===void 0&&S(this),b};let N=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(g,Qb)),N},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=eS++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=T,this.fragmentShader=R,this}var MS=0,Bf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new kf(e),t.set(e,i)),i}},kf=class{constructor(e){this.id=MS++,this.code=e,this.usedTimes=0}};function bS(n){return n===Hs||n===Xo||n===$o}function SS(n,e,t,i,s,r){let a=new pa,o=new Bf,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return l.add(x),x===0?"uv":`uv${x}`}function g(x,b,N,P,D,k){let W=P.fog,L=D.geometry,$=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?P.environment:null,Y=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,V=e.get(x.envMap||$,Y),ie=f[x.type],X=i.precision;x.precision!==null&&(X=i.getMaxPrecision(x.precision),X!==x.precision&&Ie("WebGLProgram.getParameters:",x.precision,"not supported, using",X,"instead."));let ee=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,se=ee!==void 0?ee.length:0,be=0;L.morphAttributes.position!==void 0&&(be=1),L.morphAttributes.normal!==void 0&&(be=2),L.morphAttributes.color!==void 0&&(be=3);let Fe,K,he,Se;if(ie){let ve=Wi[ie];Fe=ve.vertexShader,K=ve.fragmentShader}else{Fe=x.vertexShader,K=x.fragmentShader;let ve=o.getVertexShaderStage(x),vt=o.getFragmentShaderStage(x);o.update(x,ve,vt),he=ve.id,Se=vt.id}let Ue=n.getRenderTarget(),xe=n.state.buffers.depth.getReversed(),qe=D.isInstancedMesh===!0,zt=D.isBatchedMesh===!0,ze=!!x.map,ft=!!x.matcap,mt=!!V,at=mt&&V.isPMREMTexture===!0,_n=!!x.aoMap,en=!!x.lightMap,Bn=!!x.bumpMap&&x.wireframe===!1,Ft=!!x.normalMap,Li=!!x.displacementMap,cn=!!x.emissiveMap,ti=!!x.metalnessMap,ni=!!x.roughnessMap,ii=x.anisotropy>0,O=x.clearcoat>0,si=x.diffuseRoughness>0,Lt=x.dispersion>0,Nt=x.retroreflectivity>0,_e=x.iridescence>0,tn=x.sheen>0,Ge=x.transmission>0,Ze=ii&&!!x.anisotropyMap,A=O&&!!x.clearcoatMap,y=O&&!!x.clearcoatNormalMap,H=O&&!!x.clearcoatRoughnessMap,re=si&&!!x.diffuseRoughnessMap,te=_e&&!!x.iridescenceMap,le=_e&&!!x.iridescenceThicknessMap,pe=tn&&!!x.sheenColorMap,J=tn&&!!x.sheenRoughnessMap,j=!!x.specularMap,ue=!!x.specularColorMap,I=!!x.specularIntensityMap,Q=Ge&&!!x.transmissionMap,Z=Ge&&!!x.thicknessMap,fe=!!x.gradientMap,oe=!!x.alphaMap,ce=x.alphaTest>0,Ne=!!x.alphaHash,Qe=!!x.extensions,ae=Hi;x.toneMapped&&(Ue===null||Ue.isXRRenderTarget===!0)&&(ae=n.toneMapping);let Oe=at?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,je={shaderID:ie,shaderType:x.type,shaderName:x.name,vertexShader:Fe,fragmentShader:K,defines:x.defines,customVertexShaderID:he,customFragmentShaderID:Se,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:X,batching:zt,batchingColor:zt&&D._colorsTexture!==null,instancing:qe,instancingColor:qe&&D.instanceColor!==null,instancingMorph:qe&&D.morphTexture!==null,outputColorSpace:Ue===null?n.outputColorSpace:Ue.isXRRenderTarget===!0?Ue.texture.colorSpace:nt.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:ze,matcap:ft,envMap:mt,envMapMode:mt&&V.mapping,envMapPMREM:at,envMapMaxLod:at?Oe.length-1:null,envMapSize:at?Oe[0].width:null,aoMap:_n,lightMap:en,bumpMap:Bn,normalMap:Ft,displacementMap:Li,emissiveMap:cn,normalMapObjectSpace:Ft&&x.normalMapType===b0,normalMapTangentSpace:Ft&&x.normalMapType===dh,packedNormalMap:Ft&&x.normalMapType===dh&&bS(x.normalMap.format),metalnessMap:ti,roughnessMap:ni,anisotropy:ii,anisotropyMap:Ze,clearcoat:O,clearcoatMap:A,clearcoatNormalMap:y,clearcoatRoughnessMap:H,diffuseRoughness:si,diffuseRoughnessMap:re,dispersion:Lt,retroreflection:Nt,iridescence:_e,iridescenceMap:te,iridescenceThicknessMap:le,sheen:tn,sheenColorMap:pe,sheenRoughnessMap:J,specularMap:j,specularColorMap:ue,specularIntensityMap:I,transmission:Ge,transmissionMap:Q,thicknessMap:Z,gradientMap:fe,opaque:x.transparent===!1&&x.blending===Aa&&x.alphaToCoverage===!1,alphaMap:oe,alphaTest:ce,alphaHash:Ne,combine:x.combine,mapUv:ze&&d(x.map.channel),aoMapUv:_n&&d(x.aoMap.channel),lightMapUv:en&&d(x.lightMap.channel),bumpMapUv:Bn&&d(x.bumpMap.channel),normalMapUv:Ft&&d(x.normalMap.channel),displacementMapUv:Li&&d(x.displacementMap.channel),emissiveMapUv:cn&&d(x.emissiveMap.channel),metalnessMapUv:ti&&d(x.metalnessMap.channel),roughnessMapUv:ni&&d(x.roughnessMap.channel),anisotropyMapUv:Ze&&d(x.anisotropyMap.channel),clearcoatMapUv:A&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:y&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:H&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:re&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:te&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:le&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:pe&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:J&&d(x.sheenRoughnessMap.channel),specularMapUv:j&&d(x.specularMap.channel),specularColorMapUv:ue&&d(x.specularColorMap.channel),specularIntensityMapUv:I&&d(x.specularIntensityMap.channel),transmissionMapUv:Q&&d(x.transmissionMap.channel),thicknessMapUv:Z&&d(x.thicknessMap.channel),alphaMapUv:oe&&d(x.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(Ft||ii),vertexNormals:!!L.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!L.attributes.uv&&(ze||oe),fog:!!W,useFog:x.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||L.attributes.normal===void 0&&Ft===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:xe,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:se,morphTextureStride:be,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:k.filter(ve=>ve.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:n.shadowMap.enabled&&N.length>0,shadowMapType:n.shadowMap.type,toneMapping:ae,decodeVideoTexture:ze&&x.map.isVideoTexture===!0&&nt.getTransfer(x.map.colorSpace)===gt,decodeVideoTextureEmissive:cn&&x.emissiveMap.isVideoTexture===!0&&nt.getTransfer(x.emissiveMap.colorSpace)===gt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Hn,flipSided:x.side===Un,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Qe&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Qe&&x.extensions.multiDraw===!0||zt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return je.vertexUv1s=l.has(1),je.vertexUv2s=l.has(2),je.vertexUv3s=l.has(3),l.clear(),je}function v(x){let b=[];if(x.shaderID?b.push(x.shaderID):(b.push(x.customVertexShaderID),b.push(x.customFragmentShaderID)),x.defines!==void 0)for(let N in x.defines)b.push(N),b.push(x.defines[N]);return x.isRawShaderMaterial===!1&&(_(b,x),m(b,x),b.push(n.outputColorSpace)),b.push(x.customProgramCacheKey),b.join()}function _(x,b){x.push(b.precision),x.push(b.outputColorSpace),x.push(b.envMapMode),x.push(b.envMapPMREM),x.push(b.envMapMaxLod),x.push(b.envMapSize),x.push(b.mapUv),x.push(b.alphaMapUv),x.push(b.lightMapUv),x.push(b.aoMapUv),x.push(b.bumpMapUv),x.push(b.normalMapUv),x.push(b.displacementMapUv),x.push(b.emissiveMapUv),x.push(b.metalnessMapUv),x.push(b.roughnessMapUv),x.push(b.anisotropyMapUv),x.push(b.clearcoatMapUv),x.push(b.clearcoatNormalMapUv),x.push(b.clearcoatRoughnessMapUv),x.push(b.diffuseRoughnessMapUv),x.push(b.iridescenceMapUv),x.push(b.iridescenceThicknessMapUv),x.push(b.sheenColorMapUv),x.push(b.sheenRoughnessMapUv),x.push(b.specularMapUv),x.push(b.specularColorMapUv),x.push(b.specularIntensityMapUv),x.push(b.transmissionMapUv),x.push(b.thicknessMapUv),x.push(b.combine),x.push(b.fogExp2),x.push(b.sizeAttenuation),x.push(b.morphTargetsCount),x.push(b.numSunLights),x.push(b.numDirLights),x.push(b.numPointLights),x.push(b.numSpotLights),x.push(b.numSpotLightMaps),x.push(b.numHemiLights),x.push(b.numRectAreaLights),x.push(b.numSunLightShadows),x.push(b.numDirLightShadows),x.push(b.numPointLightShadows),x.push(b.numSpotLightShadows),x.push(b.numSpotLightShadowsWithMaps),x.push(b.numLightProbes),x.push(b.numLightProbeGrids),x.push(b.shadowMapType),x.push(b.toneMapping),x.push(b.numClippingPlanes),x.push(b.numClipIntersection),x.push(b.depthPacking)}function m(x,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function w(x){let b=f[x.type],N;if(b){let P=Wi[b];N=U0.clone(P.uniforms)}else N=x.uniforms;return N}function E(x,b){let N=h.get(b);return N!==void 0?++N.usedTimes:(N=new yS(n,b,x,s),c.push(N),h.set(b,N)),N}function T(x){if(--x.usedTimes===0){let b=c.indexOf(x);c[b]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function R(x){o.remove(x)}function S(){o.dispose()}return{getParameters:g,getProgramCacheKey:v,getUniforms:w,acquireProgram:E,releaseProgram:T,releaseShaderCache:R,programs:c,dispose:S}}function wS(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function TS(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function tg(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function ng(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,g,v,_,m){let w=n[e];return w===void 0?(w={id:f.id,object:f,geometry:d,material:g,materialVariant:a(f),groupOrder:v,renderOrder:f.renderOrder,z:_,group:m},n[e]=w):(w.id=f.id,w.object=f,w.geometry=d,w.material=g,w.materialVariant=a(f),w.groupOrder=v,w.renderOrder=f.renderOrder,w.z=_,w.group=m),e++,w}function l(f,d,g,v,_,m,w){w.reversedDepth===!0&&(_=-_);let E=o(f,d,g,v,_,m);g.transmission>0?i.push(E):g.transparent===!0?s.push(E):t.push(E)}function c(f,d,g,v,_,m){let w=o(f,d,g,v,_,m);g.transmission>0?i.unshift(w):g.transparent===!0?s.unshift(w):t.unshift(w)}function h(f,d){t.length>1&&t.sort(f||TS),i.length>1&&i.sort(d||tg),s.length>1&&s.sort(d||tg)}function u(){for(let f=e,d=n.length;f<d;f++){let g=n[f];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function ES(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new ng,n.set(i,[a])):s>=r.length?(a=new ng,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function AS(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new we};break;case"SpotLight":t={position:new F,direction:new F,color:new we,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new we,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new we,groundColor:new we};break;case"RectAreaLight":t={color:new we,position:new F,halfWidth:new F,halfHeight:new F};break}return n[e.id]=t,t}}}function RS(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var CS=0;function PS(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function IS(n){let e=new AS,t=RS(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new F);let s=new F,r=new Be,a=new Be;function o(c){let h=0,u=0,f=0;for(let k=0;k<9;k++)i.probe[k].set(0,0,0);let d=0,g=0,v=0,_=0,m=0,w=0,E=0,T=0,R=0,S=0,x=0,b=0,N=0,P=0;c.sort(PS);for(let k=0,W=c.length;k<W;k++){let L=c[k],$=L.color,Y=L.intensity,V=L.distance,ie=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Hs?ie=L.shadow.map.texture:ie=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=$.r*Y,u+=$.g*Y,f+=$.b*Y;else if(L.isLightProbe){for(let X=0;X<9;X++)i.probe[X].addScaledVector(L.sh.coefficients[X],Y);P++}else if(L.isSunLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let ee=L.shadow,se=t.get(L);se.shadowIntensity=ee.intensity,se.shadowBias=ee.bias,se.shadowNormalBias=ee.normalBias,se.shadowRadius=ee.radius,se.shadowMapSize.copy(ee.mapSize).multiply(ee.getFrameExtents()),i.sunShadow[g]=se,i.sunShadowMap[g]=ie;let be=ee.getViewportCount();for(let Fe=0;Fe<be;Fe++)i.sunShadowMatrix[v+Fe]=ee.getMatrix(Fe),i.sunShadowCascade[v+Fe]=ee._cascadeData[Fe];v+=be,g++}i.sun[d]=X,d++}else if(L.isDirectionalLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let ee=L.shadow,se=t.get(L);se.shadowIntensity=ee.intensity,se.shadowBias=ee.bias,se.shadowNormalBias=ee.normalBias,se.shadowRadius=ee.radius,se.shadowMapSize=ee.mapSize,i.directionalShadow[_]=se,i.directionalShadowMap[_]=ie,i.directionalShadowMatrix[_]=L.shadow.matrix,R++}i.directional[_]=X,_++}else if(L.isSpotLight){let X=e.get(L);X.position.setFromMatrixPosition(L.matrixWorld),X.color.copy($).multiplyScalar(Y),X.distance=V,X.coneCos=Math.cos(L.angle),X.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),X.decay=L.decay,i.spot[w]=X;let ee=L.shadow;if(L.map&&(i.spotLightMap[b]=L.map,b++,ee.updateMatrices(L),L.castShadow&&N++),i.spotLightMatrix[w]=ee.matrix,L.castShadow){let se=t.get(L);se.shadowIntensity=ee.intensity,se.shadowBias=ee.bias,se.shadowNormalBias=ee.normalBias,se.shadowRadius=ee.radius,se.shadowMapSize=ee.mapSize,i.spotShadow[w]=se,i.spotShadowMap[w]=ie,x++}w++}else if(L.isRectAreaLight){let X=e.get(L);X.color.copy($).multiplyScalar(Y),X.halfWidth.set(L.width*.5,0,0),X.halfHeight.set(0,L.height*.5,0),i.rectArea[E]=X,E++}else if(L.isPointLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),X.distance=L.distance,X.decay=L.decay,L.castShadow){let ee=L.shadow,se=t.get(L);se.shadowIntensity=ee.intensity,se.shadowBias=ee.bias,se.shadowNormalBias=ee.normalBias,se.shadowRadius=ee.radius,se.shadowMapSize=ee.mapSize,se.shadowCameraNear=ee.camera.near,se.shadowCameraFar=ee.camera.far,i.pointShadow[m]=se,i.pointShadowMap[m]=ie,i.pointShadowMatrix[m]=L.shadow.matrix,S++}i.point[m]=X,m++}else if(L.isHemisphereLight){let X=e.get(L);X.skyColor.copy(L.color).multiplyScalar(Y),X.groundColor.copy(L.groundColor).multiplyScalar(Y),i.hemi[T]=X,T++}}E>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ye.LTC_FLOAT_1,i.rectAreaLTC2=ye.LTC_FLOAT_2):(i.rectAreaLTC1=ye.LTC_HALF_1,i.rectAreaLTC2=ye.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let D=i.hash;(D.sunLength!==d||D.directionalLength!==_||D.pointLength!==m||D.spotLength!==w||D.rectAreaLength!==E||D.hemiLength!==T||D.numSunShadows!==g||D.numDirectionalShadows!==R||D.numPointShadows!==S||D.numSpotShadows!==x||D.numSpotMaps!==b||D.numLightProbes!==P)&&(i.sun.length=d,i.directional.length=_,i.spot.length=w,i.rectArea.length=E,i.point.length=m,i.hemi.length=T,i.sunShadow.length=g,i.sunShadowMap.length=g,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=R,i.directionalShadowMap.length=R,i.directionalShadowMatrix.length=R,i.pointShadow.length=S,i.pointShadowMap.length=S,i.pointShadowMatrix.length=S,i.spotShadow.length=x,i.spotShadowMap.length=x,i.spotLightMatrix.length=x+b-N,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=N,i.numLightProbes=P,D.sunLength=d,D.directionalLength=_,D.pointLength=m,D.spotLength=w,D.rectAreaLength=E,D.hemiLength=T,D.numSunShadows=g,D.numDirectionalShadows=R,D.numPointShadows=S,D.numSpotShadows=x,D.numSpotMaps=b,D.numLightProbes=P,i.version=CS++)}function l(c,h){let u=0,f=0,d=0,g=0,v=0,_=0,m=h.matrixWorldInverse;for(let w=0,E=c.length;w<E;w++){let T=c[w];if(T.isSunLight){let R=i.sun[u];R.direction.setFromMatrixPosition(T.matrixWorld),R.direction.transformDirection(m),u++}else if(T.isDirectionalLight){let R=i.directional[f];R.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(m),f++}else if(T.isSpotLight){let R=i.spot[g];R.position.setFromMatrixPosition(T.matrixWorld),R.position.applyMatrix4(m),R.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(m),g++}else if(T.isRectAreaLight){let R=i.rectArea[v];R.position.setFromMatrixPosition(T.matrixWorld),R.position.applyMatrix4(m),a.identity(),r.copy(T.matrixWorld),r.premultiply(m),a.extractRotation(r),R.halfWidth.set(T.width*.5,0,0),R.halfHeight.set(0,T.height*.5,0),R.halfWidth.applyMatrix4(a),R.halfHeight.applyMatrix4(a),v++}else if(T.isPointLight){let R=i.point[d];R.position.setFromMatrixPosition(T.matrixWorld),R.position.applyMatrix4(m),d++}else if(T.isHemisphereLight){let R=i.hemi[_];R.direction.setFromMatrixPosition(T.matrixWorld),R.direction.transformDirection(m),_++}}}return{setup:o,setupView:l,state:i}}function ig(n){let e=new IS(n),t=[],i=[],s=[];function r(u){h.camera=u,t.length=0,i.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):t.push(u)}function o(u){i.push(u)}function l(){e.setup(t),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function LS(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new ig(n),e.set(s,[o])):r>=a.length?(o=new ig(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var NS=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,DS=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,US=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],FS=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],sg=new Be,Ko=new F,Nf=new F;function OS(n,e,t){let i=new Bs,s=new Ve,r=new Ve,a=new Mt,o=new dc,l=new pc,c={},h=t.maxTextureSize,u={[zi]:Un,[Un]:zi,[Hn]:Hn},f=new Oi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ve},radius:{value:4}},vertexShader:NS,fragmentShader:DS}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let g=new Ht;g.setAttribute("position",new $t(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new rt(g,f),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ko;let m=this.type;this.render=function(S,x,b){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||S.length===0)return;this.type===Tc&&(Ie("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ko);let N=n.getRenderTarget(),P=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),k=n.state;k.setBlending(Mr),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let W=m!==this.type;W&&x.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach($=>$.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,$=S.length;L<$;L++){let Y=S[L],V=Y.shadow;if(V===void 0){Ie("WebGLShadowMap:",Y,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let ie=V.getFrameExtents();s.multiply(ie),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ie.x),s.x=r.x*ie.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ie.y),s.y=r.y*ie.y,V.mapSize.y=r.y));let X=n.state.buffers.depth.getReversed();if(V.camera._reversedDepth=X,V.map===null||W===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Ea){if(Y.isPointLight){Ie("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Yn(s.x,s.y,{format:Hs,type:bi,minFilter:sn,magFilter:sn,generateMipmaps:!1}),V.map.texture.name=Y.name+".shadowMap",V.map.depthTexture=new cs(s.x,s.y,Kn),V.map.depthTexture.name=Y.name+".shadowMapDepth",V.map.depthTexture.format=as,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=qt,V.map.depthTexture.magFilter=qt}else Y.isPointLight?(V.map=new jo(s.x),V.map.depthTexture=new Eo(s.x,Mi)):(V.map=new Yn(s.x,s.y),V.map.depthTexture=new cs(s.x,s.y,Mi)),V.map.depthTexture.name=Y.name+".shadowMap",V.map.depthTexture.format=as,this.type===ko?(V.map.depthTexture.compareFunction=X?pf:df,V.map.depthTexture.minFilter=sn,V.map.depthTexture.magFilter=sn):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=qt,V.map.depthTexture.magFilter=qt);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let ee=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();Y.isPointLight!==!0&&V.updateMatrices(Y,b);let se=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:b.layers;for(let be=0;be<ee;be++){let Fe=V.getCamera(be);if(Y.isPointLight){let K=V.camera,he=V.matrix,Se=Y.distance||K.far;Se!==K.far&&(K.far=Se,K.updateProjectionMatrix()),Ko.setFromMatrixPosition(Y.matrixWorld),K.position.copy(Ko),Nf.copy(K.position),Nf.add(US[be]),K.up.copy(FS[be]),K.lookAt(Nf),K.updateMatrixWorld(),he.makeTranslation(-Ko.x,-Ko.y,-Ko.z),sg.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),V._frustum.setFromProjectionMatrix(sg,K.coordinateSystem,K.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)n.setRenderTarget(V.map,be),n.clear();else{be===0&&(n.setRenderTarget(V.map),n.clear());let K=V.getViewport(be);a.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),k.viewport(a)}i=V.getFrustum(be),T(x,b,Fe,Y,se,this.type)}V.isPointLightShadow!==!0&&this.type===Ea&&w(V,b),V.needsUpdate=!1}m=this.type,_.needsUpdate=!1,n.setRenderTarget(N,P,D)};function w(S,x){let b=e.update(v);f.defines.VSM_SAMPLES!==S.blurSamples&&(f.defines.VSM_SAMPLES=S.blurSamples,d.defines.VSM_SAMPLES=S.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),S.mapPass===null?S.mapPass=new Yn(s.x,s.y,{format:Hs,type:bi}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),f.uniforms.shadow_pass.value=S.map.depthTexture,f.uniforms.resolution.value.set(S.map.width,S.map.height),f.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(x,null,b,f,v,null),d.uniforms.shadow_pass.value=S.mapPass.texture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(x,null,b,d,v,null)}function E(S,x,b,N){let P=null,D=b.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(D!==void 0)P=D;else if(P=b.isPointLight===!0?l:o,n.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let k=P.uuid,W=x.uuid,L=c[k];L===void 0&&(L={},c[k]=L);let $=L[W];$===void 0&&($=P.clone(),L[W]=$,x.addEventListener("dispose",R)),P=$}if(P.visible=x.visible,P.wireframe=x.wireframe,N===Ea?P.side=x.shadowSide!==null?x.shadowSide:x.side:P.side=x.shadowSide!==null?x.shadowSide:u[x.side],P.alphaMap=x.alphaMap,P.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,P.map=x.map,P.clipShadows=x.clipShadows,P.clippingPlanes=x.clippingPlanes,P.clipIntersection=x.clipIntersection,P.displacementMap=x.displacementMap,P.displacementScale=x.displacementScale,P.displacementBias=x.displacementBias,P.wireframeLinewidth=x.wireframeLinewidth,P.linewidth=x.linewidth,b.isPointLight===!0&&P.isMeshDistanceMaterial===!0){let k=n.properties.get(P);k.light=b}return P}function T(S,x,b,N,P,D){if(S.visible===!1)return;if(S.layers.test(P)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&D===Ea)&&(!S.frustumCulled||S.intersectsFrustum(i))){S.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,S.matrixWorld);let L=e.update(S),$=S.material;if(Array.isArray($)){let Y=L.groups;for(let V=0,ie=Y.length;V<ie;V++){let X=Y[V],ee=$[X.materialIndex];if(ee&&ee.visible){let se=E(S,ee,N,D);S.onBeforeShadow(n,S,x,b,L,se,X),n.renderBufferDirect(b,null,L,se,S,X),S.onAfterShadow(n,S,x,b,L,se,X)}}}else if($.visible){let Y=E(S,$,N,D);S.onBeforeShadow(n,S,x,b,L,Y,null),n.renderBufferDirect(b,null,L,Y,S,null),S.onAfterShadow(n,S,x,b,L,Y,null)}}let W=S.children;for(let L=0,$=W.length;L<$;L++)T(W[L],x,b,N,P,D)}function R(S){S.target.removeEventListener("dispose",R);for(let b in c){let N=c[b],P=S.target.uuid;P in N&&(N[P].dispose(),delete N[P])}}}function BS(n,e){function t(){let I=!1,Q=new Mt,Z=null,fe=new Mt(0,0,0,0);return{setMask:function(oe){Z!==oe&&!I&&(n.colorMask(oe,oe,oe,oe),Z=oe)},setLocked:function(oe){I=oe},setClear:function(oe,ce,Ne,Qe,ae){ae===!0&&(oe*=Qe,ce*=Qe,Ne*=Qe),Q.set(oe,ce,Ne,Qe),fe.equals(Q)===!1&&(n.clearColor(oe,ce,Ne,Qe),fe.copy(Q))},reset:function(){I=!1,Z=null,fe.set(-1,0,0,0)}}}function i(){let I=!1,Q=!1,Z=null,fe=null,oe=null;return{setReversed:function(ce){if(Q!==ce){let Ne=e.get("EXT_clip_control");ce?Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.ZERO_TO_ONE_EXT):Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.NEGATIVE_ONE_TO_ONE_EXT),Q=ce;let Qe=oe;oe=null,this.setClear(Qe)}},getReversed:function(){return Q},setTest:function(ce){ce?xe(n.DEPTH_TEST):qe(n.DEPTH_TEST)},setMask:function(ce){Z!==ce&&!I&&(n.depthMask(ce),Z=ce)},setFunc:function(ce){if(Q&&(ce=L0[ce]),fe!==ce){switch(ce){case Ql:n.depthFunc(n.NEVER);break;case ec:n.depthFunc(n.ALWAYS);break;case tc:n.depthFunc(n.LESS);break;case la:n.depthFunc(n.LEQUAL);break;case nc:n.depthFunc(n.EQUAL);break;case ic:n.depthFunc(n.GEQUAL);break;case sc:n.depthFunc(n.GREATER);break;case rc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}fe=ce}},setLocked:function(ce){I=ce},setClear:function(ce){oe!==ce&&(oe=ce,Q&&(ce=1-ce),n.clearDepth(ce))},reset:function(){I=!1,Z=null,fe=null,oe=null,Q=!1}}}function s(){let I=!1,Q=null,Z=null,fe=null,oe=null,ce=null,Ne=null,Qe=null,ae=null;return{setTest:function(Oe){I||(Oe?xe(n.STENCIL_TEST):qe(n.STENCIL_TEST))},setMask:function(Oe){Q!==Oe&&!I&&(n.stencilMask(Oe),Q=Oe)},setFunc:function(Oe,je,ve){(Z!==Oe||fe!==je||oe!==ve)&&(n.stencilFunc(Oe,je,ve),Z=Oe,fe=je,oe=ve)},setOp:function(Oe,je,ve){(ce!==Oe||Ne!==je||Qe!==ve)&&(n.stencilOp(Oe,je,ve),ce=Oe,Ne=je,Qe=ve)},setLocked:function(Oe){I=Oe},setClear:function(Oe){ae!==Oe&&(n.clearStencil(Oe),ae=Oe)},reset:function(){I=!1,Q=null,Z=null,fe=null,oe=null,ce=null,Ne=null,Qe=null,ae=null}}}let r=new t,a=new i,o=new s,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,g=[],v=null,_=!1,m=null,w=null,E=null,T=null,R=null,S=null,x=null,b=new we(0,0,0),N=0,P=!1,D=null,k=null,W=null,L=null,$=null,Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,ie=0,X=n.getParameter(n.VERSION);X.indexOf("WebGL")!==-1?(ie=parseFloat(/^WebGL (\d)/.exec(X)[1]),V=ie>=1):X.indexOf("OpenGL ES")!==-1&&(ie=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),V=ie>=2);let ee=null,se={},be=n.getParameter(n.SCISSOR_BOX),Fe=n.getParameter(n.VIEWPORT),K=new Mt().fromArray(be),he=new Mt().fromArray(Fe);function Se(I,Q,Z,fe){let oe=new Uint8Array(4),ce=n.createTexture();n.bindTexture(I,ce),n.texParameteri(I,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(I,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ne=0;Ne<Z;Ne++)I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY?n.texImage3D(Q,0,n.RGBA,1,1,fe,0,n.RGBA,n.UNSIGNED_BYTE,oe):n.texImage2D(Q+Ne,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,oe);return ce}let Ue={};Ue[n.TEXTURE_2D]=Se(n.TEXTURE_2D,n.TEXTURE_2D,1),Ue[n.TEXTURE_CUBE_MAP]=Se(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ue[n.TEXTURE_2D_ARRAY]=Se(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ue[n.TEXTURE_3D]=Se(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),xe(n.DEPTH_TEST),a.setFunc(la),Bn(!1),Ft(Xu),xe(n.CULL_FACE),_n(Mr);function xe(I){h[I]!==!0&&(n.enable(I),h[I]=!0)}function qe(I){h[I]!==!1&&(n.disable(I),h[I]=!1)}function zt(I,Q){return f[I]!==Q?(n.bindFramebuffer(I,Q),f[I]=Q,I===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=Q),I===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=Q),!0):!1}function ze(I,Q){let Z=g,fe=!1;if(I){Z=d.get(Q),Z===void 0&&(Z=[],d.set(Q,Z));let oe=I.textures;if(Z.length!==oe.length||Z[0]!==n.COLOR_ATTACHMENT0){for(let ce=0,Ne=oe.length;ce<Ne;ce++)Z[ce]=n.COLOR_ATTACHMENT0+ce;Z.length=oe.length,fe=!0}}else Z[0]!==n.BACK&&(Z[0]=n.BACK,fe=!0);fe&&n.drawBuffers(Z)}function ft(I){return v!==I?(n.useProgram(I),v=I,!0):!1}let mt={[br]:n.FUNC_ADD,[Qm]:n.FUNC_SUBTRACT,[e0]:n.FUNC_REVERSE_SUBTRACT};mt[t0]=n.MIN,mt[n0]=n.MAX;let at={[i0]:n.ZERO,[s0]:n.ONE,[r0]:n.SRC_COLOR,[Zu]:n.SRC_ALPHA,[u0]:n.SRC_ALPHA_SATURATE,[c0]:n.DST_COLOR,[o0]:n.DST_ALPHA,[a0]:n.ONE_MINUS_SRC_COLOR,[Ku]:n.ONE_MINUS_SRC_ALPHA,[h0]:n.ONE_MINUS_DST_COLOR,[l0]:n.ONE_MINUS_DST_ALPHA,[f0]:n.CONSTANT_COLOR,[d0]:n.ONE_MINUS_CONSTANT_COLOR,[p0]:n.CONSTANT_ALPHA,[m0]:n.ONE_MINUS_CONSTANT_ALPHA};function _n(I,Q,Z,fe,oe,ce,Ne,Qe,ae,Oe){if(I===Mr){_===!0&&(qe(n.BLEND),_=!1);return}if(_===!1&&(xe(n.BLEND),_=!0),I!==jm){if(I!==m||Oe!==P){if((w!==br||R!==br)&&(n.blendEquation(n.FUNC_ADD),w=br,R=br),Oe)switch(I){case Aa:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case $u:n.blendFunc(n.ONE,n.ONE);break;case qu:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Yu:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Xe("WebGLState: Invalid blending: ",I);break}else switch(I){case Aa:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case $u:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case qu:Xe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Yu:Xe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Xe("WebGLState: Invalid blending: ",I);break}E=null,T=null,S=null,x=null,b.set(0,0,0),N=0,m=I,P=Oe}return}oe=oe||Q,ce=ce||Z,Ne=Ne||fe,(Q!==w||oe!==R)&&(n.blendEquationSeparate(mt[Q],mt[oe]),w=Q,R=oe),(Z!==E||fe!==T||ce!==S||Ne!==x)&&(n.blendFuncSeparate(at[Z],at[fe],at[ce],at[Ne]),E=Z,T=fe,S=ce,x=Ne),(Qe.equals(b)===!1||ae!==N)&&(n.blendColor(Qe.r,Qe.g,Qe.b,ae),b.copy(Qe),N=ae),m=I,P=!1}function en(I,Q){I.side===Hn?qe(n.CULL_FACE):xe(n.CULL_FACE);let Z=I.side===Un;Q&&(Z=!Z),Bn(Z),I.blending===Aa&&I.transparent===!1?_n(Mr):_n(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);let fe=I.stencilWrite;o.setTest(fe),fe&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),cn(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?xe(n.SAMPLE_ALPHA_TO_COVERAGE):qe(n.SAMPLE_ALPHA_TO_COVERAGE)}function Bn(I){D!==I&&(I?n.frontFace(n.CW):n.frontFace(n.CCW),D=I)}function Ft(I){I!==Km?(xe(n.CULL_FACE),I!==k&&(I===Xu?n.cullFace(n.BACK):I===Jm?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):qe(n.CULL_FACE),k=I}function Li(I){I!==W&&(V&&n.lineWidth(I),W=I)}function cn(I,Q,Z){I?(xe(n.POLYGON_OFFSET_FILL),(L!==Q||$!==Z)&&(L=Q,$=Z,a.getReversed()&&(Q=-Q,Z=-Z),n.polygonOffset(Q,Z))):qe(n.POLYGON_OFFSET_FILL)}function ti(I){I?xe(n.SCISSOR_TEST):qe(n.SCISSOR_TEST)}function ni(I){I===void 0&&(I=n.TEXTURE0+Y-1),ee!==I&&(n.activeTexture(I),ee=I)}function ii(I,Q,Z){Z===void 0&&(ee===null?Z=n.TEXTURE0+Y-1:Z=ee);let fe=se[Z];fe===void 0&&(fe={type:void 0,texture:void 0},se[Z]=fe),(fe.type!==I||fe.texture!==Q)&&(ee!==Z&&(n.activeTexture(Z),ee=Z),n.bindTexture(I,Q||Ue[I]),fe.type=I,fe.texture=Q)}function O(){let I=se[ee];I!==void 0&&I.type!==void 0&&(n.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function si(){try{n.compressedTexImage2D(...arguments)}catch(I){Xe("WebGLState:",I)}}function Lt(){try{n.compressedTexImage3D(...arguments)}catch(I){Xe("WebGLState:",I)}}function Nt(){try{n.texSubImage2D(...arguments)}catch(I){Xe("WebGLState:",I)}}function _e(){try{n.texSubImage3D(...arguments)}catch(I){Xe("WebGLState:",I)}}function tn(){try{n.compressedTexSubImage2D(...arguments)}catch(I){Xe("WebGLState:",I)}}function Ge(){try{n.compressedTexSubImage3D(...arguments)}catch(I){Xe("WebGLState:",I)}}function Ze(){try{n.texStorage2D(...arguments)}catch(I){Xe("WebGLState:",I)}}function A(){try{n.texStorage3D(...arguments)}catch(I){Xe("WebGLState:",I)}}function y(){try{n.texImage2D(...arguments)}catch(I){Xe("WebGLState:",I)}}function H(){try{n.texImage3D(...arguments)}catch(I){Xe("WebGLState:",I)}}function re(I){return u[I]!==void 0?u[I]:n.getParameter(I)}function te(I,Q){u[I]!==Q&&(n.pixelStorei(I,Q),u[I]=Q)}function le(I){K.equals(I)===!1&&(n.scissor(I.x,I.y,I.z,I.w),K.copy(I))}function pe(I){he.equals(I)===!1&&(n.viewport(I.x,I.y,I.z,I.w),he.copy(I))}function J(I,Q){let Z=c.get(Q);Z===void 0&&(Z=new WeakMap,c.set(Q,Z));let fe=Z.get(I);fe===void 0&&(fe=n.getUniformBlockIndex(Q,I.name),n.uniformBlockBinding(Q,fe,fe),Z.set(I,fe))}function j(I,Q,Z){let oe=c.get(Q).get(I);l[oe]!==Z&&(n.bindBufferBase(n.UNIFORM_BUFFER,oe,Z),l[oe]=Z)}function ue(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},ee=null,se={},f={},l={},d=new WeakMap,g=[],v=null,_=!1,m=null,w=null,E=null,T=null,R=null,S=null,x=null,b=new we(0,0,0),N=0,P=!1,D=null,k=null,W=null,L=null,$=null,K.set(0,0,n.canvas.width,n.canvas.height),he.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:xe,disable:qe,bindFramebuffer:zt,drawBuffers:ze,useProgram:ft,setBlending:_n,setMaterial:en,setFlipSided:Bn,setCullFace:Ft,setLineWidth:Li,setPolygonOffset:cn,setScissorTest:ti,activeTexture:ni,bindTexture:ii,unbindTexture:O,compressedTexImage2D:si,compressedTexImage3D:Lt,texImage2D:y,texImage3D:H,pixelStorei:te,getParameter:re,updateUBOMapping:J,uniformBlockBinding:j,texStorage2D:Ze,texStorage3D:A,texSubImage2D:Nt,texSubImage3D:_e,compressedTexSubImage2D:tn,compressedTexSubImage3D:Ge,scissor:le,viewport:pe,reset:ue}}function kS(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator=="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ve,h=new WeakMap,u=new Set,f,d=new WeakMap,g=new Set,v=new FinalizationRegistry(A=>g.delete(A)),_=!1;try{_=typeof OffscreenCanvas!="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(A,y){return _?new OffscreenCanvas(A,y):ua("canvas")}function w(A,y,H){let re=1,te=Ze(A);if((te.width>H||te.height>H)&&(re=H/Math.max(te.width,te.height)),re<1)if(typeof HTMLImageElement!="undefined"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&A instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&A instanceof ImageBitmap||typeof VideoFrame!="undefined"&&A instanceof VideoFrame){let le=Math.floor(re*te.width),pe=Math.floor(re*te.height);f===void 0&&(f=m(le,pe));let J=y?m(le,pe):f;return J.width=le,J.height=pe,J.getContext("2d").drawImage(A,0,0,le,pe),Ie("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+le+"x"+pe+")."),J}else return"data"in A&&Ie("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),A;return A}function E(A){return A.generateMipmaps}function T(A){n.generateMipmap(A)}function R(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function S(A,y,H,re,te,le=!1){if(A!==null){if(n[A]!==void 0)return n[A];Ie("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let pe;re&&(pe=e.get("EXT_texture_norm16"),pe||Ie("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=y;if(y===n.RED&&(H===n.FLOAT&&(J=n.R32F),H===n.HALF_FLOAT&&(J=n.R16F),H===n.UNSIGNED_BYTE&&(J=n.R8),H===n.UNSIGNED_SHORT&&pe&&(J=pe.R16_EXT),H===n.SHORT&&pe&&(J=pe.R16_SNORM_EXT)),y===n.RED_INTEGER&&(H===n.UNSIGNED_BYTE&&(J=n.R8UI),H===n.UNSIGNED_SHORT&&(J=n.R16UI),H===n.UNSIGNED_INT&&(J=n.R32UI),H===n.BYTE&&(J=n.R8I),H===n.SHORT&&(J=n.R16I),H===n.INT&&(J=n.R32I)),y===n.RG&&(H===n.FLOAT&&(J=n.RG32F),H===n.HALF_FLOAT&&(J=n.RG16F),H===n.UNSIGNED_BYTE&&(J=n.RG8),H===n.UNSIGNED_SHORT&&pe&&(J=pe.RG16_EXT),H===n.SHORT&&pe&&(J=pe.RG16_SNORM_EXT)),y===n.RG_INTEGER&&(H===n.UNSIGNED_BYTE&&(J=n.RG8UI),H===n.UNSIGNED_SHORT&&(J=n.RG16UI),H===n.UNSIGNED_INT&&(J=n.RG32UI),H===n.BYTE&&(J=n.RG8I),H===n.SHORT&&(J=n.RG16I),H===n.INT&&(J=n.RG32I)),y===n.RGB_INTEGER&&(H===n.UNSIGNED_BYTE&&(J=n.RGB8UI),H===n.UNSIGNED_SHORT&&(J=n.RGB16UI),H===n.UNSIGNED_INT&&(J=n.RGB32UI),H===n.BYTE&&(J=n.RGB8I),H===n.SHORT&&(J=n.RGB16I),H===n.INT&&(J=n.RGB32I)),y===n.RGBA_INTEGER&&(H===n.UNSIGNED_BYTE&&(J=n.RGBA8UI),H===n.UNSIGNED_SHORT&&(J=n.RGBA16UI),H===n.UNSIGNED_INT&&(J=n.RGBA32UI),H===n.BYTE&&(J=n.RGBA8I),H===n.SHORT&&(J=n.RGBA16I),H===n.INT&&(J=n.RGBA32I)),y===n.RGB&&(H===n.UNSIGNED_SHORT&&pe&&(J=pe.RGB16_EXT),H===n.SHORT&&pe&&(J=pe.RGB16_SNORM_EXT),H===n.UNSIGNED_INT_5_9_9_9_REV&&(J=n.RGB9_E5),H===n.UNSIGNED_INT_10F_11F_11F_REV&&(J=n.R11F_G11F_B10F)),y===n.RGBA){let j=le?fo:nt.getTransfer(te);H===n.FLOAT&&(J=n.RGBA32F),H===n.HALF_FLOAT&&(J=n.RGBA16F),H===n.UNSIGNED_BYTE&&(J=j===gt?n.SRGB8_ALPHA8:n.RGBA8),H===n.UNSIGNED_SHORT&&pe&&(J=pe.RGBA16_EXT),H===n.SHORT&&pe&&(J=pe.RGBA16_SNORM_EXT),H===n.UNSIGNED_SHORT_4_4_4_4&&(J=n.RGBA4),H===n.UNSIGNED_SHORT_5_5_5_1&&(J=n.RGB5_A1)}return(J===n.R16F||J===n.R32F||J===n.RG16F||J===n.RG32F||J===n.RGBA16F||J===n.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function x(A,y){let H;return A?y===null||y===Mi||y===Tr?H=n.DEPTH24_STENCIL8:y===Kn?H=n.DEPTH32F_STENCIL8:y===Pa&&(H=n.DEPTH24_STENCIL8,Ie("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===Mi||y===Tr?H=n.DEPTH_COMPONENT24:y===Kn?H=n.DEPTH_COMPONENT32F:y===Pa&&(H=n.DEPTH_COMPONENT16),H}function b(A,y){return E(A)===!0||A.isFramebufferTexture&&A.minFilter!==qt&&A.minFilter!==sn?Math.log2(Math.max(y.width,y.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?y.mipmaps.length:1}function N(A){let y=new WeakRef(A);i.get(A).__ref=y,g.add(y),v.register(A,y,y)}function P(A){let y=i.get(A).__ref;y!==void 0&&(g.delete(y),v.unregister(y))}function D(A){W(A.target)}function k(A){L(A.target)}function W(A){A.removeEventListener("dispose",D),P(A),Y(A),A.isVideoTexture&&h.delete(A),A.isHTMLTexture&&u.delete(A)}function L(A){A.removeEventListener("dispose",k),P(A),ie(A)}function $(){for(let A of g){let y=A.deref();y!==void 0&&(y.isRenderTarget===!0?L(y):W(y))}g.clear(),u.clear()}function Y(A){let y=i.get(A);if(y.__webglInit===void 0)return;let H=A.source,re=d.get(H);if(re){let te=re[y.__cacheKey];te.usedTimes--,te.usedTimes===0&&V(A),Object.keys(re).length===0&&d.delete(H)}i.remove(A)}function V(A){let y=i.get(A);n.deleteTexture(y.__webglTexture);let H=A.source,re=d.get(H);delete re[y.__cacheKey],a.memory.textures--}function ie(A){let y=i.get(A);y.__depthDisposeCallback&&y.__depthDisposeCallback();let H=A.depthTexture;if(H&&H.renderTarget===A&&W(H),A.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(y.__webglFramebuffer[te]))for(let le=0;le<y.__webglFramebuffer[te].length;le++)n.deleteFramebuffer(y.__webglFramebuffer[te][le]);else n.deleteFramebuffer(y.__webglFramebuffer[te]);y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer[te])}else{if(Array.isArray(y.__webglFramebuffer))for(let te=0;te<y.__webglFramebuffer.length;te++)n.deleteFramebuffer(y.__webglFramebuffer[te]);else n.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&n.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let te=0;te<y.__webglColorRenderbuffer.length;te++)y.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(y.__webglColorRenderbuffer[te]);y.__webglDepthRenderbuffer&&n.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let re=A.textures;for(let te=0,le=re.length;te<le;te++){let pe=i.get(re[te]);pe.__webglTexture&&(n.deleteTexture(pe.__webglTexture),a.memory.textures--),i.remove(re[te])}i.remove(A)}let X=0;function ee(){X=0}function se(){return X}function be(A){X=A}function Fe(){let A=X;return A>=s.maxTextures&&Ie("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,A}function K(A){let y=[];return y.push(A.wrapS),y.push(A.wrapT),y.push(A.wrapR||0),y.push(A.magFilter),y.push(A.minFilter),y.push(A.anisotropy),y.push(A.internalFormat),y.push(A.format),y.push(A.type),y.push(A.generateMipmaps),y.push(A.mipmapsAutoUpdate),y.push(A.premultiplyAlpha),y.push(A.flipY),y.push(A.unpackAlignment),y.push(A.colorSpace),y.join()}function he(A,y){let H=i.get(A);if(A.isVideoTexture&&tn(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&H.__version!==A.version){let re=A.image;if(re===null)Ie("WebGLRenderer: Texture marked for update but no image data found.");else if(re.complete===!1)Ie("WebGLRenderer: Texture marked for update but image is incomplete");else{en(H,A,y);return}}else A.isExternalTexture&&(H.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,H.__webglTexture,n.TEXTURE0+y)}function Se(A,y){let H=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&H.__version!==A.version){en(H,A,y);return}else A.isExternalTexture&&(H.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,H.__webglTexture,n.TEXTURE0+y)}function Ue(A,y){let H=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&H.__version!==A.version){en(H,A,y);return}t.bindTexture(n.TEXTURE_3D,H.__webglTexture,n.TEXTURE0+y)}function xe(A,y){let H=i.get(A);if(A.version>0&&H.__version!==A.version){Bn(H,A,y);return}t.bindTexture(n.TEXTURE_CUBE_MAP,H.__webglTexture,n.TEXTURE0+y)}let qe={[Ui]:n.REPEAT,[ai]:n.CLAMP_TO_EDGE,[ca]:n.MIRRORED_REPEAT},zt={[qt]:n.NEAREST,[Rc]:n.NEAREST_MIPMAP_NEAREST,[wr]:n.NEAREST_MIPMAP_LINEAR,[sn]:n.LINEAR,[Ca]:n.LINEAR_MIPMAP_NEAREST,[li]:n.LINEAR_MIPMAP_LINEAR},ze={[w0]:n.NEVER,[mf]:n.ALWAYS,[T0]:n.LESS,[df]:n.LEQUAL,[E0]:n.EQUAL,[pf]:n.GEQUAL,[A0]:n.GREATER,[R0]:n.NOTEQUAL};function ft(A,y){if(y.type===Kn&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===sn||y.magFilter===Ca||y.magFilter===wr||y.magFilter===li||y.minFilter===sn||y.minFilter===Ca||y.minFilter===wr||y.minFilter===li)&&Ie("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,qe[y.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,qe[y.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,qe[y.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,zt[y.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,zt[y.minFilter]),y.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,ze[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===qt||y.minFilter!==wr&&y.minFilter!==li||y.type===Kn&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||i.get(y).__currentAnisotropy){let H=e.get("EXT_texture_filter_anisotropic");n.texParameterf(A,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),i.get(y).__currentAnisotropy=y.anisotropy}}}function mt(A,y){let H=!1;A.__webglInit===void 0&&(A.__webglInit=!0,y.addEventListener("dispose",D),N(y));let re=y.source,te=d.get(re);te===void 0&&(te={},d.set(re,te));let le=K(y);if(le!==A.__cacheKey){te[le]===void 0&&(te[le]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,H=!0),te[le].usedTimes++;let pe=te[A.__cacheKey];pe!==void 0&&(te[A.__cacheKey].usedTimes--,pe.usedTimes===0&&V(y)),A.__cacheKey=le,A.__webglTexture=te[le].texture}return H}function at(A,y,H){return Math.floor(Math.floor(A/H)/y)}function _n(A,y,H,re){let le=A.updateRanges;if(le.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,y.width,y.height,H,re,y.data);else{le.sort((I,Q)=>I.start-Q.start);let pe=0;for(let I=1;I<le.length;I++){let Q=le[pe],Z=le[I],fe=Q.start+Q.count,oe=at(Z.start,y.width,4),ce=at(Q.start,y.width,4);Z.start<=fe+1&&oe===ce&&at(Z.start+Z.count-1,y.width,4)===oe?Q.count=Math.max(Q.count,Z.start+Z.count-Q.start):(++pe,le[pe]=Z)}le.length=pe+1;let J=t.getParameter(n.UNPACK_ROW_LENGTH),j=t.getParameter(n.UNPACK_SKIP_PIXELS),ue=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,y.width);for(let I=0,Q=le.length;I<Q;I++){let Z=le[I],fe=Math.floor(Z.start/4),oe=Math.ceil(Z.count/4),ce=fe%y.width,Ne=Math.floor(fe/y.width),Qe=oe,ae=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,ce),t.pixelStorei(n.UNPACK_SKIP_ROWS,Ne),t.texSubImage2D(n.TEXTURE_2D,0,ce,Ne,Qe,ae,H,re,y.data)}A.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,J),t.pixelStorei(n.UNPACK_SKIP_PIXELS,j),t.pixelStorei(n.UNPACK_SKIP_ROWS,ue)}}function en(A,y,H){let re=n.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(re=n.TEXTURE_2D_ARRAY),y.isData3DTexture&&(re=n.TEXTURE_3D);let te=mt(A,y),le=y.source;t.bindTexture(re,A.__webglTexture,n.TEXTURE0+H);let pe=i.get(le);if(le.version!==pe.__version||te===!0){if(t.activeTexture(n.TEXTURE0+H),(typeof ImageBitmap!="undefined"&&y.image instanceof ImageBitmap)===!1){let ae=nt.getPrimaries(nt.workingColorSpace),Oe=y.colorSpace===_s?null:nt.getPrimaries(y.colorSpace),je=y.colorSpace===_s||ae===Oe?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,je)}t.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment);let j=w(y.image,!1,s.maxTextureSize);j=Ge(y,j);let ue=r.convert(y.format,y.colorSpace),I=r.convert(y.type),Q=S(y.internalFormat,ue,I,y.normalized,y.colorSpace,y.isVideoTexture);ft(re,y);let Z,fe=y.mipmaps,oe=y.isVideoTexture!==!0,ce=pe.__version===void 0||te===!0,Ne=le.dataReady,Qe=b(y,j);if(y.isDepthTexture)Q=x(y.format===gs,y.type),ce&&(oe?t.texStorage2D(n.TEXTURE_2D,1,Q,j.width,j.height):t.texImage2D(n.TEXTURE_2D,0,Q,j.width,j.height,0,ue,I,null));else if(y.isDataTexture)if(fe.length>0){oe&&ce&&t.texStorage2D(n.TEXTURE_2D,Qe,Q,fe[0].width,fe[0].height);for(let ae=0,Oe=fe.length;ae<Oe;ae++)Z=fe[ae],oe?Ne&&t.texSubImage2D(n.TEXTURE_2D,ae,0,0,Z.width,Z.height,ue,I,Z.data):t.texImage2D(n.TEXTURE_2D,ae,Q,Z.width,Z.height,0,ue,I,Z.data);y.generateMipmaps=!1}else oe?(ce&&t.texStorage2D(n.TEXTURE_2D,Qe,Q,j.width,j.height),Ne&&_n(y,j,ue,I)):t.texImage2D(n.TEXTURE_2D,0,Q,j.width,j.height,0,ue,I,j.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){oe&&ce&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Qe,Q,fe[0].width,fe[0].height,j.depth);for(let ae=0,Oe=fe.length;ae<Oe;ae++)if(Z=fe[ae],y.format!==ci)if(ue!==null)if(oe){if(Ne)if(y.layerUpdates.size>0){let je=Ef(Z.width,Z.height,y.format,y.type);for(let ve of y.layerUpdates){let vt=Z.data.subarray(ve*je/Z.data.BYTES_PER_ELEMENT,(ve+1)*je/Z.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ae,0,0,ve,Z.width,Z.height,1,ue,vt)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ae,0,0,0,Z.width,Z.height,j.depth,ue,Z.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ae,Q,Z.width,Z.height,j.depth,0,Z.data,0,0);else Ie("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else oe?Ne&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ae,0,0,0,Z.width,Z.height,j.depth,ue,I,Z.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ae,Q,Z.width,Z.height,j.depth,0,ue,I,Z.data);y.layerUpdates.size>0&&y.clearLayerUpdates()}else{oe&&ce&&t.texStorage2D(n.TEXTURE_2D,Qe,Q,fe[0].width,fe[0].height);for(let ae=0,Oe=fe.length;ae<Oe;ae++)Z=fe[ae],y.format!==ci?ue!==null?oe?Ne&&t.compressedTexSubImage2D(n.TEXTURE_2D,ae,0,0,Z.width,Z.height,ue,Z.data):t.compressedTexImage2D(n.TEXTURE_2D,ae,Q,Z.width,Z.height,0,Z.data):Ie("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):oe?Ne&&t.texSubImage2D(n.TEXTURE_2D,ae,0,0,Z.width,Z.height,ue,I,Z.data):t.texImage2D(n.TEXTURE_2D,ae,Q,Z.width,Z.height,0,ue,I,Z.data)}else if(y.isDataArrayTexture)if(oe){if(ce&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Qe,Q,j.width,j.height,j.depth),Ne)if(y.layerUpdates.size>0){let ae=Ef(j.width,j.height,y.format,y.type);for(let Oe of y.layerUpdates){let je=j.data.subarray(Oe*ae/j.data.BYTES_PER_ELEMENT,(Oe+1)*ae/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Oe,j.width,j.height,1,ue,I,je)}y.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,ue,I,j.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Q,j.width,j.height,j.depth,0,ue,I,j.data);else if(y.isData3DTexture)oe?(ce&&t.texStorage3D(n.TEXTURE_3D,Qe,Q,j.width,j.height,j.depth),Ne&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,ue,I,j.data)):t.texImage3D(n.TEXTURE_3D,0,Q,j.width,j.height,j.depth,0,ue,I,j.data);else if(y.isFramebufferTexture){if(ce)if(oe)t.texStorage2D(n.TEXTURE_2D,Qe,Q,j.width,j.height);else{let ae=j.width,Oe=j.height;for(let je=0;je<Qe;je++)t.texImage2D(n.TEXTURE_2D,je,Q,ae,Oe,0,ue,I,null),ae>>=1,Oe>>=1}}else if(y.isHTMLTexture){if("texElementImage2D"in n){let ae=n.canvas;if(ae.hasAttribute("layoutsubtree")||ae.setAttribute("layoutsubtree","true"),j.parentNode!==ae){ae.appendChild(j),u.add(y),ae.onpaint=Oe=>{let je=Oe.changedElements;for(let ve of u)je.includes(ve.image)&&(ve.needsUpdate=!0)},ae.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,j);else{let je=n.RGBA,ve=n.RGBA,vt=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,je,ve,vt,j)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(fe.length>0){if(oe&&ce){let ae=Ze(fe[0]);t.texStorage2D(n.TEXTURE_2D,Qe,Q,ae.width,ae.height)}for(let ae=0,Oe=fe.length;ae<Oe;ae++)Z=fe[ae],oe?Ne&&t.texSubImage2D(n.TEXTURE_2D,ae,0,0,ue,I,Z):t.texImage2D(n.TEXTURE_2D,ae,Q,ue,I,Z);y.generateMipmaps=!1}else if(oe){if(ce){let ae=Ze(j);t.texStorage2D(n.TEXTURE_2D,Qe,Q,ae.width,ae.height)}Ne&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ue,I,j)}else t.texImage2D(n.TEXTURE_2D,0,Q,ue,I,j);E(y)&&y.mipmapsAutoUpdate===!0&&T(re),pe.__version=le.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function Bn(A,y,H){if(y.image.length!==6)return;let re=mt(A,y),te=y.source;t.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+H);let le=i.get(te);if(te.version!==le.__version||re===!0){t.activeTexture(n.TEXTURE0+H);let pe=nt.getPrimaries(nt.workingColorSpace),J=y.colorSpace===_s?null:nt.getPrimaries(y.colorSpace),j=y.colorSpace===_s||pe===J?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let ue=y.isCompressedTexture||y.image[0].isCompressedTexture,I=y.image[0]&&y.image[0].isDataTexture,Q=[];for(let ve=0;ve<6;ve++)!ue&&!I?Q[ve]=w(y.image[ve],!0,s.maxCubemapSize):Q[ve]=I?y.image[ve].image:y.image[ve],Q[ve]=Ge(y,Q[ve]);let Z=Q[0],fe=r.convert(y.format,y.colorSpace),oe=r.convert(y.type),ce=S(y.internalFormat,fe,oe,y.normalized,y.colorSpace),Ne=y.isVideoTexture!==!0,Qe=le.__version===void 0||re===!0,ae=te.dataReady,Oe=b(y,Z);ft(n.TEXTURE_CUBE_MAP,y);let je;if(y.isDepthTexture){if(ce=x(y.format===gs,y.type),Qe)if(Ne)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,ce,Z.width,Z.height);else for(let ve=0;ve<6;ve++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,ce,Z.width,Z.height,0,fe,oe,null)}else if(ue){Ne&&Qe&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Oe,ce,Z.width,Z.height);for(let ve=0;ve<6;ve++){je=Q[ve].mipmaps;for(let vt=0;vt<je.length;vt++){let hn=je[vt];y.format!==ci?fe!==null?Ne?ae&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,vt,0,0,hn.width,hn.height,fe,hn.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,vt,ce,hn.width,hn.height,0,hn.data):Ie("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ne?ae&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,vt,0,0,hn.width,hn.height,fe,oe,hn.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,vt,ce,hn.width,hn.height,0,fe,oe,hn.data)}}}else{if(je=y.mipmaps,Ne&&Qe){je.length>0&&Oe++;let ve=Ze(Q[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Oe,ce,ve.width,ve.height)}for(let ve=0;ve<6;ve++)if(I){Ne?ae&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,Q[ve].width,Q[ve].height,fe,oe,Q[ve].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,ce,Q[ve].width,Q[ve].height,0,fe,oe,Q[ve].data);for(let vt=0;vt<je.length;vt++){let Rs=je[vt].image[ve].image;Ne?ae&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,vt+1,0,0,Rs.width,Rs.height,fe,oe,Rs.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,vt+1,ce,Rs.width,Rs.height,0,fe,oe,Rs.data)}}else{Ne?ae&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,fe,oe,Q[ve]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,ce,fe,oe,Q[ve]);for(let vt=0;vt<je.length;vt++){let hn=je[vt];Ne?ae&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,vt+1,0,0,fe,oe,hn.image[ve]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ve,vt+1,ce,fe,oe,hn.image[ve])}}}E(y)&&y.mipmapsAutoUpdate===!0&&T(n.TEXTURE_CUBE_MAP),le.__version=te.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function Ft(A,y,H,re,te,le){let pe=r.convert(H.format,H.colorSpace),J=r.convert(H.type),j=S(H.internalFormat,pe,J,H.normalized,H.colorSpace),ue=i.get(y),I=i.get(H);if(I.__renderTarget=y,!ue.__hasExternalTextures){let Q=Math.max(1,y.width>>le),Z=Math.max(1,y.height>>le);te===n.TEXTURE_3D||te===n.TEXTURE_2D_ARRAY?t.texImage3D(te,le,j,Q,Z,y.depth,0,pe,J,null):t.texImage2D(te,le,j,Q,Z,0,pe,J,null)}t.bindFramebuffer(n.FRAMEBUFFER,A),_e(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,te,I.__webglTexture,0,Nt(y)):(te===n.TEXTURE_2D||te>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,re,te,I.__webglTexture,le),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Li(A,y,H){if(n.bindRenderbuffer(n.RENDERBUFFER,A),y.depthBuffer){let re=y.depthTexture,te=re&&re.isDepthTexture?re.type:null,le=x(y.stencilBuffer,te),pe=y.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;_e(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Nt(y),le,y.width,y.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,Nt(y),le,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,le,y.width,y.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,pe,n.RENDERBUFFER,A)}else{let re=y.textures;for(let te=0;te<re.length;te++){let le=re[te],pe=r.convert(le.format,le.colorSpace),J=r.convert(le.type),j=S(le.internalFormat,pe,J,le.normalized,le.colorSpace);_e(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Nt(y),j,y.width,y.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,Nt(y),j,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,j,y.width,y.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function cn(A,y,H){let re=y.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,A),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let te=i.get(y.depthTexture);te.__renderTarget=y;let le=re?y.depthTexture.image[0]:y.depthTexture.image;(!te.__webglTexture||le.width!==y.width||le.height!==y.height)&&(le.width=y.width,le.height=y.height,y.depthTexture.needsUpdate=!0),re?xe(y.depthTexture,0):he(y.depthTexture,0);let pe=te.__webglTexture,J=Nt(y),j=re?n.TEXTURE_CUBE_MAP_POSITIVE_X+H:n.TEXTURE_2D,ue=y.depthTexture.format===gs?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(y.depthTexture.format===as)_e(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ue,j,pe,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,ue,j,pe,0);else if(y.depthTexture.format===gs)_e(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ue,j,pe,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,ue,j,pe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ti(A){let y=i.get(A),H=A.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==A.depthTexture){let re=A.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),re){let te=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,re.removeEventListener("dispose",te)};re.addEventListener("dispose",te),y.__depthDisposeCallback=te}y.__boundDepthTexture=re}if(A.depthTexture&&!y.__autoAllocateDepthBuffer)if(H)for(let re=0;re<6;re++)cn(y.__webglFramebuffer[re],A,re);else A.texture.mipmaps.length>0?cn(y.__webglFramebuffer[0],A,0):cn(y.__webglFramebuffer,A,0);else if(H){y.__webglDepthbuffer=[];for(let re=0;re<6;re++)if(t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[re]),y.__webglDepthbuffer[re]===void 0)y.__webglDepthbuffer[re]=n.createRenderbuffer(),Li(y.__webglDepthbuffer[re],A,!1);else{let te=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,le=y.__webglDepthbuffer[re];n.bindRenderbuffer(n.RENDERBUFFER,le),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,le)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=n.createRenderbuffer(),Li(y.__webglDepthbuffer,A,!1);else{let te=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,le=y.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,le),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,le)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function ni(A,y,H){let re=i.get(A);y!==void 0&&Ft(re.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),H!==void 0&&ti(A)}function ii(A){let y=A.texture,H=i.get(A),re=i.get(y);A.addEventListener("dispose",k),N(A);let te=A.textures,le=A.isWebGLCubeRenderTarget===!0,pe=te.length>1;if(pe||(re.__webglTexture===void 0&&(re.__webglTexture=n.createTexture()),re.__version=y.version,a.memory.textures++),le){H.__webglFramebuffer=[];for(let J=0;J<6;J++)if(y.mipmaps.length>0){H.__webglFramebuffer[J]=[];for(let j=0;j<y.mipmaps.length;j++)H.__webglFramebuffer[J][j]=n.createFramebuffer()}else H.__webglFramebuffer[J]=n.createFramebuffer()}else{if(y.mipmaps.length>0){H.__webglFramebuffer=[];for(let J=0;J<y.mipmaps.length;J++)H.__webglFramebuffer[J]=n.createFramebuffer()}else H.__webglFramebuffer=n.createFramebuffer();if(pe)for(let J=0,j=te.length;J<j;J++){let ue=i.get(te[J]);ue.__webglTexture===void 0&&(ue.__webglTexture=n.createTexture(),a.memory.textures++)}if(A.samples>0&&_e(A)===!1){H.__webglMultisampledFramebuffer=n.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let J=0;J<te.length;J++){let j=te[J];H.__webglColorRenderbuffer[J]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,H.__webglColorRenderbuffer[J]);let ue=r.convert(j.format,j.colorSpace),I=r.convert(j.type),Q=S(j.internalFormat,ue,I,j.normalized,j.colorSpace,A.isXRRenderTarget===!0),Z=Nt(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,Z,Q,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+J,n.RENDERBUFFER,H.__webglColorRenderbuffer[J])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(H.__webglDepthRenderbuffer=n.createRenderbuffer(),Li(H.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(le){t.bindTexture(n.TEXTURE_CUBE_MAP,re.__webglTexture),ft(n.TEXTURE_CUBE_MAP,y);for(let J=0;J<6;J++)if(y.mipmaps.length>0)for(let j=0;j<y.mipmaps.length;j++)Ft(H.__webglFramebuffer[J][j],A,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,j);else Ft(H.__webglFramebuffer[J],A,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);E(y)?T(n.TEXTURE_CUBE_MAP):y.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),t.unbindTexture()}else if(pe){for(let J=0,j=te.length;J<j;J++){let ue=te[J],I=i.get(ue),Q=n.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(Q=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Q,I.__webglTexture),ft(Q,ue),Ft(H.__webglFramebuffer,A,ue,n.COLOR_ATTACHMENT0+J,Q,0),E(ue)&&T(Q)}t.unbindTexture()}else{let J=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(J=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(J,re.__webglTexture),ft(J,y),y.mipmaps.length>0)for(let j=0;j<y.mipmaps.length;j++)Ft(H.__webglFramebuffer[j],A,y,n.COLOR_ATTACHMENT0,J,j);else Ft(H.__webglFramebuffer,A,y,n.COLOR_ATTACHMENT0,J,0);E(y)?T(J):y.mipmaps.length>0&&n.texParameteri(J,n.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&ti(A)}function O(A){let y=A.textures;for(let H=0,re=y.length;H<re;H++){let te=y[H];if(E(te)&&te.mipmapsAutoUpdate===!0){let le=R(A),pe=i.get(te).__webglTexture;t.bindTexture(le,pe),T(le),t.unbindTexture()}}}let si=[];function Lt(A){if(A.samples>0){if(_e(A)===!1){let y=A.textures,H=A.width,re=A.height,te=n.COLOR_BUFFER_BIT,le=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,pe=i.get(A),J=y.length>1;if(J)for(let ue=0;ue<y.length;ue++)t.bindFramebuffer(n.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,pe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,pe.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,pe.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,pe.__webglFramebuffer);for(let ue=0;ue<y.length;ue++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(te|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(te|=n.STENCIL_BUFFER_BIT)),J){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,pe.__webglColorRenderbuffer[ue]);let I=i.get(y[ue]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,I,0)}n.blitFramebuffer(0,0,H,re,0,0,H,re,te,n.NEAREST),l===!0&&(si.length=0,si.push(n.COLOR_ATTACHMENT0+ue),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&si.push(le),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,si))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),J)for(let ue=0;ue<y.length;ue++){t.bindFramebuffer(n.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.RENDERBUFFER,pe.__webglColorRenderbuffer[ue]);let I=i.get(y[ue]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,pe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.TEXTURE_2D,I,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,pe.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){let y=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[y])}}}function Nt(A){return Math.min(s.maxSamples,A.samples)}function _e(A){let y=i.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function tn(A){let y=a.render.frame;h.get(A)!==y&&(h.set(A,y),A.update())}function Ge(A,y){let H=A.colorSpace,re=A.format,te=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||H!==In&&H!==_s&&(nt.getTransfer(H)===gt?(re!==ci||te!==Gn)&&Ie("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Xe("WebGLTextures: Unsupported texture color space:",H)),y}function Ze(A){return typeof HTMLImageElement!="undefined"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame!="undefined"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=Fe,this.resetTextureUnits=ee,this.getTextureUnits=se,this.setTextureUnits=be,this.setTexture2D=he,this.setTexture2DArray=Se,this.setTexture3D=Ue,this.setTextureCube=xe,this.rebindTextures=ni,this.setupRenderTarget=ii,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=Lt,this.setupDepthRenderbuffer=ti,this.setupFrameBufferTexture=Ft,this.useMultisampledRTT=_e,this.dispose=$}function zS(n,e){function t(i,s=_s){let r,a=nt.getTransfer(s);if(i===Gn)return n.UNSIGNED_BYTE;if(i===Pc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Ic)return n.UNSIGNED_SHORT_5_5_5_1;if(i===lf)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===cf)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===af)return n.BYTE;if(i===of)return n.SHORT;if(i===Pa)return n.UNSIGNED_SHORT;if(i===Cc)return n.INT;if(i===Mi)return n.UNSIGNED_INT;if(i===Kn)return n.FLOAT;if(i===bi)return n.HALF_FLOAT;if(i===hf)return n.ALPHA;if(i===uf)return n.RGB;if(i===ci)return n.RGBA;if(i===as)return n.DEPTH_COMPONENT;if(i===gs)return n.DEPTH_STENCIL;if(i===Lc)return n.RED;if(i===Nc)return n.RED_INTEGER;if(i===Hs)return n.RG;if(i===Dc)return n.RG_INTEGER;if(i===Uc)return n.RGBA_INTEGER;if(i===Ho||i===Go||i===Vo||i===Wo)if(a===gt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Ho)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Vo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Wo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Ho)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Go)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Vo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Wo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Fc||i===Oc||i===Bc||i===kc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Fc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Oc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Bc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===kc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===zc||i===Hc||i===Gc||i===Vc||i===Wc||i===Xo||i===Xc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===zc||i===Hc)return a===gt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Gc)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Vc)return r.COMPRESSED_R11_EAC;if(i===Wc)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Xo)return r.COMPRESSED_RG11_EAC;if(i===Xc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===$c||i===qc||i===Yc||i===Zc||i===Kc||i===Jc||i===jc||i===Qc||i===eh||i===th||i===nh||i===ih||i===sh||i===rh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===$c)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===qc)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Yc)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Zc)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Kc)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Jc)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===jc)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Qc)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===eh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===th)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===nh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===ih)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===sh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===rh)return a===gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===ah||i===oh||i===lh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===ah)return a===gt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===oh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===lh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===ch||i===hh||i===$o||i===uh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===ch)return r.COMPRESSED_RED_RGTC1_EXT;if(i===hh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===$o)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===uh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Tr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var HS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,GS=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,zf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Ao(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Oi({vertexShader:HS,fragmentShader:GS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new rt(new Fi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Hf=class extends vi{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,g=null,v=typeof XRWebGLBinding!="undefined",_=new zf,m={},w=t.getContextAttributes(),E=null,T=null,R=[],S=[],x=new Ve,b=null,N=null,P=new nn;P.viewport=new Mt;let D=new nn;D.viewport=new Mt;let k=[P,D],W=new Mc,L=null,$=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let he=R[K];return he===void 0&&(he=new ma,R[K]=he),he.getTargetRaySpace()},this.getControllerGrip=function(K){let he=R[K];return he===void 0&&(he=new ma,R[K]=he),he.getGripSpace()},this.getHand=function(K){let he=R[K];return he===void 0&&(he=new ma,R[K]=he),he.getHandSpace()};function Y(K){let he=S.indexOf(K.inputSource);if(he===-1)return;let Se=R[he];Se!==void 0&&(Se.update(K.inputSource,K.frame,c||a),Se.dispatchEvent({type:K.type,data:K.inputSource}))}function V(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",ie);for(let K=0;K<R.length;K++){let he=S[K];he!==null&&(S[K]=null,R[K].disconnect(he))}L=null,$=null,_.reset();for(let K in m)delete m[K];if(e.setRenderTarget(E),d=null,f=null,u=null,s=null,T=null,Fe.stop(),i.isPresenting=!1,e.setPixelRatio(b),e.setSize(x.width,x.height,!1),N!==null){let K=N.camera;K.fov=N.fov,K.zoom=N.zoom,K.updateProjectionMatrix(),N=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&Ie("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&Ie("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(E=e.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",V),s.addEventListener("inputsourceschange",ie),w.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Se=null,Ue=null,xe=null;w.depth&&(xe=w.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Se=w.stencil?gs:as,Ue=w.stencil?Tr:Mi);let qe={colorFormat:t.RGBA8,depthFormat:xe,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(qe),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),T=new Yn(f.textureWidth,f.textureHeight,{format:ci,type:Gn,depthTexture:new cs(f.textureWidth,f.textureHeight,Ue,void 0,void 0,void 0,void 0,void 0,void 0,Se),stencilBuffer:w.stencil,colorSpace:e.outputColorSpace,samples:w.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let Se={antialias:w.antialias,alpha:!0,depth:w.depth,stencil:w.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,Se),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),T=new Yn(d.framebufferWidth,d.framebufferHeight,{format:ci,type:Gn,colorSpace:e.outputColorSpace,stencilBuffer:w.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Fe.setContext(s),Fe.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function ie(K){for(let he=0;he<K.removed.length;he++){let Se=K.removed[he],Ue=S.indexOf(Se);Ue>=0&&(S[Ue]=null,R[Ue].disconnect(Se))}for(let he=0;he<K.added.length;he++){let Se=K.added[he],Ue=S.indexOf(Se);if(Ue===-1){for(let qe=0;qe<R.length;qe++)if(qe>=S.length){S.push(Se),Ue=qe;break}else if(S[qe]===null){S[qe]=Se,Ue=qe;break}if(Ue===-1)break}let xe=R[Ue];xe&&xe.connect(Se)}}function X(K,he){he===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(he.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let he=K.near,Se=K.far;_.texture!==null&&(_.depthNear>0&&(he=_.depthNear),_.depthFar>0&&(Se=_.depthFar)),W.near=D.near=P.near=he,W.far=D.far=P.far=Se,(L!==W.near||$!==W.far)&&(s.updateRenderState({depthNear:W.near,depthFar:W.far}),L=W.near,$=W.far),W.layers.mask=K.layers.mask|6,P.layers.mask=W.layers.mask&-5,D.layers.mask=W.layers.mask&-3;let Ue=K.parent,xe=W.cameras;X(W,Ue);for(let qe=0;qe<xe.length;qe++)X(xe[qe],Ue);W.projectionMatrix.copy(P.projectionMatrix),W.projectionMatrixInverse.copy(P.projectionMatrixInverse),N===null&&K.isPerspectiveCamera&&(N={camera:K,fov:K.fov,zoom:K.zoom}),ee(K,W,Ue)};function ee(K,he,Se){Se===null?K.matrix.copy(he.matrixWorld):(K.matrix.copy(Se.matrixWorld),K.matrix.invert(),K.matrix.multiply(he.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(he.projectionMatrix),K.projectionMatrixInverse.copy(he.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=fr*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return W},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(K){l=K,f!==null&&(f.fixedFoveation=K),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=K)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(W)},this.getCameraTexture=function(K){return m[K]};let se=null;function be(K,he){if(h=he.getViewerPose(c||a),g=he,h!==null){let Se=h.views;d!==null&&(e.setRenderTargetFramebuffer(T,d.framebuffer),e.setRenderTarget(T));let Ue=!1;Se.length!==W.cameras.length&&(W.cameras.length=0,Ue=!0);for(let ze=0;ze<Se.length;ze++){let ft=Se[ze],mt=null;if(d!==null)mt=d.getViewport(ft);else{let _n=u.getViewSubImage(f,ft);mt=_n.viewport,ze===0&&(e.setRenderTargetTextures(T,_n.colorTexture,_n.depthStencilTexture),e.setRenderTarget(T))}let at=k[ze];at===void 0&&(at=new nn,at.layers.enable(ze),at.viewport=new Mt,k[ze]=at),at.matrix.fromArray(ft.transform.matrix),at.matrix.decompose(at.position,at.quaternion,at.scale),at.projectionMatrix.fromArray(ft.projectionMatrix),at.projectionMatrixInverse.copy(at.projectionMatrix).invert(),at.viewport.set(mt.x,mt.y,mt.width,mt.height),ze===0&&(W.matrix.copy(at.matrix),W.matrix.decompose(W.position,W.quaternion,W.scale)),Ue===!0&&W.cameras.push(at)}let xe=s.enabledFeatures;if(xe&&xe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){u=i.getBinding();let ze=u.getDepthInformation(Se[0]);ze&&ze.isValid&&ze.texture&&_.init(ze,s.renderState)}if(xe&&xe.includes("camera-access")&&v){e.state.unbindTexture(),u=i.getBinding();for(let ze=0;ze<Se.length;ze++){let ft=Se[ze].camera;if(ft){let mt=m[ft];mt||(mt=new Ao,m[ft]=mt);let at=u.getCameraImage(ft);mt.sourceTexture=at}}}}for(let Se=0;Se<R.length;Se++){let Ue=S[Se],xe=R[Se];Ue!==null&&xe!==void 0&&xe.update(Ue,he,c||a)}se&&se(K,he),he.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:he}),g=null}let Fe=new rg;Fe.setAnimationLoop(be),this.setAnimationLoop=function(K){se=K},this.dispose=function(){}}},VS=new Be,mg=new Ye;mg.set(-1,0,0,0,1,0,0,0,1);function WS(n,e){function t(_,m){_.matrixAutoUpdate===!0&&_.updateMatrix(),m.value.copy(_.matrix)}function i(_,m){m.color.getRGB(_.fogColor.value,Sf(n)),m.isFog?(_.fogNear.value=m.near,_.fogFar.value=m.far):m.isFogExp2&&(_.fogDensity.value=m.density)}function s(_,m,w,E,T){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(_,m):m.isMeshLambertMaterial?(r(_,m),m.envMap&&(_.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(_,m),u(_,m)):m.isMeshPhongMaterial?(r(_,m),h(_,m),m.envMap&&(_.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(_,m),f(_,m),m.isMeshPhysicalMaterial&&d(_,m,T)):m.isMeshMatcapMaterial?(r(_,m),g(_,m)):m.isMeshDepthMaterial?r(_,m):m.isMeshDistanceMaterial?(r(_,m),v(_,m)):m.isMeshNormalMaterial?r(_,m):m.isLineBasicMaterial?(a(_,m),m.isLineDashedMaterial&&o(_,m)):m.isPointsMaterial?l(_,m,w,E):m.isSpriteMaterial?c(_,m):m.isShadowMaterial?(_.color.value.copy(m.color),_.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(_,m){_.opacity.value=m.opacity,m.color&&_.diffuse.value.copy(m.color),m.emissive&&_.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(_.map.value=m.map,t(m.map,_.mapTransform)),m.alphaMap&&(_.alphaMap.value=m.alphaMap,t(m.alphaMap,_.alphaMapTransform)),m.bumpMap&&(_.bumpMap.value=m.bumpMap,t(m.bumpMap,_.bumpMapTransform),_.bumpScale.value=m.bumpScale,m.side===Un&&(_.bumpScale.value*=-1)),m.normalMap&&(_.normalMap.value=m.normalMap,t(m.normalMap,_.normalMapTransform),_.normalScale.value.copy(m.normalScale),m.side===Un&&_.normalScale.value.negate()),m.displacementMap&&(_.displacementMap.value=m.displacementMap,t(m.displacementMap,_.displacementMapTransform),_.displacementScale.value=m.displacementScale,_.displacementBias.value=m.displacementBias),m.emissiveMap&&(_.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,_.emissiveMapTransform)),m.specularMap&&(_.specularMap.value=m.specularMap,t(m.specularMap,_.specularMapTransform)),m.alphaTest>0&&(_.alphaTest.value=m.alphaTest);let w=e.get(m),E=w.envMap,T=w.envMapRotation;E&&(_.envMap.value=E,_.envMapRotation.value.setFromMatrix4(VS.makeRotationFromEuler(T)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&_.envMapRotation.value.premultiply(mg),_.reflectivity.value=m.reflectivity,_.ior.value=m.ior,_.refractionRatio.value=m.refractionRatio),m.lightMap&&(_.lightMap.value=m.lightMap,_.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,_.lightMapTransform)),m.aoMap&&(_.aoMap.value=m.aoMap,_.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,_.aoMapTransform))}function a(_,m){_.diffuse.value.copy(m.color),_.opacity.value=m.opacity,m.map&&(_.map.value=m.map,t(m.map,_.mapTransform))}function o(_,m){_.dashSize.value=m.dashSize,_.totalSize.value=m.dashSize+m.gapSize,_.scale.value=m.scale}function l(_,m,w,E){_.diffuse.value.copy(m.color),_.opacity.value=m.opacity,_.size.value=m.size*w,_.scale.value=E*.5,m.map&&(_.map.value=m.map,t(m.map,_.uvTransform)),m.alphaMap&&(_.alphaMap.value=m.alphaMap,t(m.alphaMap,_.alphaMapTransform)),m.alphaTest>0&&(_.alphaTest.value=m.alphaTest)}function c(_,m){_.diffuse.value.copy(m.color),_.opacity.value=m.opacity,_.rotation.value=m.rotation,m.map&&(_.map.value=m.map,t(m.map,_.mapTransform)),m.alphaMap&&(_.alphaMap.value=m.alphaMap,t(m.alphaMap,_.alphaMapTransform)),m.alphaTest>0&&(_.alphaTest.value=m.alphaTest)}function h(_,m){_.specular.value.copy(m.specular),_.shininess.value=Math.max(m.shininess,1e-4)}function u(_,m){m.gradientMap&&(_.gradientMap.value=m.gradientMap)}function f(_,m){_.metalness.value=m.metalness,m.metalnessMap&&(_.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,_.metalnessMapTransform)),_.roughness.value=m.roughness,m.roughnessMap&&(_.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,_.roughnessMapTransform)),m.envMap&&(_.envMapIntensity.value=m.envMapIntensity)}function d(_,m,w){_.ior.value=m.ior,m.diffuseRoughness>0&&(_.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(_.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,_.diffuseRoughnessMapTransform))),m.sheen>0&&(_.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),_.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(_.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,_.sheenColorMapTransform)),m.sheenRoughnessMap&&(_.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,_.sheenRoughnessMapTransform))),m.clearcoat>0&&(_.clearcoat.value=m.clearcoat,_.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(_.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,_.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(_.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,_.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(_.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,_.clearcoatNormalMapTransform),_.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Un&&_.clearcoatNormalScale.value.negate())),m.dispersion>0&&(_.dispersion.value=m.dispersion),m.retroreflectivity>0&&(_.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(_.iridescence.value=m.iridescence,_.iridescenceIOR.value=m.iridescenceIOR,_.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,_.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(_.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,_.iridescenceMapTransform)),m.iridescenceThicknessMap&&(_.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,_.iridescenceThicknessMapTransform))),m.transmission>0&&(_.transmission.value=m.transmission,_.transmissionSamplerMap.value=w.texture,_.transmissionSamplerSize.value.set(w.width,w.height),m.transmissionMap&&(_.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,_.transmissionMapTransform)),_.thickness.value=m.thickness,m.thicknessMap&&(_.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,_.thicknessMapTransform)),_.attenuationDistance.value=m.attenuationDistance,_.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(_.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(_.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,_.anisotropyMapTransform))),_.specularIntensity.value=m.specularIntensity,_.specularColor.value.copy(m.specularColor),m.specularColorMap&&(_.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,_.specularColorMapTransform)),m.specularIntensityMap&&(_.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,_.specularIntensityMapTransform))}function g(_,m){m.matcap&&(_.matcap.value=m.matcap)}function v(_,m){let w=e.get(m).light;_.referencePosition.value.setFromMatrixPosition(w.matrixWorld),_.nearDistance.value=w.shadow.camera.near,_.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function XS(n,e,t,i){let s={},r={};function a(w,E){let T=E.program;i.uniformBlockBinding(w,T,s[w.id])}function o(w,E){let T=s[w.id];T===void 0&&(g(w),T=l(w),s[w.id]=T,w.addEventListener("dispose",_));let R=E.program;i.updateUBOMapping(w,R);let S=e.render.frame;r[w.id]!==S&&(c(w),r[w.id]=S)}function l(w){let E=n.createBuffer(),T=w.__size,R=w.usage;return n.bindBuffer(n.UNIFORM_BUFFER,E),n.bufferData(n.UNIFORM_BUFFER,T,R),n.bindBuffer(n.UNIFORM_BUFFER,null),E}function c(w){let E=s[w.id],T=w.uniforms,R=w.__cache;n.bindBuffer(n.UNIFORM_BUFFER,E);for(let S=0,x=T.length;S<x;S++){let b=T[S];if(Array.isArray(b))for(let N=0,P=b.length;N<P;N++)h(b[N],S,N,R);else h(b,S,0,R)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(w,E,T,R){if(f(w,E,T,R)===!0){let S=w.__offset,x=w.value;if(Array.isArray(x)){let b=0;for(let N=0;N<x.length;N++){let P=x[N],D=v(P,!0);u(P,w.__data,b),b+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else u(x,w.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,S,w.__data)}}function u(w,E,T){typeof w=="number"||typeof w=="boolean"?E[T]=w:w.isMatrix3?(E[T]=w.elements[0],E[T+1]=w.elements[1],E[T+2]=w.elements[2],E[T+3]=0,E[T+4]=w.elements[3],E[T+5]=w.elements[4],E[T+6]=w.elements[5],E[T+7]=0,E[T+8]=w.elements[6],E[T+9]=w.elements[7],E[T+10]=w.elements[8],E[T+11]=0):ArrayBuffer.isView(w)?E.set(w.subarray(0,E.length-T),T):w.toArray(E,T)}function f(w,E,T,R){let S=w.value,x=E+"_"+T;if(Array.isArray(S)){R[x]===void 0&&(R[x]=[]);let b=R[x],N=!1;for(let P=0;P<S.length;P++)d(S[P],b,P)===!0&&(N=!0);return N}return d(S,R,x)}function d(w,E,T){if(E[T]===void 0)return typeof w=="number"||typeof w=="boolean"?E[T]=w:ArrayBuffer.isView(w)?E[T]=w.slice():E[T]=w.clone(),!0;{let R=E[T];if(typeof w=="number"||typeof w=="boolean"){if(R!==w)return E[T]=w,!0}else{if(ArrayBuffer.isView(w))return!0;if(R.equals(w)===!1)return R.copy(w),!0}}return!1}function g(w){let E=w.uniforms,T=0,R=16;for(let x=0,b=E.length;x<b;x++){let N=Array.isArray(E[x])?E[x]:[E[x]];for(let P=0,D=N.length;P<D;P++){let k=N[P],W=Array.isArray(k.value)?k.value:[k.value],L=Array.isArray(E[x])||Array.isArray(k.value),$=T;for(let V=0,ie=W.length;V<ie;V++){let X=W[V],ee=v(X,L),se=T%R,be=se%ee.boundary,Fe=se+be;T+=be,Fe!==0&&R-Fe<ee.storage&&(T+=R-Fe),V===0&&($=T),T+=ee.storage}let Y=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new Y((T-$)/Float32Array.BYTES_PER_ELEMENT),k.__offset=$}}let S=T%R;return S>0&&(T+=R-S),w.__size=T,w.__cache={},this}function v(w,E){let T={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(T.boundary=4,T.storage=4):w.isVector2?(T.boundary=8,T.storage=8):w.isVector3||w.isColor?(T.boundary=16,T.storage=12):w.isVector4?(T.boundary=16,T.storage=16):w.isMatrix3?(T.boundary=16,T.storage=48):w.isMatrix4?(T.boundary=16,T.storage=64):w.isTexture?Ie("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(w)?(T.boundary=16,T.storage=w.byteLength):Ie("WebGLRenderer: Unsupported uniform value type.",w),E===!0&&(T.boundary=16,T.storage=Math.ceil(T.storage/16)*16),T}function _(w){let E=w.target;E.removeEventListener("dispose",_),n.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function m(){for(let w in s)n.deleteBuffer(s[w]);s={},r={}}return{bind:a,update:o,dispose:m}}var $S=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Vi=null;function qS(){return Vi===null&&(Vi=new xa($S,16,16,Hs,bi),Vi.name="DFG_LUT",Vi.minFilter=sn,Vi.magFilter=sn,Vi.wrapS=ai,Vi.wrapT=ai,Vi.generateMipmaps=!1,Vi.needsUpdate=!0),Vi}var vh=class{constructor(e={}){let{canvas:t=C0(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=Gn}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext!="undefined"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;let v=d,_=new Set([Uc,Dc,Nc]),m=new Set([Gn,Mi,Pa,Tr,Pc,Ic]),w=new Uint32Array(4),E=new Int32Array(4),T={textures:[],min:[],max:[],resolution:[]},R=null,S=null,x=[],b=[],N=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Hi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,D=!1,k=null,W=null,L=null,$=null;this._outputColorSpace=Dt;let Y=0,V=0,ie=null,X=-1,ee=null,se=new Mt,be=new Mt,Fe=null,K=new we(0),he=0,Se=t.width,Ue=t.height,xe=1,qe=null,zt=null,ze=new Mt(0,0,Se,Ue),ft=new Mt(0,0,Se,Ue),mt=!1,at=new Bs,_n=new cc,en=!1,Bn=!1,Ft=new Be,Li=new F,cn=new Mt,ti={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ni=!1;function ii(){return ie===null?xe:1}let O=i;function si(M,U){return t.getContext(M,U)}let Lt,Nt,_e,tn,Ge,Ze,A,y,H,re,te,le,pe,J,j,ue,I,Q,Z,fe,oe,ce,Ne;try{let M={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Oe,!1),t.addEventListener("webglcontextrestored",je,!1),t.addEventListener("webglcontextcreationerror",ve,!1),O===null){let U="webgl2";if(O=si(U,M),O===null)throw si(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Qe()}catch(M){throw t.removeEventListener("webglcontextlost",Oe,!1),t.removeEventListener("webglcontextrestored",je,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),Xe("WebGLRenderer: "+M.message),M}function Qe(){Lt=new sb(O),Lt.init(),oe=new zS(O,Lt),Nt=new qM(O,Lt,e,oe),_e=new BS(O,Lt),Nt.reversedDepthBuffer&&f&&_e.buffers.depth.setReversed(!0),W=O.createFramebuffer(),L=O.createFramebuffer(),$=O.createFramebuffer(),tn=new ob(O),Ge=new wS,Ze=new kS(O,Lt,_e,Ge,Nt,oe,tn),A=new ib(P),y=new cv(O),ce=new XM(O,y),H=new rb(O,y,tn,ce),re=new cb(O,H,y,ce,tn),Q=new lb(O,Nt,Ze),j=new YM(Ge),te=new SS(P,A,Lt,Nt,ce,j),le=new WS(P,Ge),pe=new ES,J=new LS(Lt),I=new WM(P,A,_e,re,g,l),ue=new OS(P,re,Nt),Ne=new XS(O,tn,Nt,_e),Z=new $M(O,Lt,tn),fe=new ab(O,Lt,tn),tn.programs=te.programs,P.capabilities=Nt,P.extensions=Lt,P.properties=Ge,P.renderLists=pe,P.shadowMap=ue,P.state=_e,P.info=tn}v!==Gn&&(N=new ub(v,t.width,t.height,o,s,r));let ae=new Hf(P,O);this.xr=ae,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let M=Lt.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=Lt.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return xe},this.setPixelRatio=function(M){M!==void 0&&(xe=M,this.setSize(Se,Ue,!1))},this.getSize=function(M){return M.set(Se,Ue)},this.setSize=function(M,U,q=!0){if(ae.isPresenting){Ie("WebGLRenderer: Can't change size while VR device is presenting.");return}Se=M,Ue=U,t.width=Math.floor(M*xe),t.height=Math.floor(U*xe),q===!0&&(t.style.width=M+"px",t.style.height=U+"px"),N!==null&&N.setSize(t.width,t.height),this.setViewport(0,0,M,U)},this.getDrawingBufferSize=function(M){return M.set(Se*xe,Ue*xe).floor()},this.setDrawingBufferSize=function(M,U,q){Se=M,Ue=U,xe=q,t.width=Math.floor(M*q),t.height=Math.floor(U*q),this.setViewport(0,0,M,U)},this.setEffects=function(M){if(v===Gn){Xe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let U=0;U<M.length;U++)if(M[U].isOutputPass===!0){Ie("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}N.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(se)},this.getViewport=function(M){return M.copy(ze)},this.setViewport=function(M,U,q,z){M.isVector4?ze.set(M.x,M.y,M.z,M.w):ze.set(M,U,q,z),_e.viewport(se.copy(ze).multiplyScalar(ii()).round())},this.getScissor=function(M){return M.copy(ft)},this.setScissor=function(M,U,q,z){M.isVector4?ft.set(M.x,M.y,M.z,M.w):ft.set(M,U,q,z),_e.scissor(be.copy(ft).multiplyScalar(ii()).round())},this.getScissorTest=function(){return mt},this.setScissorTest=function(M){_e.setScissorTest(mt=M)},this.setOpaqueSort=function(M){qe=M},this.setTransparentSort=function(M){zt=M},this.getClearColor=function(M){return M.copy(I.getClearColor())},this.setClearColor=function(){I.setClearColor(...arguments)},this.getClearAlpha=function(){return I.getClearAlpha()},this.setClearAlpha=function(){I.setClearAlpha(...arguments)},this.clear=function(M=!0,U=!0,q=!0){let z=0;if(M){let G=!1;if(ie!==null){let me=ie.texture.format;G=_.has(me)}if(G){let me=ie.texture.type,Ee=m.has(me),de=I.getClearColor(),Me=I.getClearAlpha(),Pe=de.r,Je=de.g,ot=de.b;Ee?(w[0]=Pe,w[1]=Je,w[2]=ot,w[3]=Me,O.clearBufferuiv(O.COLOR,0,w)):(E[0]=Pe,E[1]=Je,E[2]=ot,E[3]=Me,O.clearBufferiv(O.COLOR,0,E))}else z|=O.COLOR_BUFFER_BIT}U&&(z|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),q&&(z|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z!==0&&O.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),k=M},this.dispose=function(){t.removeEventListener("webglcontextlost",Oe,!1),t.removeEventListener("webglcontextrestored",je,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),I.dispose(),pe.dispose(),J.dispose(),Ze.dispose(),Ge.dispose(),A.dispose(),re.dispose(),H.dispose(),ce.dispose(),Ne.dispose(),te.dispose(),ae.dispose(),ae.removeEventListener("sessionstart",Kp),ae.removeEventListener("sessionend",Jp),er.stop()};function Oe(M){M.preventDefault(),po("WebGLRenderer: Context Lost."),D=!0}function je(){po("WebGLRenderer: Context Restored."),D=!1;let M=tn.autoReset,U=ue.enabled,q=ue.autoUpdate,z=ue.needsUpdate,G=ue.type;Qe(),tn.autoReset=M,ue.enabled=U,ue.autoUpdate=q,ue.needsUpdate=z,ue.type=G}function ve(M){Xe("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function vt(M){let U=M.target;U.removeEventListener("dispose",vt),hn(U)}function hn(M){Rs(M),Ge.remove(M)}function Rs(M){let U=Ge.get(M).programs;U!==void 0&&(U.forEach(function(q){te.releaseProgram(q)}),M.isShaderMaterial&&te.releaseShaderCache(M))}this.renderBufferDirect=function(M,U,q,z,G,me){U===null&&(U=ti);let Ee=G.isMesh&&G.matrixWorld.determinantAffine()<0,de=nx(M,U,q,z,G);_e.setMaterial(z,Ee);let Me=q.index,Pe=1;if(z.wireframe===!0){if(Me=H.getWireframeAttribute(q),Me===void 0)return;Pe=2}let Je=q.drawRange,ot=q.attributes.position,Ae=Je.start*Pe,lt=(Je.start+Je.count)*Pe;me!==null&&(Ae=Math.max(Ae,me.start*Pe),lt=Math.min(lt,(me.start+me.count)*Pe)),Me!==null?(Ae=Math.max(Ae,0),lt=Math.min(lt,Me.count)):ot!=null&&(Ae=Math.max(Ae,0),lt=Math.min(lt,ot.count));let Kt=lt-Ae;if(Kt<0||Kt===1/0)return;ce.setup(G,z,de,q,Me);let Et,wt=Z;if(Me!==null&&(Et=y.get(Me),wt=fe,wt.setIndex(Et)),G.isMesh)z.wireframe===!0?(_e.setLineWidth(z.wireframeLinewidth*ii()),wt.setMode(O.LINES)):wt.setMode(O.TRIANGLES);else if(G.isLine){let yn=z.linewidth;yn===void 0&&(yn=1),_e.setLineWidth(yn*ii()),G.isLineSegments?wt.setMode(O.LINES):G.isLineLoop?wt.setMode(O.LINE_LOOP):wt.setMode(O.LINE_STRIP)}else G.isPoints?wt.setMode(O.POINTS):G.isSprite&&wt.setMode(O.TRIANGLES);if(G.isBatchedMesh)if(Lt.get("WEBGL_multi_draw"))wt.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let yn=G._multiDrawStarts,Re=G._multiDrawCounts,Cn=G._multiDrawCount,dt=Me?y.get(Me).bytesPerElement:1,tr=Ge.get(z).currentProgram.getUniforms();for(let Mn=0;Mn<Cn;Mn++)tr.setValue(O,"_gl_DrawID",Mn),wt.render(yn[Mn]/dt,Re[Mn])}else if(G.isInstancedMesh)wt.renderInstances(Ae,Kt,G.count);else if(q.isInstancedBufferGeometry){let yn=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,Re=Math.min(q.instanceCount,yn);wt.renderInstances(Ae,Kt,Re)}else wt.render(Ae,Kt)};function Zp(M,U,q,z){k!==null&&M.isNodeMaterial&&k.setObject(z,M),en===!0&&j.setState(M,q,!1),M.transparent===!0&&M.side===Hn&&M.forceSinglePass===!1?(M.side=Un,M.needsUpdate=!0,Ka(M,U,z),M.side=zi,M.needsUpdate=!0,Ka(M,U,z),M.side=Hn):Ka(M,U,z)}this.compile=function(M,U,q=null){q===null&&(q=M),k!==null&&k.renderStart(M,U,q),S=J.get(q),S.init(U),b.push(S),q.traverseVisible(function(G){G.isLight&&G.layers.test(U.layers)&&(S.pushLight(G),G.castShadow&&S.pushShadow(G))}),M!==q&&M.traverseVisible(function(G){G.isLight&&G.layers.test(U.layers)&&(S.pushLight(G),G.castShadow&&S.pushShadow(G))}),S.setupLights(),k!==null&&k.updateLights(S.state.lightsArray),Bn=this.localClippingEnabled,en=j.init(this.clippingPlanes,Bn),en===!0&&j.setGlobalState(this.clippingPlanes,U),k!==null&&ue.render(S.state.shadowsArray,q,U);let z=new Set;return M.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let me=G.material;if(me)if(Array.isArray(me))for(let Ee=0;Ee<me.length;Ee++){let de=me[Ee];Zp(de,q,U,G),z.add(de)}else Zp(me,q,U,G),z.add(me)}),S=b.pop(),k!==null&&k.renderEnd(),z},this.compileAsync=function(M,U,q=null){let z=this.compile(M,U,q);return new Promise(G=>{function me(){if(z.forEach(function(Ee){let Me=Ge.get(Ee).currentProgram;(Me===void 0||Me.isReady())&&z.delete(Ee)}),z.size===0){G(M);return}setTimeout(me,10)}Lt.get("KHR_parallel_shader_compile")!==null?me():setTimeout(me,10)})};let lu=null;function ex(M){lu&&lu(M)}function Kp(){er.stop()}function Jp(){er.start()}let er=new rg;er.setAnimationLoop(ex),typeof self!="undefined"&&er.setContext(self),this.setAnimationLoop=function(M){lu=M,ae.setAnimationLoop(M),M===null?er.stop():er.start()},ae.addEventListener("sessionstart",Kp),ae.addEventListener("sessionend",Jp),this.render=function(M,U){if(U!==void 0&&U.isCamera!==!0){Xe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;k!==null&&k.renderStart(M,U);let q=ae.enabled===!0&&ae.isPresenting===!0,z=N!==null&&(ie===null||q)&&N.begin(P,ie);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ae.enabled===!0&&ae.isPresenting===!0&&(N===null||N.isCompositing()===!1)&&(ae.cameraAutoUpdate===!0&&ae.updateCamera(U),U=ae.getCamera()),M.isScene===!0&&M.onBeforeRender(P,M,U,ie),S=J.get(M,b.length),S.init(U),S.state.textureUnits=Ze.getTextureUnits(),b.push(S),Ft.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?_n.setFromArrayCamera(U):at.setFromProjectionMatrix(Ft,oi,U.reversedDepth),Bn=this.localClippingEnabled,en=j.init(this.clippingPlanes,Bn),R=pe.get(M,x.length),R.init(),x.push(R),this.info.render.frame++,ae.enabled===!0&&ae.isPresenting===!0){let Ee=P.xr.getDepthSensingMesh();Ee!==null&&cu(Ee,U,-1/0,P.sortObjects)}cu(M,U,0,P.sortObjects),R.finish(),k!==null&&k.updateLights(S.state.lightsArray),P.sortObjects===!0&&R.sort(qe,zt),ni=ae.enabled===!1||ae.isPresenting===!1||ae.hasDepthSensing()===!1,ni&&I.addToRenderList(R,M),this.info.autoReset===!0&&this.info.reset(),en===!0&&j.beginShadows();let G=S.state.shadowsArray;if(ue.render(G,M,U),en===!0&&j.endShadows(),(z&&N.hasRenderPass())===!1){let Ee=R.opaque,de=R.transmissive;if(S.setupLights(),U.isArrayCamera){let Me=U.cameras;if(de.length>0)for(let Pe=0,Je=Me.length;Pe<Je;Pe++){let ot=Me[Pe];Qp(Ee,de,M,ot)}ni&&I.render(M);for(let Pe=0,Je=Me.length;Pe<Je;Pe++){let ot=Me[Pe];jp(R,M,ot,ot.viewport)}}else de.length>0&&Qp(Ee,de,M,U),ni&&I.render(M),jp(R,M,U)}ie!==null&&V===0&&(Ze.updateMultisampleRenderTarget(ie),Ze.updateRenderTargetMipmap(ie)),z&&N.end(P),M.isScene===!0&&M.onAfterRender(P,M,U),ce.resetDefaultState(),X=-1,ee=null,b.pop(),b.length>0?(S=b[b.length-1],Ze.setTextureUnits(S.state.textureUnits),en===!0&&j.setGlobalState(P.clippingPlanes,S.state.camera)):S=null,x.pop(),x.length>0?R=x[x.length-1]:R=null,k!==null&&k.renderEnd()};function cu(M,U,q,z){if(M.visible===!1)return;if(M.layers.test(U.layers)){if(M.isGroup)q=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(U);else if(M.isLight)S.pushLight(M),M.castShadow&&S.pushShadow(M);else if(M.isSprite){let Ee=U.isArrayCamera?_n:at;if(!M.frustumCulled||M.intersectsFrustum(Ee)){z&&cn.setFromMatrixPosition(M.matrixWorld).applyMatrix4(Ft);let de=re.update(M),Me=M.material;Me.visible&&R.push(M,de,Me,q,cn.z,null,U)}}else if(M.isMesh||M.isLine||M.isPoints){let Ee=U.isArrayCamera?_n:at;if(!M.frustumCulled||M.intersectsFrustum(Ee)){let de=re.update(M),Me=M.material;if(z&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),cn.copy(M.boundingSphere.center)):(de.boundingSphere===null&&de.computeBoundingSphere(),cn.copy(de.boundingSphere.center)),cn.applyMatrix4(M.matrixWorld).applyMatrix4(Ft)),Array.isArray(Me)){let Pe=de.groups;for(let Je=0,ot=Pe.length;Je<ot;Je++){let Ae=Pe[Je],lt=Me[Ae.materialIndex];lt&&lt.visible&&R.push(M,de,lt,q,cn.z,Ae,U)}}else Me.visible&&R.push(M,de,Me,q,cn.z,null,U)}}}let me=M.children;for(let Ee=0,de=me.length;Ee<de;Ee++)cu(me[Ee],U,q,z)}function jp(M,U,q,z){let{opaque:G,transmissive:me,transparent:Ee}=M;S.setupLightsView(q),en===!0&&j.setGlobalState(P.clippingPlanes,q),z&&_e.viewport(se.copy(z)),G.length>0&&Ml(G,U,q),me.length>0&&Ml(me,U,q),Ee.length>0&&Ml(Ee,U,q),_e.buffers.depth.setTest(!0),_e.buffers.depth.setMask(!0),_e.buffers.color.setMask(!0),_e.setPolygonOffset(!1)}function Qp(M,U,q,z){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[z.id]===void 0){let Ae=Lt.has("EXT_color_buffer_half_float")||Lt.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[z.id]=new Yn(1,1,{generateMipmaps:!0,type:Ae?bi:Gn,minFilter:li,samples:Math.max(4,Nt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:nt.workingColorSpace})}let me=S.state.transmissionRenderTarget[z.id],Ee=z.viewport||se;me.setSize(Ee.z*P.transmissionResolutionScale,Ee.w*P.transmissionResolutionScale);let de=P.getRenderTarget(),Me=P.getActiveCubeFace(),Pe=P.getActiveMipmapLevel();P.setRenderTarget(me),P.getClearColor(K),he=P.getClearAlpha(),he<1&&P.setClearColor(16777215,.5),P.clear(),ni&&I.render(q);let Je=P.toneMapping;P.toneMapping=Hi;let ot=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),S.setupLightsView(z),en===!0&&j.setGlobalState(P.clippingPlanes,z),Ml(M,q,z),Ze.updateMultisampleRenderTarget(me),Ze.updateRenderTargetMipmap(me),Lt.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let lt=0,Kt=U.length;lt<Kt;lt++){let Et=U[lt],{object:wt,geometry:yn,material:Re,group:Cn}=Et;if(Re.side===Hn&&wt.layers.test(z.layers)){let dt=Re.side;Re.side=Un,Re.needsUpdate=!0,em(wt,q,z,yn,Re,Cn),Re.side=dt,Re.needsUpdate=!0,Ae=!0}}Ae===!0&&(Ze.updateMultisampleRenderTarget(me),Ze.updateRenderTargetMipmap(me))}P.setRenderTarget(de,Me,Pe),P.setClearColor(K,he),ot!==void 0&&(z.viewport=ot),P.toneMapping=Je}function Ml(M,U,q){let z=U.isScene===!0?U.overrideMaterial:null;for(let G=0,me=M.length;G<me;G++){let Ee=M[G],{object:de,geometry:Me,group:Pe}=Ee,Je=Ee.material;Je.allowOverride===!0&&z!==null&&(Je=z),de.layers.test(q.layers)&&em(de,U,q,Me,Je,Pe)}}function em(M,U,q,z,G,me){k!==null&&G.isNodeMaterial&&k.setObject(M,G),M.onBeforeRender(P,U,q,z,G,me),M.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),G.onBeforeRender(P,U,q,z,M,me),G.transparent===!0&&G.side===Hn&&G.forceSinglePass===!1?(G.side=Un,G.needsUpdate=!0,P.renderBufferDirect(q,U,z,G,M,me),G.side=zi,G.needsUpdate=!0,P.renderBufferDirect(q,U,z,G,M,me),G.side=Hn):P.renderBufferDirect(q,U,z,G,M,me),M.onAfterRender(P,U,q,z,G,me)}function tm(M){let U=0;for(let q of M)q.texture!==null&&U++;return U}function Ka(M,U,q){U.isScene!==!0&&(U=ti);let z=Ge.get(M),G=S.state.lights,me=S.state.shadowsArray,Ee=G.state.version,de=te.getParameters(M,G.state,me,U,q,S.state.lightProbeGridArray),Me=te.getProgramCacheKey(de),Pe=z.programs;z.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?U.environment:null,z.fog=U.fog;let Je=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;z.envMap=A.get(M.envMap||z.environment,Je),z.envMapRotation=z.environment!==null&&M.envMap===null?U.environmentRotation:M.envMapRotation,Pe===void 0&&(M.addEventListener("dispose",vt),Pe=new Map,z.programs=Pe,z.programVariants=new Map);let ot=Pe.get(Me);if(ot!==void 0){if(z.currentProgram===ot&&z.lightsStateVersion===Ee)return im(M,de),ot}else de.uniforms=te.getUniforms(M),k!==null&&M.isNodeMaterial&&k.build(M,q,de),M.onBeforeCompile(de,P),ot=te.acquireProgram(de,Me),Pe.set(Me,ot),z.uniforms=de.uniforms;let Ae=z.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(Ae.clippingPlanes=j.uniform),im(M,de),z.needsLights=sx(M),z.lightsStateVersion=Ee,z.needsLights&&(Ae.ambientLightColor.value=G.state.ambient,Ae.lightProbe.value=G.state.probe,Ae.sunLights.value=G.state.sun,Ae.sunLightShadows.value=G.state.sunShadow,Ae.directionalLights.value=G.state.directional,Ae.directionalLightShadows.value=G.state.directionalShadow,Ae.spotLights.value=G.state.spot,Ae.spotLightShadows.value=G.state.spotShadow,Ae.rectAreaLights.value=G.state.rectArea,Ae.ltc_1.value=G.state.rectAreaLTC1,Ae.ltc_2.value=G.state.rectAreaLTC2,Ae.pointLights.value=G.state.point,Ae.pointLightShadows.value=G.state.pointShadow,Ae.hemisphereLights.value=G.state.hemi,Ae.sunShadowMatrix.value=G.state.sunShadowMatrix,Ae.sunShadowCascade.value=G.state.sunShadowCascade,Ae.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Ae.spotLightMatrix.value=G.state.spotLightMatrix,Ae.spotLightMap.value=G.state.spotLightMap,Ae.pointShadowMatrix.value=G.state.pointShadowMatrix),z.numLightProbeGrids=tm(S.state.lightProbeGridArray),z.currentProgram=ot,z.uniformsList=null,ot}function tx(M,U,q,z,G){let me=Ge.get(M),Ee=me.currentProgram.id+","+z+","+G,de=me.programVariants.get(Ee);return de===void 0?(de=Ka(M,U,q),me.programVariants.set(Ee,de)):(me.currentProgram=de,me.uniformsList=null,me.outputColorSpace=z,me.toneMapping=G),de}function nm(M){if(M.uniformsList===null){let U=M.currentProgram.getUniforms();M.uniformsList=La.seqWithValue(U.seq,M.uniforms)}return M.uniformsList}function im(M,U){let q=Ge.get(M);q.outputColorSpace=U.outputColorSpace,q.batching=U.batching,q.batchingColor=U.batchingColor,q.instancing=U.instancing,q.instancingColor=U.instancingColor,q.instancingMorph=U.instancingMorph,q.skinning=U.skinning,q.morphTargets=U.morphTargets,q.morphNormals=U.morphNormals,q.morphColors=U.morphColors,q.morphTargetsCount=U.morphTargetsCount,q.numClippingPlanes=U.numClippingPlanes,q.numIntersection=U.numClipIntersection,q.vertexAlphas=U.vertexAlphas,q.vertexTangents=U.vertexTangents,q.toneMapping=U.toneMapping}function nx(M,U,q,z,G){U.isScene!==!0&&(U=ti),Ze.resetTextureUnits();let me=U.fog,Ee=z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial?U.environment:null,de=ie===null?P.outputColorSpace:ie.isXRRenderTarget===!0?ie.texture.colorSpace:nt.workingColorSpace,Me=z.isMeshStandardMaterial||z.isMeshLambertMaterial&&!z.envMap||z.isMeshPhongMaterial&&!z.envMap,Pe=A.get(z.envMap||Ee,Me),Je=z.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,ot=!!q.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Ae=!!q.morphAttributes.position,lt=!!q.morphAttributes.normal,Kt=!!q.morphAttributes.color,Et=Hi;z.toneMapped&&(ie===null||ie.isXRRenderTarget===!0)&&(Et=P.toneMapping);let wt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,yn=wt!==void 0?wt.length:0,Re=Ge.get(z),Cn=S.state.lights;if(en===!0&&(Bn===!0||M!==ee)){let Ot=M===ee&&z.id===X;j.setState(z,M,Ot)}let dt=!1,tr=!1;z.version===Re.__version?Re.needsLights&&Re.lightsStateVersion!==Cn.state.version||G.isBatchedMesh&&Re.batching===!1||!G.isBatchedMesh&&Re.batching===!0||G.isBatchedMesh&&Re.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&Re.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&Re.instancing===!1||!G.isInstancedMesh&&Re.instancing===!0||G.isSkinnedMesh&&Re.skinning===!1||!G.isSkinnedMesh&&Re.skinning===!0||G.isInstancedMesh&&Re.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Re.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Re.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Re.instancingMorph===!1&&G.morphTexture!==null||Re.envMap!==Pe||z.fog===!0&&Re.fog!==me||Re.numClippingPlanes!==void 0&&(Re.numClippingPlanes!==j.numPlanes||Re.numIntersection!==j.numIntersection)||Re.vertexAlphas!==Je||Re.vertexTangents!==ot||Re.morphTargets!==Ae||Re.morphNormals!==lt||Re.morphColors!==Kt||Re.morphTargetsCount!==yn||Re.numLightProbeGrids!==tm(S.state.lightProbeGridArray)?dt=!0:(Re.outputColorSpace!==de||Re.toneMapping!==Et)&&(tr=!0):(dt=!0,Re.__version=z.version);let Mn=Re.currentProgram;(dt===!0||tr===!0)&&(Mn=tr===!0?tx(z,U,G,de,Et):Ka(z,U,G),k&&z.isNodeMaterial&&k.onUpdateProgram(z,Mn,Re));let bl=!1,Cs=!1,nr=!1,ht=Mn.getUniforms(),xn=Re.uniforms;if(_e.useProgram(Mn.program)&&(bl=!0,Cs=!0,nr=!0),z.id!==X&&(X=z.id,Cs=!0),bl||ee!==M){_e.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),ht.setValue(O,"projectionMatrix",M.projectionMatrix),ht.setValue(O,"viewMatrix",M.matrixWorldInverse);let un=ht.map.cameraPosition;un!==void 0&&un.setValue(O,Li.setFromMatrixPosition(M.matrixWorld)),Nt.logarithmicDepthBuffer&&ht.setValue(O,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&ht.setValue(O,"isOrthographic",M.isOrthographicCamera===!0),ee!==M&&(ee=M,Cs=!0,nr=!0)}if(Re.needsLights&&(Cn.state.sunShadowMap.length>0&&ht.setValue(O,"sunShadowMap",Cn.state.sunShadowMap,Ze),Cn.state.directionalShadowMap.length>0&&ht.setValue(O,"directionalShadowMap",Cn.state.directionalShadowMap,Ze),Cn.state.spotShadowMap.length>0&&ht.setValue(O,"spotShadowMap",Cn.state.spotShadowMap,Ze),Cn.state.pointShadowMap.length>0&&ht.setValue(O,"pointShadowMap",Cn.state.pointShadowMap,Ze)),G.isSkinnedMesh){ht.setOptional(O,G,"bindMatrix"),ht.setOptional(O,G,"bindMatrixInverse");let Ot=G.skeleton;Ot&&(Ot.boneTexture===null&&Ot.computeBoneTexture(),ht.setValue(O,"boneTexture",Ot.boneTexture,Ze))}G.isBatchedMesh&&(ht.setOptional(O,G,"batchingTexture"),ht.setValue(O,"batchingTexture",G._matricesTexture,Ze),ht.setOptional(O,G,"batchingIdTexture"),ht.setValue(O,"batchingIdTexture",G._indirectTexture,Ze),ht.setOptional(O,G,"batchingColorTexture"),G._colorsTexture!==null&&ht.setValue(O,"batchingColorTexture",G._colorsTexture,Ze));let mi=q.morphAttributes;if((mi.position!==void 0||mi.normal!==void 0||mi.color!==void 0)&&Q.update(G,q,Mn),(Cs||Re.receiveShadow!==G.receiveShadow)&&(Re.receiveShadow=G.receiveShadow,ht.setValue(O,"receiveShadow",G.receiveShadow)),(z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial)&&z.envMap===null&&U.environment!==null&&(xn.envMapIntensity.value=U.environmentIntensity),xn.dfgLUT!==void 0&&(xn.dfgLUT.value=qS()),Cs){if(ht.setValue(O,"toneMappingExposure",P.toneMappingExposure),Re.needsLights&&ix(xn,nr),me&&z.fog===!0&&le.refreshFogUniforms(xn,me),le.refreshMaterialUniforms(xn,z,xe,Ue,S.state.transmissionRenderTarget[M.id]),Re.needsLights&&Re.numLightProbeGrids>0){let Ot=T,un=0;for(let Ji of S.state.lightProbeGridArray)Ji.texture!==null&&(Ot.textures[un]=Ji.texture,Ot.min[un]=Ji.boundingBox.min,Ot.max[un]=Ji.boundingBox.max,Ot.resolution[un]=Ji.resolution,un++);for(let Ji in Ot)Ot[Ji].length=un;xn.probesSH.value=Ot.textures,xn.probesMin.value=Ot.min,xn.probesMax.value=Ot.max,xn.probesResolution.value=Ot.resolution}La.upload(O,nm(Re),xn,Ze)}if(z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(La.upload(O,nm(Re),xn,Ze),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&ht.setValue(O,"center",G.center),ht.setValue(O,"modelViewMatrix",G.modelViewMatrix),ht.setValue(O,"normalMatrix",G.normalMatrix),ht.setValue(O,"modelMatrix",G.matrixWorld),z.uniformsGroups!==void 0){let Ot=z.uniformsGroups;for(let un=0,Ji=Ot.length;un<Ji;un++){let rm=Ot[un];Ne.update(rm,Mn),Ne.bind(rm,Mn)}}return Mn}function ix(M,U){M.ambientLightColor.needsUpdate=U,M.lightProbe.needsUpdate=U,M.sunLights.needsUpdate=U,M.sunLightShadows.needsUpdate=U,M.directionalLights.needsUpdate=U,M.directionalLightShadows.needsUpdate=U,M.pointLights.needsUpdate=U,M.pointLightShadows.needsUpdate=U,M.spotLights.needsUpdate=U,M.spotLightShadows.needsUpdate=U,M.rectAreaLights.needsUpdate=U,M.hemisphereLights.needsUpdate=U}function sx(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return ie},this.setRenderTargetTextures=function(M,U,q){let z=Ge.get(M);z.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),Ge.get(M.texture).__webglTexture=U,Ge.get(M.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:q,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,U){let q=Ge.get(M);q.__webglFramebuffer=U,q.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(M,U=0,q=0){ie=M,Y=U,V=q;let z=null,G=!1,me=!1;if(M){let de=Ge.get(M);if(de.__useDefaultFramebuffer!==void 0){_e.bindFramebuffer(O.FRAMEBUFFER,de.__webglFramebuffer),se.copy(M.viewport),be.copy(M.scissor),Fe=M.scissorTest,_e.viewport(se),_e.scissor(be),_e.setScissorTest(Fe),X=-1;return}else if(de.__webglFramebuffer===void 0)Ze.setupRenderTarget(M);else if(de.__hasExternalTextures)Ze.rebindTextures(M,Ge.get(M.texture).__webglTexture,Ge.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let Je=M.depthTexture;if(de.__boundDepthTexture!==Je){if(Je!==null&&Ge.has(Je)&&(M.width!==Je.image.width||M.height!==Je.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ze.setupDepthRenderbuffer(M)}}let Me=M.texture;(Me.isData3DTexture||Me.isDataArrayTexture||Me.isCompressedArrayTexture)&&(me=!0);let Pe=Ge.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Pe[U])?z=Pe[U][q]:z=Pe[U],G=!0):M.samples>0&&Ze.useMultisampledRTT(M)===!1?z=Ge.get(M).__webglMultisampledFramebuffer:Array.isArray(Pe)?z=Pe[q]:z=Pe,se.copy(M.viewport),be.copy(M.scissor),Fe=M.scissorTest}else se.copy(ze).multiplyScalar(xe).floor(),be.copy(ft).multiplyScalar(xe).floor(),Fe=mt;if(q!==0&&(z=W),_e.bindFramebuffer(O.FRAMEBUFFER,z)&&_e.drawBuffers(M,z),_e.viewport(se),_e.scissor(be),_e.setScissorTest(Fe),G){let de=Ge.get(M.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+U,de.__webglTexture,q)}else if(me){let de=U;for(let Me=0;Me<M.textures.length;Me++){let Pe=Ge.get(M.textures[Me]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Me,Pe.__webglTexture,q,de)}}else if(M!==null&&q!==0){let de=Ge.get(M.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,de.__webglTexture,q)}X=-1};function sm(M){let U=Ge.get(M);return(U.__readFormat!==M.format||U.__readType!==M.type)&&(U.__readFormat=M.format,U.__readType=M.type,U.__formatReadable=Nt.textureFormatReadable(M.format),U.__typeReadable=Nt.textureTypeReadable(M.type)),U}this.readRenderTargetPixels=function(M,U,q,z,G,me,Ee,de=0){if(!(M&&M.isWebGLRenderTarget)){Xe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Me=Ge.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Ee!==void 0&&(Me=Me[Ee],Array.isArray(Me)&&(Me=Me[0])),Me){_e.bindFramebuffer(O.FRAMEBUFFER,Me);try{let Pe=M.textures[de],Je=Pe.format,ot=Pe.type;M.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+de);let Ae=sm(Pe);if(Ae.__formatReadable===!1){Xe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ae.__typeReadable===!1){Xe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=M.width-z&&q>=0&&q<=M.height-G&&O.readPixels(U,q,z,G,oe.convert(Je),oe.convert(ot),me)}finally{let Pe=ie!==null?Ge.get(ie).__webglFramebuffer:null;_e.bindFramebuffer(O.FRAMEBUFFER,Pe)}}},this.readRenderTargetPixelsAsync=async function(M,U,q,z,G,me,Ee,de=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Me=Ge.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Ee!==void 0&&(Me=Me[Ee],Array.isArray(Me)&&(Me=Me[0])),Me)if(U>=0&&U<=M.width-z&&q>=0&&q<=M.height-G){_e.bindFramebuffer(O.FRAMEBUFFER,Me);let Pe=M.textures[de],Je=Pe.format,ot=Pe.type;M.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+de);let Ae=sm(Pe);if(Ae.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ae.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let lt=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,lt),O.bufferData(O.PIXEL_PACK_BUFFER,me.byteLength,O.STREAM_READ),O.readPixels(U,q,z,G,oe.convert(Je),oe.convert(ot),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null);let Kt=ie!==null?Ge.get(ie).__webglFramebuffer:null;_e.bindFramebuffer(O.FRAMEBUFFER,Kt);let Et=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await I0(O,Et,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,lt),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,me),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(lt),O.deleteSync(Et),me}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,U=null,q=0){let z=Math.pow(2,-q),G=Math.floor(M.image.width*z),me=Math.floor(M.image.height*z),Ee=U!==null?U.x:0,de=U!==null?U.y:0;Ze.setTexture2D(M,0),O.copyTexSubImage2D(O.TEXTURE_2D,q,0,0,Ee,de,G,me),_e.unbindTexture()},this.copyTextureToTexture=function(M,U,q=null,z=null,G=0,me=0){let Ee,de,Me,Pe,Je,ot,Ae,lt,Kt,Et=M.isCompressedTexture?M.mipmaps[me]:M.image;if(q!==null)Ee=q.max.x-q.min.x,de=q.max.y-q.min.y,Me=q.isBox3?q.max.z-q.min.z:1,Pe=q.min.x,Je=q.min.y,ot=q.isBox3?q.min.z:0;else{let ht=Math.pow(2,-G);Ee=Math.floor(Et.width*ht),de=Math.floor(Et.height*ht),M.isDataArrayTexture?Me=Et.depth:M.isData3DTexture?Me=Math.floor(Et.depth*ht):Me=1,Pe=0,Je=0,ot=0}z!==null?(Ae=z.x,lt=z.y,Kt=z.z):(Ae=0,lt=0,Kt=0);let wt=oe.convert(U.format),yn=oe.convert(U.type),Re;U.isData3DTexture?(Ze.setTexture3D(U,0),Re=O.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Ze.setTexture2DArray(U,0),Re=O.TEXTURE_2D_ARRAY):(Ze.setTexture2D(U,0),Re=O.TEXTURE_2D),_e.activeTexture(O.TEXTURE0),_e.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,U.flipY),_e.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),_e.pixelStorei(O.UNPACK_ALIGNMENT,U.unpackAlignment);let Cn=_e.getParameter(O.UNPACK_ROW_LENGTH),dt=_e.getParameter(O.UNPACK_IMAGE_HEIGHT),tr=_e.getParameter(O.UNPACK_SKIP_PIXELS),Mn=_e.getParameter(O.UNPACK_SKIP_ROWS),bl=_e.getParameter(O.UNPACK_SKIP_IMAGES);_e.pixelStorei(O.UNPACK_ROW_LENGTH,Et.width),_e.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Et.height),_e.pixelStorei(O.UNPACK_SKIP_PIXELS,Pe),_e.pixelStorei(O.UNPACK_SKIP_ROWS,Je),_e.pixelStorei(O.UNPACK_SKIP_IMAGES,ot);let Cs=M.isDataArrayTexture||M.isData3DTexture,nr=U.isDataArrayTexture||U.isData3DTexture;if(M.isDepthTexture){let ht=Ge.get(M),xn=Ge.get(U),mi=Ge.get(ht.__renderTarget),Ot=Ge.get(xn.__renderTarget);_e.bindFramebuffer(O.READ_FRAMEBUFFER,mi.__webglFramebuffer),_e.bindFramebuffer(O.DRAW_FRAMEBUFFER,Ot.__webglFramebuffer);for(let un=0;un<Me;un++)Cs&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ge.get(M).__webglTexture,G,ot+un),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ge.get(U).__webglTexture,me,Kt+un)),O.blitFramebuffer(Pe,Je,Pe+Ee,Je+de,Ae,lt,Ae+Ee,lt+de,O.DEPTH_BUFFER_BIT,O.NEAREST);_e.bindFramebuffer(O.READ_FRAMEBUFFER,null),_e.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(G!==0||M.isRenderTargetTexture||Ge.has(M)){let ht=Ge.get(M),xn=Ge.get(U);_e.bindFramebuffer(O.READ_FRAMEBUFFER,L),_e.bindFramebuffer(O.DRAW_FRAMEBUFFER,$);for(let mi=0;mi<Me;mi++)Cs?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,ht.__webglTexture,G,ot+mi):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,ht.__webglTexture,G),nr?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,xn.__webglTexture,me,Kt+mi):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,xn.__webglTexture,me),G!==0?O.blitFramebuffer(Pe,Je,Pe+Ee,Je+de,Ae,lt,Ae+Ee,lt+de,O.COLOR_BUFFER_BIT,O.NEAREST):nr?O.copyTexSubImage3D(Re,me,Ae,lt,Kt+mi,Pe,Je,Ee,de):O.copyTexSubImage2D(Re,me,Ae,lt,Pe,Je,Ee,de);_e.bindFramebuffer(O.READ_FRAMEBUFFER,null),_e.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else nr?M.isDataTexture||M.isData3DTexture?O.texSubImage3D(Re,me,Ae,lt,Kt,Ee,de,Me,wt,yn,Et.data):U.isCompressedArrayTexture?O.compressedTexSubImage3D(Re,me,Ae,lt,Kt,Ee,de,Me,wt,Et.data):O.texSubImage3D(Re,me,Ae,lt,Kt,Ee,de,Me,wt,yn,Et):M.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,me,Ae,lt,Ee,de,wt,yn,Et.data):M.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,me,Ae,lt,Et.width,Et.height,wt,Et.data):O.texSubImage2D(O.TEXTURE_2D,me,Ae,lt,Ee,de,wt,yn,Et);_e.pixelStorei(O.UNPACK_ROW_LENGTH,Cn),_e.pixelStorei(O.UNPACK_IMAGE_HEIGHT,dt),_e.pixelStorei(O.UNPACK_SKIP_PIXELS,tr),_e.pixelStorei(O.UNPACK_SKIP_ROWS,Mn),_e.pixelStorei(O.UNPACK_SKIP_IMAGES,bl),me===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&O.generateMipmap(Re),_e.unbindTexture()},this.initRenderTarget=function(M){Ge.get(M).__webglFramebuffer===void 0&&Ze.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?Ze.setTextureCube(M,0):M.isData3DTexture?Ze.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?Ze.setTexture2DArray(M,0):Ze.setTexture2D(M,0),_e.unbindTexture()},this.resetState=function(){Y=0,V=0,ie=null,_e.reset(),ce.reset()},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return oi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=nt._getDrawingBufferColorSpace(e),t.unpackColorSpace=nt._getUnpackColorSpace()}};function Da(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},a={},o=n[0].morphTargetsRelative,l=new Ht;l.morphTargetsRelative=o;let c=0;for(let h=0;h<n.length;++h){let u=n[h],f=0,d=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let g in u.attributes){if(!i.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+g+'" attribute exists among all geometries, or in none of them.'),null;r[g]===void 0&&(r[g]=[]),r[g].push(u.attributes[g]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let g in u.morphAttributes){if(!s.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[g].length!==n[0].morphAttributes[g].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+g+'" morph attribute.'),null;a[g]===void 0&&(a[g]=[]),a[g].push(u.morphAttributes[g]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let g;if(t)g=u.index.count;else if(u.attributes.position!==void 0)g=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,g,h),c+=g}}if(t){let h=0,u=[];for(let f=0;f<n.length;++f){let d=n[f].index;for(let g=0;g<d.count;++g)u.push(d.getX(g)+h);h+=n[f].attributes.position.count}l.setIndex(u)}for(let h in r){let u=gg(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<u;++f){let d=[];for(let v=0;v<a[h].length;++v)d.push(a[h][v][f]);let g=gg(d);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}}return l}function gg(n){let e,t,i,s=-1,r=0;for(let c=0;c<n.length;++c){let h=n[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let a=new e(r),o=new $t(a,t,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let f=0,d=h.count;f<d;f++)for(let g=0;g<t;g++){let v=h.getComponent(f,g);o.setComponent(f+u,g,v)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}function Gf(n,e){if(e===ff)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),n;if(e===Ia||e===Zo){let t=n.getIndex();if(t===null){let r=[],a=n.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);n.setIndex(r),t=n.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),n}let i=t.count-2,s=[];if(e===Ia)for(let r=1;r<=i;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<i;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),n.setIndex(s),n.clearGroups(),n}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),n}function Ar(n){let e=new Map,t=new Map,i=n.clone();return _g(n,i,function(s,r){e.set(r,s),t.set(s,r)}),i.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),i}function _g(n,e,t){t(n,e);for(let i=0;i<n.children.length;i++)_g(n.children[i],e.children[i],t)}var bh=class extends ki{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Zf(t)}),this.register(function(t){return new Kf(t)}),this.register(function(t){return new Jf(t)}),this.register(function(t){return new ad(t)}),this.register(function(t){return new od(t)}),this.register(function(t){return new ld(t)}),this.register(function(t){return new Qf(t)}),this.register(function(t){return new ed(t)}),this.register(function(t){return new td(t)}),this.register(function(t){return new nd(t)}),this.register(function(t){return new Yf(t)}),this.register(function(t){return new id(t)}),this.register(function(t){return new jf(t)}),this.register(function(t){return new rd(t)}),this.register(function(t){return new sd(t)}),this.register(function(t){return new $f(t)}),this.register(function(t){return new Sh(t,it.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Sh(t,it.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new cd(t)})}load(e,t,i,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=ms.extractUrlBase(e);a=ms.resolveURL(c,this.path)}else a=ms.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new ba(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},i,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,i,s){let r,a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===bg){try{a[it.KHR_BINARY_GLTF]=new hd(e)}catch(u){s&&s(u);return}r=JSON.parse(a[it.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new _d(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case it.KHR_MATERIALS_UNLIT:a[u]=new qf;break;case it.KHR_DRACO_MESH_COMPRESSION:a[u]=new ud(r,this.dracoLoader);break;case it.KHR_TEXTURE_TRANSFORM:a[u]=new fd;break;case it.KHR_MESH_QUANTIZATION:a[u]=new dd;break;default:f.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(i,s)}parseAsync(e,t){let i=this;return new Promise(function(s,r){i.parse(e,t,s,r)})}};function KS(){let n={};return{get:function(e){return n[e]},add:function(e,t){n[e]=t},remove:function(e){delete n[e]},removeAll:function(){n={}}}}function Bt(n,e,t){let i=n.json.materials[e];return i.extensions&&i.extensions[t]?i.extensions[t]:null}var it={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},$f=class{constructor(e){this.parser=e,this.name=it.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let i=0,s=t.length;i<s;i++){let r=t[i];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,i="light:"+e,s=t.cache.get(i);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new we(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],In);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new yr(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new ps(h),c.distance=u;break;case"spot":c=new xr(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Xi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(i,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,i=this.parser,r=i.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return i._getNodeRef(t.cache,o,l)})}},qf=class{constructor(){this.name=it.KHR_MATERIALS_UNLIT}getMaterialType(){return Gt}extendParams(e,t,i){let s=[];e.color=new we(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],In),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(i.assignTexture(e,"map",r.baseColorTexture,Dt))}return Promise.all(s)}},Yf=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);return i===null||i.emissiveStrength!==void 0&&(t.emissiveIntensity=i.emissiveStrength),Promise.resolve()}},Zf=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];if(i.clearcoatFactor!==void 0&&(t.clearcoat=i.clearcoatFactor),i.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",i.clearcoatTexture)),i.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=i.clearcoatRoughnessFactor),i.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",i.clearcoatRoughnessTexture)),i.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",i.clearcoatNormalTexture)),i.clearcoatNormalTexture.scale!==void 0)){let r=i.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Ve(r,r)}return Promise.all(s)}},Kf=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return t.diffuseRoughness=i.diffuseRoughnessFactor!==void 0?i.diffuseRoughnessFactor:0,i.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",i.diffuseRoughnessTexture)),Promise.all(s)}},Jf=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);return i===null||(t.dispersion=i.dispersion!==void 0?i.dispersion:0),Promise.resolve()}},jf=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.iridescenceFactor!==void 0&&(t.iridescence=i.iridescenceFactor),i.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",i.iridescenceTexture)),i.iridescenceIor!==void 0&&(t.iridescenceIOR=i.iridescenceIor),i.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=i.iridescenceThicknessMinimum),i.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=i.iridescenceThicknessMaximum),i.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",i.iridescenceThicknessTexture)),Promise.all(s)}},Qf=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_SHEEN}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];if(t.sheenColor=new we(0,0,0),t.sheenRoughness=0,t.sheen=1,i.sheenColorFactor!==void 0){let r=i.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],In)}return i.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=i.sheenRoughnessFactor),i.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",i.sheenColorTexture,Dt)),i.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",i.sheenRoughnessTexture)),Promise.all(s)}},ed=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.transmissionFactor!==void 0&&(t.transmission=i.transmissionFactor),i.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",i.transmissionTexture)),Promise.all(s)}},td=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_VOLUME}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];t.thickness=i.thicknessFactor!==void 0?i.thicknessFactor:0,i.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",i.thicknessTexture)),t.attenuationDistance=i.attenuationDistance||1/0;let r=i.attenuationColor||[1,1,1];return t.attenuationColor=new we().setRGB(r[0],r[1],r[2],In),Promise.all(s)}},nd=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_IOR}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);return i===null||(t.ior=i.ior!==void 0?i.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},id=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];t.specularIntensity=i.specularFactor!==void 0?i.specularFactor:1,i.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",i.specularTexture));let r=i.specularColorFactor||[1,1,1];return t.specularColor=new we().setRGB(r[0],r[1],r[2],In),i.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",i.specularColorTexture,Dt)),Promise.all(s)}},sd=class{constructor(e){this.parser=e,this.name=it.EXT_MATERIALS_BUMP}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return t.bumpScale=i.bumpFactor!==void 0?i.bumpFactor:1,i.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",i.bumpTexture)),Promise.all(s)}},rd=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Bt(this.parser,e,this.name)!==null?Dn:null}extendMaterialParams(e,t){let i=Bt(this.parser,e,this.name);if(i===null)return Promise.resolve();let s=[];return i.anisotropyStrength!==void 0&&(t.anisotropy=i.anisotropyStrength),i.anisotropyRotation!==void 0&&(t.anisotropyRotation=i.anisotropyRotation),i.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",i.anisotropyTexture)),Promise.all(s)}},ad=class{constructor(e){this.parser=e,this.name=it.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,i=t.json,s=i.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},od=class{constructor(e){this.parser=e,this.name=it.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,i=this.parser,s=i.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return i.loadTextureImage(e,a.source,l)}},ld=class{constructor(e){this.parser=e,this.name=it.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,i=this.parser,s=i.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return i.loadTextureImage(e,a.source,l)}},Sh=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,i=t.bufferViews[e];if(i.extensions&&i.extensions[this.name]){let s=i.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=s.byteOffset||0,c=s.byteLength||0,h=s.count,u=s.byteStride,f=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,f,s.mode,s.filter).then(function(d){return d.buffer}):a.ready.then(function(){let d=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(d),h,u,f,s.mode,s.filter),d})})}else return null}},cd=class{constructor(e){this.name=it.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,i=t.nodes[e];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;let s=t.meshes[i.mesh];for(let c of s.primitives)if(c.mode!==hi.TRIANGLES&&c.mode!==hi.TRIANGLE_STRIP&&c.mode!==hi.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=i.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],f=c[0].count,d=[];for(let g of u){let v=new Be,_=new F,m=new Xt,w=new F(1,1,1),E=new ls(g.geometry,g.material,f);for(let R=0;R<f;R++)l.TRANSLATION&&_.fromBufferAttribute(l.TRANSLATION,R),l.ROTATION&&m.fromBufferAttribute(l.ROTATION,R),l.SCALE&&w.fromBufferAttribute(l.SCALE,R),E.setMatrixAt(R,v.compose(_,m,w));let T=null;for(let R in l)if(R==="_COLOR_0"){let S=l[R];E.instanceColor=new os(S.array,S.itemSize,S.normalized)}else if(R!=="TRANSLATION"&&R!=="ROTATION"&&R!=="SCALE"){if(T===null){let x=E.geometry;T=new Ht,T.name=x.name;for(let b in x.attributes)T.setAttribute(b,x.attributes[b]);for(let b in x.morphAttributes)T.morphAttributes[b]=x.morphAttributes[b];x.index!==null&&T.setIndex(x.index),T.morphTargetsRelative=x.morphTargetsRelative;for(let b of x.groups)T.addGroup(b.start,b.count,b.materialIndex);x.boundingBox!==null&&(T.boundingBox=x.boundingBox.clone()),x.boundingSphere!==null&&(T.boundingSphere=x.boundingSphere.clone()),T.drawRange.start=x.drawRange.start,T.drawRange.count=x.drawRange.count,T.userData=Object.assign({},x.userData),E.geometry=T}let S=l[R];T.setAttribute(R,new os(S.array,S.itemSize,S.normalized))}St.prototype.copy.call(E,g),this.parser.assignFinalMaterial(E),d.push(E)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},bg="glTF",el=12,xg={JSON:1313821514,BIN:5130562},hd=class{constructor(e){this.name=it.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,el),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==bg)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-el,r=new DataView(e,el),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===xg.JSON){let c=new Uint8Array(e,el+a,o);this.content=i.decode(c)}else if(l===xg.BIN){let c=el+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},ud=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=it.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let i=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=md[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=md[h]||h.toLowerCase();if(a[h]!==void 0){let f=i.accessors[e.attributes[h]],d=Ua[f.componentType];c[u]=d.name,l[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){s.decodeDracoFile(h,function(d){for(let g in d.attributes){let v=d.attributes[g],_=l[g];_!==void 0&&(v.normalized=_)}u(d)},o,c,In,f)})})}},fd=class{constructor(){this.name=it.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let i=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*i,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*i,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},dd=class{constructor(){this.name=it.KHR_MESH_QUANTIZATION}},wh=class extends Bi{constructor(e,t,i,s){super(e,t,i,s)}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=i[r+a];return t}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=s-t,u=(i-t)/h,f=u*u,d=f*u,g=e*c,v=g-c,_=-2*d+3*f,m=d-f,w=1-_,E=m-f+u;for(let T=0;T!==o;T++){let R=a[v+T+o],S=a[v+T+l]*h,x=a[g+T+o],b=a[g+T]*h;r[T]=w*R+E*S+_*x+m*b}return r}},JS=new Xt,pd=class extends wh{interpolate_(e,t,i,s){let r=super.interpolate_(e,t,i,s);return JS.fromArray(r).normalize().toArray(r),r}},hi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Ua={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},vg={9728:qt,9729:sn,9984:Rc,9985:Ca,9986:wr,9987:li},yg={33071:ai,33648:ca,10497:Ui},Vf={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},md={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Gs={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},jS={CUBICSPLINE:void 0,LINEAR:ur,STEP:hr},Wf={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function QS(n){return n.DefaultMaterial===void 0&&(n.DefaultMaterial=new Nn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:zi})),n.DefaultMaterial}function Rr(n,e,t){for(let i in t.extensions)n[i]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[i]=t.extensions[i])}function Xi(n,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(n.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function e1(n,e,t){let i=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(i=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),i&&s&&r)break}if(!i&&!s&&!r)return Promise.resolve(n);let a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(i){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):n.attributes.position;a.push(f)}if(s){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):n.attributes.normal;o.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):n.attributes.color;l.push(f)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],f=c[2];return i&&(n.morphAttributes.position=h),s&&(n.morphAttributes.normal=u),r&&(n.morphAttributes.color=f),n.morphTargetsRelative=!0,n})}function t1(n,e){if(n.updateMorphTargets(),e.weights!==void 0)for(let t=0,i=e.weights.length;t<i;t++)n.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(n.morphTargetInfluences.length===t.length){n.morphTargetDictionary={};for(let i=0,s=t.length;i<s;i++)n.morphTargetDictionary[t[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function n1(n){let e,t=n.extensions&&n.extensions[it.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Xf(t.attributes):e=n.indices+":"+Xf(n.attributes)+":"+n.mode,n.targets!==void 0)for(let i=0,s=n.targets.length;i<s;i++)e+=":"+Xf(n.targets[i]);return e}function Xf(n){let e="",t=Object.keys(n).sort();for(let i=0,s=t.length;i<s;i++)e+=t[i]+":"+n[t[i]]+";";return e}function gd(n){switch(n){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function i1(n){return n.search(/\.jpe?g($|\?)/i)>0||n.search(/^data\:image\/jpeg/)===0?"image/jpeg":n.search(/\.webp($|\?)/i)>0||n.search(/^data\:image\/webp/)===0?"image/webp":n.search(/\.ktx2($|\?)/i)>0||n.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var s1=new Be,_d=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new KS,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,s=-1,r=!1,a=-1;if(typeof navigator!="undefined"&&typeof navigator.userAgent!="undefined"){let o=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);s=i&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap=="undefined"||i&&s<17||r&&a<98?(this.textureLoader=new No(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Fo(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new ba(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let i=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:i,userData:{}};return Rr(r,o,s),Xi(o,s),Promise.all(i._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],i=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(i[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,i){if(e.refs[t]<=1)return i;let s=i.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())r(h,o.children[c])};return r(i,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let i=0;i<t.length;i++){let s=e(t[i]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let i=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&i.push(r)}return i}getDependency(e,t){let i=e+":"+t,s=this.cache.get(i);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(i,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let i=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return i.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],i=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[it.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){i.load(ms.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(i){let s=t.byteLength||0,r=t.byteOffset||0;return i.slice(r,r+s)})}loadAccessor(e){let t=this,i=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=Vf[s.type],o=Ua[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new $t(c,a,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=Vf[s.type],c=Ua[s.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,f=s.byteOffset||0,d=s.bufferView!==void 0?i.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0,v,_;if(d&&d!==u){let m=Math.floor(f/d),w="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+m+":"+s.count,E=t.cache.get(w);E||(v=new c(o,m*d,s.count*d/h),E=new dr(v,d/h),t.cache.add(w,E)),_=new Fs(E,l,f%d/h,g)}else o===null?v=new c(s.count*l):v=new c(o,f,s.count*l),_=new $t(v,l,g);if(s.sparse!==void 0){let m=Vf.SCALAR,w=Ua[s.sparse.indices.componentType],E=s.sparse.indices.byteOffset||0,T=s.sparse.values.byteOffset||0,R=new w(a[1],E,s.sparse.count*m),S=new c(a[2],T,s.sparse.count*l);o!==null&&(_=new $t(_.array.slice(),_.itemSize,_.normalized)),_.normalized=!1;for(let x=0,b=R.length;x<b;x++){let N=R[x];if(_.setX(N,S[x*l]),l>=2&&_.setY(N,S[x*l+1]),l>=3&&_.setZ(N,S[x*l+2]),l>=4&&_.setW(N,S[x*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}_.normalized=g}return _})}loadTexture(e){let t=this.json,i=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=i.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,i){let s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,i).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let f=(r.samplers||{})[a.sampler]||{};return h.magFilter=vg[f.magFilter]||sn,h.minFilter=vg[f.minFilter]||li,h.wrapS=yg[f.wrapS]||Ui,h.wrapT=yg[f.wrapT]||Ui,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==qt&&h.minFilter!==sn,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let i=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let a=s.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)h=i.getDependency("bufferView",a.bufferView).then(function(f){return new Promise(function(d,g){t.parse(f,d,g)})});else{if(a.bufferView!==void 0)l=i.getDependency("bufferView",a.bufferView).then(function(f){c=!0;let d=new Blob([f],{type:a.mimeType});return l=o.createObjectURL(d),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(f){return new Promise(function(d,g){let v=d;t.isImageBitmapLoader===!0&&(v=function(_){let m=new rn(_);m.needsUpdate=!0,d(m)}),t.load(ms.resolveURL(f,r.path),v,void 0,g)})})}let u=h.then(function(f){return c===!0&&o.revokeObjectURL(l),Xi(f,a),f.userData.mimeType=a.mimeType||i1(a.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),f});return this.sourceCache[e]=u,u}assignTexture(e,t,i,s){let r=this;return this.getDependency("texture",i.index).then(function(a){if(!a)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(a=a.clone(),a.channel=i.texCoord),r.extensions[it.KHR_TEXTURE_TRANSFORM]){let o=i.extensions!==void 0?i.extensions[it.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[it.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,i=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new ya,Ln.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,l.sizeAttenuation=!1,this.cache.add(o,l)),i=l}else if(e.isLine){let o="LineBasicMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new va,Ln.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,this.cache.add(o,l)),i=l}if(s||r||a){let o="ClonedMaterial:"+i.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=i.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(i))),i=l}e.material=i}getMaterialType(){return Nn}loadMaterial(e){let t=this,i=this.json,s=this.extensions,r=i.materials[e],a,o={},l=r.extensions||{},c=[];if(l[it.KHR_MATERIALS_UNLIT]){let u=s[it.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,r,t))}else{let u=r.pbrMetallicRoughness||{};if(o.color=new we(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],In),o.opacity=f[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,Dt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Hn);let h=r.alphaMode||Wf.OPAQUE;if(h===Wf.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Wf.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==Gt&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new Ve(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==Gt&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==Gt){let u=r.emissiveFactor;o.emissive=new we().setRGB(u[0],u[1],u[2],In)}return r.emissiveTexture!==void 0&&a!==Gt&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Dt)),Promise.all(c).then(function(){let u=new a(o);return r.name&&(u.name=r.name),Xi(u,r),t.associations.set(u,{materials:e}),r.extensions&&Rr(s,u,r),u})}createUniqueName(e){let t=bt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,i=this.extensions,s=this.primitiveCache;function r(o){return i[it.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return Mg(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],h=n1(c),u=s[h];if(u)a.push(u.promise);else{let f;c.extensions&&c.extensions[it.KHR_DRACO_MESH_COMPRESSION]?f=r(c):f=Mg(new Ht,c,t),c.mode===hi.TRIANGLE_STRIP?f=f.then(d=>Gf(d,Zo)):c.mode===hi.TRIANGLE_FAN&&(f=f.then(d=>Gf(d,Ia))),s[h]={primitive:c,promise:f},a.push(f)}}return Promise.all(a)}loadMesh(e){let t=this,i=this.json,s=this.extensions,r=i.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?QS(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let d=0,g=h.length;d<g;d++){let v=h[d],_=a[d],m,w=c[d];if(_.mode===hi.TRIANGLES||_.mode===hi.TRIANGLE_STRIP||_.mode===hi.TRIANGLE_FAN||_.mode===void 0){let E=r.isSkinnedMesh===!0,T=v.hasAttribute("skinIndex")&&v.hasAttribute("skinWeight");E&&T===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),m=E&&T?new yo(v,w):new rt(v,w),m.isSkinnedMesh===!0&&m.normalizeSkinWeights()}else if(_.mode===hi.LINES)m=new bo(v,w);else if(_.mode===hi.LINE_STRIP)m=new mr(v,w);else if(_.mode===hi.LINE_LOOP)m=new So(v,w);else if(_.mode===hi.POINTS)m=new wo(v,w);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+_.mode);Object.keys(m.geometry.morphAttributes).length>0&&t1(m,r),m.name=t.createUniqueName(r.name||"mesh_"+e),Xi(m,r),_.extensions&&Rr(s,m,_),t.assignFinalMaterial(m),u.push(m)}for(let d=0,g=u.length;d<g;d++)t.associations.set(u[d],{meshes:e,primitives:d});if(u.length===1)return r.extensions&&Rr(s,u[0],r),u[0];let f=new yt;r.extensions&&Rr(s,f,r),t.associations.set(f,{meshes:e});for(let d=0,g=u.length;d<g;d++)f.add(u[d]);return f})}loadCamera(e){let t,i=this.json.cameras[e],s=i[i.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?t=new nn(mh.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):i.type==="orthographic"&&(t=new vr(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),i.name&&(t.name=this.createUniqueName(i.name)),Xi(t,i),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],i=[];for(let s=0,r=t.joints.length;s<r;s++)i.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",t.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(s){let r=s.pop(),a=s,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let f=new Be;r!==null&&f.fromArray(r.array,c*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Mo(o,l)})}loadAnimation(e){let t=this.json,i=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let u=0,f=s.channels.length;u<f;u++){let d=s.channels[u],g=s.samplers[d.sampler],v=d.target,_=v.node,m=s.parameters!==void 0?s.parameters[g.input]:g.input,w=s.parameters!==void 0?s.parameters[g.output]:g.output;v.node!==void 0&&(a.push(this.getDependency("node",_)),o.push(this.getDependency("accessor",m)),l.push(this.getDependency("accessor",w)),c.push(g),h.push(v))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let f=u[0],d=u[1],g=u[2],v=u[3],_=u[4],m=[];for(let E=0,T=f.length;E<T;E++){let R=f[E],S=d[E],x=g[E],b=v[E],N=_[E];if(R===void 0)continue;R.updateMatrix&&R.updateMatrix();let P=i._createAnimationTracks(R,S,x,b,N);if(P)for(let D=0;D<P.length;D++)m.push(P[D])}let w=new gr(r,void 0,m);return Xi(w,s),w})}createNodeMesh(e){let t=this.json,i=this,s=t.nodes[e];return s.mesh===void 0?null:i.getDependency("mesh",s.mesh).then(function(r){let a=i._getNodeRef(i.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){let t=this.json,i=this,s=t.nodes[e],r=i._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,h=o.length;c<h;c++)a.push(i.getDependency("node",o[c]));let l=s.skin===void 0?Promise.resolve(null):i.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],f=c[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,s1)});for(let d=0,g=u.length;d<g;d++)h.add(u[d]);if(h.userData.pivot!==void 0&&u.length>0){let d=h.userData.pivot,g=u[0];h.pivot=new F().fromArray(d),h.position.x-=d[0],h.position.y-=d[1],h.position.z-=d[2],g.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,i=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(r.isBone===!0?h=new _a:c.length>1?h=new yt:c.length===1?h=c[0]:h=new St,h!==c[0])for(let u=0,f=c.length;u<f;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=a),Xi(h,r),r.extensions&&Rr(i,h,r),r.matrix!==void 0){let u=new Be;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let u=s.associations.get(h);s.associations.set(h,{...u})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,i=this.json.scenes[e],s=this,r=new yt;i.name&&(r.name=s.createUniqueName(i.name)),Xi(r,i),i.extensions&&Rr(t,r,i);let a=i.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++){let f=l[h];f.parent!==null?r.add(Ar(f)):r.add(f)}let c=h=>{let u=new Map;for(let[f,d]of s.associations)(f instanceof Ln||f instanceof rn)&&u.set(f,d);return h.traverse(f=>{let d=s.associations.get(f);d!=null&&u.set(f,d)}),u};return s.associations=c(r),r})}_createAnimationTracks(e,t,i,s,r){let a=[],o=e.name?e.name:e.uuid,l=[];function c(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}Gs[r.path]===Gs.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(o);let h;switch(Gs[r.path]){case Gs.weights:h=us;break;case Gs.rotation:h=fs;break;case Gs.translation:case Gs.scale:h=zs;break;default:switch(i.itemSize){case 1:h=us;break;case 2:case 3:default:h=zs;break}break}let u=s.interpolation!==void 0?jS[s.interpolation]:ur,f=this._getArrayFromAccessor(i);for(let d=0,g=l.length;d<g;d++){let v=new h(l[d]+"."+Gs[r.path],t.array,f,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(v),a.push(v)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let i=gd(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*i;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(i){let s=this instanceof fs?pd:wh;return new s(this.times,this.values,this.getValueSize()/3,i)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function r1(n,e,t){let i=e.attributes,s=new Zn;if(i.POSITION!==void 0){let o=t.json.accessors[i.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new F(l[0],l[1],l[2]),new F(c[0],c[1],c[2])),o.normalized){let h=gd(Ua[o.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new F,l=new F;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],d=f.min,g=f.max;if(d!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(d[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(d[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(d[2]),Math.abs(g[2]))),f.normalized){let v=gd(Ua[f.componentType]);l.multiplyScalar(v)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}n.boundingBox=s;let a=new kn;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,n.boundingSphere=a}function Mg(n,e,t){let i=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){n.setAttribute(o,l)})}for(let a in i){let o=md[a]||a.toLowerCase();o in n.attributes||s.push(r(i[a],o))}if(e.indices!==void 0&&!n.index){let a=t.getDependency("accessor",e.indices).then(function(o){n.setIndex(o)});s.push(a)}return nt.workingColorSpace!==In&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${nt.workingColorSpace}" not supported.`),Xi(n,e),r1(n,e,t),Promise.all(s).then(function(){return e.targets!==void 0?e1(n,e.targets,t):n})}var Jn=Uint8Array,Fa=Uint16Array,a1=Int32Array,Sg=new Jn([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),wg=new Jn([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),o1=new Jn([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Tg=function(n,e){for(var t=new Fa(31),i=0;i<31;++i)t[i]=e+=1<<n[i-1];for(var s=new a1(t[30]),i=1;i<30;++i)for(var r=t[i];r<t[i+1];++r)s[r]=r-t[i]<<5|i;return{b:t,r:s}},Eg=Tg(Sg,2),Ag=Eg.b,l1=Eg.r;Ag[28]=258,l1[258]=28;var Rg=Tg(wg,0),c1=Rg.b,zR=Rg.r,yd=new Fa(32768);for(pt=0;pt<32768;++pt)xs=(pt&43690)>>1|(pt&21845)<<1,xs=(xs&52428)>>2|(xs&13107)<<2,xs=(xs&61680)>>4|(xs&3855)<<4,yd[pt]=((xs&65280)>>8|(xs&255)<<8)>>1;var xs,pt,tl=(function(n,e,t){for(var i=n.length,s=0,r=new Fa(e);s<i;++s)n[s]&&++r[n[s]-1];var a=new Fa(e);for(s=1;s<e;++s)a[s]=a[s-1]+r[s-1]<<1;var o;if(t){o=new Fa(1<<e);var l=15-e;for(s=0;s<i;++s)if(n[s])for(var c=s<<4|n[s],h=e-n[s],u=a[n[s]-1]++<<h,f=u|(1<<h)-1;u<=f;++u)o[yd[u]>>l]=c}else for(o=new Fa(i),s=0;s<i;++s)n[s]&&(o[s]=yd[a[n[s]-1]++]>>15-n[s]);return o}),nl=new Jn(288);for(pt=0;pt<144;++pt)nl[pt]=8;var pt;for(pt=144;pt<256;++pt)nl[pt]=9;var pt;for(pt=256;pt<280;++pt)nl[pt]=7;var pt;for(pt=280;pt<288;++pt)nl[pt]=8;var pt,Cg=new Jn(32);for(pt=0;pt<32;++pt)Cg[pt]=5;var pt;var h1=tl(nl,9,1);var u1=tl(Cg,5,1),xd=function(n){for(var e=n[0],t=1;t<n.length;++t)n[t]>e&&(e=n[t]);return e},Si=function(n,e,t){var i=e/8|0;return(n[i]|n[i+1]<<8)>>(e&7)&t},vd=function(n,e){var t=e/8|0;return(n[t]|n[t+1]<<8|n[t+2]<<16)>>(e&7)},f1=function(n){return(n+7)/8|0},d1=function(n,e,t){return(e==null||e<0)&&(e=0),(t==null||t>n.length)&&(t=n.length),new Jn(n.subarray(e,t))};var p1=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],wi=function(n,e,t){var i=new Error(e||p1[n]);if(i.code=n,Error.captureStackTrace&&Error.captureStackTrace(i,wi),!t)throw i;return i},m1=function(n,e,t,i){var s=n.length,r=i?i.length:0;if(!s||e.f&&!e.l)return t||new Jn(0);var a=!t,o=a||e.i!=2,l=e.i;a&&(t=new Jn(s*3));var c=function(ze){var ft=t.length;if(ze>ft){var mt=new Jn(Math.max(ft*2,ze));mt.set(t),t=mt}},h=e.f||0,u=e.p||0,f=e.b||0,d=e.l,g=e.d,v=e.m,_=e.n,m=s*8;do{if(!d){h=Si(n,u,1);var w=Si(n,u+1,3);if(u+=3,w)if(w==1)d=h1,g=u1,v=9,_=5;else if(w==2){var S=Si(n,u,31)+257,x=Si(n,u+10,15)+4,b=S+Si(n,u+5,31)+1;u+=14;for(var N=new Jn(b),P=new Jn(19),D=0;D<x;++D)P[o1[D]]=Si(n,u+D*3,7);u+=x*3;for(var k=xd(P),W=(1<<k)-1,L=tl(P,k,1),D=0;D<b;){var $=L[Si(n,u,W)];u+=$&15;var E=$>>4;if(E<16)N[D++]=E;else{var Y=0,V=0;for(E==16?(V=3+Si(n,u,3),u+=2,Y=N[D-1]):E==17?(V=3+Si(n,u,7),u+=3):E==18&&(V=11+Si(n,u,127),u+=7);V--;)N[D++]=Y}}var ie=N.subarray(0,S),X=N.subarray(S);v=xd(ie),_=xd(X),d=tl(ie,v,1),g=tl(X,_,1)}else wi(1);else{var E=f1(u)+4,T=n[E-4]|n[E-3]<<8,R=E+T;if(R>s){l&&wi(0);break}o&&c(f+T),t.set(n.subarray(E,R),f),e.b=f+=T,e.p=u=R*8,e.f=h;continue}if(u>m){l&&wi(0);break}}o&&c(f+131072);for(var ee=(1<<v)-1,se=(1<<_)-1,be=u;;be=u){var Y=d[vd(n,u)&ee],Fe=Y>>4;if(u+=Y&15,u>m){l&&wi(0);break}if(Y||wi(2),Fe<256)t[f++]=Fe;else if(Fe==256){be=u,d=null;break}else{var K=Fe-254;if(Fe>264){var D=Fe-257,he=Sg[D];K=Si(n,u,(1<<he)-1)+Ag[D],u+=he}var Se=g[vd(n,u)&se],Ue=Se>>4;Se||wi(3),u+=Se&15;var X=c1[Ue];if(Ue>3){var he=wg[Ue];X+=vd(n,u)&(1<<he)-1,u+=he}if(u>m){l&&wi(0);break}o&&c(f+131072);var xe=f+K;if(f<X){var qe=r-X,zt=Math.min(X,xe);for(qe+f<0&&wi(3);f<zt;++f)t[f]=i[qe+f]}for(;f<xe;++f)t[f]=t[f-X]}}e.l=d,e.p=be,e.b=f,e.f=h,d&&(h=1,e.m=v,e.d=g,e.n=_)}while(!h);return f!=t.length&&a?d1(t,0,f):t.subarray(0,f)};var g1=new Jn(0);var _1=function(n){(n[0]!=31||n[1]!=139||n[2]!=8)&&wi(6,"invalid gzip data");var e=n[3],t=10;e&4&&(t+=(n[10]|n[11]<<8)+2);for(var i=(e>>3&1)+(e>>4&1);i>0;i-=!n[t++]);return t+(e&2)},x1=function(n){var e=n.length;return(n[e-4]|n[e-3]<<8|n[e-2]<<16|n[e-1]<<24)>>>0};function Pg(n,e){var t=_1(n);return t+8>n.length&&wi(6,"invalid gzip data"),m1(n.subarray(t,-8),{i:2},e&&e.out||new Jn(x1(n)),e&&e.dictionary)}var v1=typeof TextDecoder!="undefined"&&new TextDecoder,y1=0;try{v1.decode(g1,{stream:!0}),y1=1}catch{}var ne=n=>document.getElementById(n),mn=new URLSearchParams(location.search),Zs=matchMedia("(pointer: coarse)").matches||"ontouchstart"in window;(Zs||mn.has("touch"))&&document.body.classList.add("touch");var M1={zoom:1,pitch:49,vol:.8,aim:!1,lefty:!1,quality:"auto",fps:!1,hints:!0,lang:"ar"},kt={...M1};try{Object.assign(kt,JSON.parse(localStorage.getItem("gw3dSet")||"{}"));let n=localStorage.getItem("gw3dLang");n&&!localStorage.getItem("gw3dSet")&&(kt.lang=n)}catch{}mn.get("lang")&&(kt.lang=mn.get("lang"));var n_=()=>{try{localStorage.setItem("gw3dSet",JSON.stringify(kt))}catch{}},Yt=kt.lang==="en"?"en":"ar",C=(n,e)=>Yt==="ar"?n:e,b1={ar:{sub:"\u0633\u0631\u0641\u0627\u064A\u0641\u0644 \u0645\u0641\u062A\u0648\u062D \u0628\u0644\u0627 \u0631\u0627\u0648\u0646\u062F\u0627\u062A: \u062A\u0628\u062F\u0623 \u0628\u0642\u0628\u0636\u062A\u064A\u0643 \u0641\u0642\u0637 \u0642\u0631\u0628 \u062E\u064A\u0645\u0629 \u0645\u0647\u062C\u0648\u0631\u0629. \u0627\u062C\u0645\u0639 \u0645\u0646 \u0627\u0644\u0623\u0634\u062C\u0627\u0631 \u0648\u0627\u0644\u062D\u062C\u0627\u0631\u0629 \u0648\u0627\u0644\u0646\u0628\u0627\u062A\u0627\u062A\u060C \u0627\u0635\u0646\u0639 \u0623\u062F\u0648\u0627\u062A\u0643\u060C \u0627\u0628\u0646\u0650 \u0627\u0644\u0646\u0627\u0631\u060C \u0648\u0643\u0644 \u0644\u064A\u0644\u0629 \u0623\u0635\u0639\u0628 \u0645\u0646 \u0627\u0644\u0644\u064A \u0642\u0628\u0644\u0647\u0627.",howTouch:"\u0627\u0633\u062D\u0628 \u064A\u0633\u0627\u0631\u064B\u0627 \u0644\u0644\u062D\u0631\u0643\u0629 \u0648\u064A\u0645\u064A\u0646\u064B\u0627 \u0644\u0644\u062A\u0635\u0648\u064A\u0628 \u0648\u0627\u0644\u0647\u062C\u0648\u0645. \u0632\u0631 \u0627\u0644\u0625\u062C\u0631\u0627\u0621 \u0644\u0644\u062A\u0641\u062A\u064A\u0634 \u0648\u0627\u0644\u0646\u0627\u0631 \u0648\u0627\u0644\u0648\u0631\u0634\u0629\u060C \u0648\u0627\u0644\u0634\u0646\u0637\u0629 \u0648\u0627\u0644\u0635\u0646\u0627\u0639\u0629 \u0645\u0646 \u0627\u0644\u0623\u0632\u0631\u0627\u0631 \u0641\u0648\u0642.",howDesk:"\u0627\u0644\u062D\u0631\u0643\u0629 (WASD) \xB7 \u0627\u0644\u0645\u0627\u0648\u0633 \u0644\u0644\u062A\u0635\u0648\u064A\u0628 \u0648\u0627\u0644\u0647\u062C\u0648\u0645 \xB7 (E) \u0625\u062C\u0631\u0627\u0621 \xB7 (B) \u0627\u0644\u0634\u0646\u0637\u0629 \xB7 (C) \u0627\u0644\u0635\u0646\u0627\u0639\u0629 \xB7 (1-4) \u0627\u0644\u0623\u0633\u0644\u062D\u0629 \xB7 (H) \u0639\u0644\u0627\u062C \xB7 (F) \u0627\u0644\u0643\u0634\u0627\u0641 \xB7 (Esc) \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A",start:"\u0644\u0639\u0628\u0629 \u062C\u062F\u064A\u062F\u0629",startFirst:"\u0627\u0628\u062F\u0623 \u0627\u0644\u0628\u0642\u0627\u0621",cont:"\u0645\u062A\u0627\u0628\u0639\u0629",loading:"\u062C\u0627\u0631\u064A \u0627\u0644\u062A\u062D\u0645\u064A\u0644...",hp:"\u0627\u0644\u0635\u062D\u0629",day:"\u0627\u0644\u064A\u0648\u0645",noise:"\u0627\u0644\u0636\u062C\u064A\u062C",hunger:"\u062C\u0648\u0639",thirst:"\u0639\u0637\u0634",energy:"\u0637\u0627\u0642\u0629",obj:"\u0627\u0644\u0645\u0647\u0645\u0629",menu:"\u0627\u0644\u0642\u0627\u0626\u0645\u0629",over:"\u0645\u0650\u062A\u0651",again:"\u0627\u0631\u062C\u0639 \u0644\u0644\u0642\u0627\u0639\u062F\u0629",torch:"\u0627\u0644\u0643\u0634\u0627\u0641",custom:"\u062A\u062E\u0635\u064A\u0635 \u0627\u0644\u0634\u062E\u0635\u064A\u0629",settings:"\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A",phase:{dawn:"\u0627\u0644\u0641\u062C\u0631",day:"\u0627\u0644\u0646\u0647\u0627\u0631",dusk:"\u0627\u0644\u063A\u0631\u0648\u0628",night:"\u0627\u0644\u0644\u064A\u0644"},phaseMsg:{dawn:"\u0637\u0644\u0639 \u0627\u0644\u0641\u062C\u0631... \u0623\u062E\u0641 \u0627\u0644\u062E\u0637\u0631",day:"\u0627\u0644\u0646\u0647\u0627\u0631. \u0648\u0642\u062A \u0627\u0644\u062C\u0645\u0639 \u0648\u0627\u0644\u062A\u0641\u062A\u064A\u0634",dusk:"\u0627\u0644\u063A\u0631\u0648\u0628 \u0642\u0631\u0628. \u0627\u0631\u062C\u0639 \u0644\u0644\u0642\u0627\u0639\u062F\u0629",night:"\u0627\u0644\u0644\u064A\u0644 \u0646\u0632\u0644. \u0627\u0644\u0632\u0648\u0645\u0628\u064A \u064A\u0637\u0644\u0639\u0648\u0646 \u0645\u0646 \u0627\u0644\u0642\u0628\u0648\u0631"},stats:{days:"\u064A\u0648\u0645",hours:"\u0633\u0627\u0639\u0629",kills:"\u0632\u0648\u0645\u0628\u064A",loot:"\u062A\u0641\u062A\u064A\u0634",best:"\u0623\u0641\u0636\u0644 \u0628\u0642\u0627\u0621",deaths:"\u0645\u0631\u0627\u062A \u0627\u0644\u0645\u0648\u062A"},broke:n=>`\u0627\u0646\u0643\u0633\u0631: ${n}!`,jam:"\u062A\u0639\u0637\u0651\u0644 \u0627\u0644\u0633\u0644\u0627\u062D!",noAmmo:"\u0645\u0627 \u0639\u0646\u062F\u0643 \u0630\u062E\u064A\u0631\u0629",horde:"\u0642\u0637\u064A\u0639 \u0642\u0627\u062F\u0645! \u0627\u062A\u062C\u0647 \u0644\u0644\u0623\u0645\u0627\u0646",w:{fists:"\u0642\u0628\u0636\u062A\u064A\u0646",stick:"\u0639\u0635\u0627",spear:"\u0631\u0645\u062D",bat:"\u0645\u0636\u0631\u0628 \u0645\u0633\u0627\u0645\u064A\u0631",machete:"\u0633\u0627\u0637\u0648\u0631",pistol:"\u0645\u0633\u062F\u0633",axe:"\u0641\u0623\u0633",katana:"\u0643\u0627\u062A\u0627\u0646\u0627",shotgun:"\u0634\u0648\u062A\u0642\u0646",rifle:"\u0631\u0634\u0627\u0634",stone_axe:"\u0641\u0623\u0633 \u062D\u062C\u0631\u064A",stone_pick:"\u0645\u0639\u0648\u0644 \u062D\u062C\u0631\u064A",knife:"\u0633\u0643\u064A\u0646 \u0635\u0648\u0651\u0627\u0646",pickaxe:"\u0645\u0639\u0648\u0644 \u062D\u062F\u064A\u062F"}},en:{sub:"Open-ended survival with no rounds: you start with bare fists beside a ruined tent. Gather from trees, rocks and plants, craft your tools, build the fire. Every night is harder than the last.",howTouch:"Drag left to move, right to aim and attack. The action button searches, tends the fire and uses stations. Bag and crafting are the buttons on top.",howDesk:"WASD move \xB7 mouse aim and attack \xB7 E action \xB7 B bag \xB7 C craft \xB7 1-4 weapons \xB7 H heal \xB7 F flashlight \xB7 Esc settings",start:"New game",startFirst:"Start surviving",cont:"Continue",loading:"Loading...",hp:"Health",day:"Day",noise:"Noise",hunger:"Food",thirst:"Water",energy:"Rest",obj:"Goal",menu:"Menu",over:"You died",again:"Back to camp",torch:"Light",custom:"Customize",settings:"Settings",phase:{dawn:"Dawn",day:"Day",dusk:"Dusk",night:"Night"},phaseMsg:{dawn:"Dawn breaks... the danger fades",day:"Daytime. Time to scavenge",dusk:"Dusk is near. Head back to camp",night:"Night falls. The dead rise from their graves"},stats:{days:"days",hours:"hours",kills:"zombies",loot:"searches",best:"Best survival",deaths:"deaths"},broke:n=>`${n} broke!`,jam:"Weapon jammed!",noAmmo:"Out of ammo",horde:"A horde is coming! Find cover",w:{fists:"Fists",stick:"Stick",spear:"Spear",bat:"Nail bat",machete:"Machete",pistol:"Pistol",axe:"Axe",katana:"Katana",shotgun:"Shotgun",rifle:"Rifle",stone_axe:"Stone axe",stone_pick:"Stone pick",knife:"Flint knife",pickaxe:"Pickaxe"}}},vn=()=>b1[Yt];function i_(n){return function(){n|=0,n=n+1831565813|0;let e=Math.imul(n^n>>>15,1|n);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Qt=(n,e,t)=>Math.max(e,Math.min(t,n)),Fn=(n,e,t)=>n+(e-n)*t,Ig=(n,e,t)=>{let i=Qt((t-n)/(e-n),0,1);return i*i*(3-2*i)};function hl(n,e){let t=e-n;for(;t>Math.PI;)t-=Math.PI*2;for(;t<-Math.PI;)t+=Math.PI*2;return t}var ep=new F(0,1,0),Ei=34,Zh=(n,e,t=0)=>{let i=Math.hypot(n,e),s=Ei-t;return i>s?[n*s/i,e*s/i]:[n,e]},tp=n=>n[Math.floor(Math.random()*n.length)],ln=(n,e)=>n+Math.random()*(e-n),Od=(n,e)=>Math.floor(ln(n,e+1)),Ke=null,Ai=null,Ci=null,Kh=!1,zh=null,Zi={},Lg={},Md={};function Rn(){let n=window.AudioContext||window.webkitAudioContext;if(!Ke&&n)try{Ke=new n,Ai=Ke.createGain(),Ai.gain.value=kt.vol,Ai.connect(Ke.destination),S1()}catch{Ke=null,Ai=null}Ke&&Ke.state==="suspended"&&Ke.resume()}async function S1(){try{let n=await fetch("audio/manifest.json");if(!n.ok)throw new Error(n.status);Ci=await n.json()}catch{try{let e=await fetch("audio/pack.json");if(!e.ok)throw new Error(e.status);zh=await e.json(),Ci=zh.manifest}catch{Kh=!0;return}}for(let n of["step_grass","step_dirt","swing_whoosh","punch","hit_flesh","pick_branch","pick_stone","rustle_plants","loot_pickup","ui_click","zombie_groan","zombie_alert","amb_wind_day","amb_birds_day","amb_night","fire_crackle_loop"])Gh(n);setTimeout(()=>{for(let n of Object.keys(Ci))Gh(n)},2500)}var Hh=[],bd=0;function Gh(n,e){let t=Ci&&Ci[n];!t||Zi[n]||(Zi[n]=[],t.files.forEach((i,s)=>e&&s<2?Hh.unshift([n,s,i]):Hh.push([n,s,i])),s_())}function s_(){for(;bd<3&&Hh.length;){let[n,e,t]=Hh.shift();bd++,(zh?Promise.resolve(Uint8Array.from(atob(zh.files[t]||""),i=>i.charCodeAt(0)).buffer):fetch("audio/"+t).then(i=>i.arrayBuffer())).then(i=>new Promise((s,r)=>Ke.decodeAudioData(i,s,r))).then(i=>{Zi[n][e]=i}).catch(()=>{}).finally(()=>{bd--,setTimeout(s_,15)})}}function We(n,e={}){if(!Ke||Ke.state!=="running"||!Ci)return!1;let t=Ci[n];if(!t)return!1;Zi[n]||Gh(n,!0);let i=Ke.currentTime;if(e.cd&&Md[n]&&i-Md[n]<e.cd)return!0;let s=Zi[n].filter(Boolean);if(!s.length)return!0;let r=Math.floor(Math.random()*s.length);s.length>1&&r===Lg[n]&&(r=(r+1)%s.length),Lg[n]=r,Md[n]=i;let a=(t.gain||.5)*(e.vol==null?1:e.vol),o=0;if(e.x!=null&&B){let h=e.x-B.x,u=e.z-B.z,f=Math.hypot(h,u),d=e.far||26;if(f>d)return!0;a*=Math.pow(1-f/d,1.6),o=Qt(h/12,-.8,.8)}let l=Ke.createBufferSource();l.buffer=s[r],l.playbackRate.value=(e.rate||1)*(1+(Math.random()*2-1)*(t.pitch||0));let c=Ke.createGain();if(c.gain.value=a,l.connect(c),o&&Ke.createStereoPanner){let h=Ke.createStereoPanner();h.pan.value=o,c.connect(h),h.connect(Ai)}else c.connect(Ai);return l.start(i+(e.delay||0)),!0}var Bd={};function Th(n,e){if(!Ke||Ke.state!=="running"||!Ci||!Ci[n])return;let t=Bd[n];if(!t){Zi[n]||Gh(n);let i=Zi[n]&&Zi[n][0];if(!i||e<.002)return;let s=Ke.createBufferSource();s.buffer=i,s.loop=!0;let r=Ke.createGain();r.gain.value=0,s.connect(r),r.connect(Ai),s.start(),t=Bd[n]={s,g:r}}t.g.gain.setTargetAtTime(e*(Ci[n].gain||.3),Ke.currentTime,.6)}function w1(n){if(!Ke||!Ci||!B)return;let e=p.clockH,t=e>6&&e<18.5,i=e>19.5||e<4.5,s=p.running&&!p.over&&!p.paused,r=s?1:.35,a=p.sleep?.3:1;Th("amb_wind_day",r*a*(i?.55:.9)),Th("amb_birds_day",r*a*(t?.7:0)),Th("amb_night",r*a*(i?1:e>18.5||e<5.5?.4:0));let o=Math.hypot(B.x,B.z);if(Th("fire_crackle_loop",s&&p.base.fireB&&p.base.fire>0?Math.pow(Math.max(0,1-o/16),1.5)*1.3:0),p.voiceT=(p.voiceT||2)-n,s&&p.voiceT<=0){p.voiceT=ln(1.6,4.2);let l=xt.filter(c=>c.state!=="dead"&&c.state!=="rising"&&Math.hypot(c.x-B.x,c.z-B.z)<20);if(l.length){let c=tp(l);We(c.state==="chase"?"zombie_growl":"zombie_groan",{x:c.x,z:c.z,rate:c.type==="brute"?.82:c.type==="runner"?1.12:1})}}}function T1(n,e){return Math.hypot(n-13,e+7)<3.4?"step_water":Math.hypot(n,e)<7.5||Math.hypot(n-13,e+7)<5.6?"step_dirt":"step_grass"}function At(n,e,t,i,s="lowpass"){if(!Ke||Ke.state!=="running"||!Kh)return;let r=Math.floor(Ke.sampleRate*n),a=Ke.createBuffer(1,r,Ke.sampleRate),o=a.getChannelData(0);for(let u=0;u<r;u++)o[u]=(Math.random()*2-1)*(1-u/r);let l=Ke.createBufferSource();l.buffer=a;let c=Ke.createBiquadFilter();c.type=s,c.frequency.setValueAtTime(e,Ke.currentTime),c.frequency.exponentialRampToValueAtTime(Math.max(40,t),Ke.currentTime+n);let h=Ke.createGain();h.gain.value=i,l.connect(c),c.connect(h),h.connect(Ai),l.start()}function pn(n,e,t,i,s="sawtooth"){if(!Ke||Ke.state!=="running"||!Kh)return;let r=Ke.createOscillator();r.type=s,r.frequency.setValueAtTime(e,Ke.currentTime),r.frequency.exponentialRampToValueAtTime(Math.max(30,t),Ke.currentTime+n);let a=Ke.createGain();a.gain.setValueAtTime(i,Ke.currentTime),a.gain.exponentialRampToValueAtTime(.001,Ke.currentTime+n),r.connect(a),a.connect(Ai),r.start(),r.stop(Ke.currentTime+n)}var r_={pistol:()=>At(.07,2400,500,.16),rifle:()=>{At(.1,1900,300,.22),pn(.08,130,60,.07,"square")},shotgun:()=>{At(.24,1500,110,.34),pn(.12,90,45,.1,"square")},hit:()=>At(.05,900,400,.1,"bandpass"),thud:()=>{At(.09,520,140,.2)},swing:()=>At(.12,3200,700,.07,"bandpass"),die:()=>pn(.35,150,45,.1),boom:()=>At(.7,900,60,.45),hurt:()=>pn(.16,240,110,.1,"square"),pick:()=>{pn(.1,520,900,.06,"triangle")},open:()=>At(.2,650,180,.12,"bandpass"),click:()=>At(.03,3200,2200,.08,"highpass"),snap:()=>{At(.25,2600,500,.2,"bandpass"),pn(.3,210,60,.1,"square")},heal:()=>pn(.45,330,660,.07,"sine"),horn:()=>{pn(1.4,110,88,.12,"sawtooth"),pn(1.4,165,130,.06,"sawtooth")},growl:()=>pn(.3,95,62,.05,"sawtooth"),tick:()=>At(.04,1800,900,.05,"bandpass"),dawn:()=>{pn(.9,392,523,.05,"sine")},dusk:()=>{pn(.9,330,247,.05,"sine")},craft:()=>{At(.06,1800,700,.14,"bandpass"),setTimeout(()=>At(.05,2200,900,.12,"bandpass"),90)},eat:()=>{At(.08,900,500,.08,"bandpass")},drink:()=>{pn(.18,420,300,.05,"sine")},build:()=>{At(.12,700,200,.2),setTimeout(()=>At(.1,600,180,.18),120)},crash:()=>{At(.7,700,60,.4),pn(.5,90,40,.08,"square")},rustle:()=>At(.16,3800,1500,.06,"bandpass"),dig:()=>At(.14,700,220,.12),mine:()=>{At(.06,2400,900,.14,"bandpass"),pn(.08,780,520,.05,"triangle")},chop:()=>{At(.1,600,150,.2),pn(.06,160,90,.08,"square")},splash:()=>At(.3,1800,500,.1,"bandpass"),clank:()=>{pn(.09,640,380,.07,"square"),At(.05,3e3,1200,.08,"bandpass")},step:()=>At(.05,500,200,.03),ignite:()=>{At(.3,3e3,700,.1,"bandpass"),pn(.4,220,330,.05,"sine")}},Le={...r_},E1={pistol:["gunshot_pistol"],rifle:["gunshot_rifle"],shotgun:["gunshot_shotgun"],hit:(n,e)=>{We("hit_flesh",{x:n,z:e}),Math.random()<.35&&We("zombie_hurt",{x:n,z:e,delay:.05,cd:.4})},thud:(n,e)=>We(Vh().id==="fists"?"punch":"hit_flesh",{x:n,z:e}),swing:()=>{let n=Vh().id;We(n==="knife"?"swing_knife":"swing_whoosh",{rate:n==="fists"?1.25:Pt[n]&&Pt[n].rate>.55?.85:1,vol:n==="fists"?.6:1})},die:(n,e)=>We("zombie_death",{x:n,z:e}),pdie:()=>We("player_death"),boom:(n,e)=>We("explosion",{x:n,z:e,far:60}),hurt:()=>We("player_hurt",{cd:.25}),pick:()=>We("loot_pickup",{cd:.08}),open:()=>We("crate_open"),click:()=>We("ui_click",{vol:.7}),snap:()=>We("weapon_break"),heal:()=>We("bandage_rip"),horn:()=>{We("distant_howl",{vol:1.4}),We("zombie_alert",{delay:.6,vol:.8}),We("zombie_growl",{delay:1.3,vol:.7})},growl:(n,e)=>We("zombie_alert",{x:n,z:e,cd:.5}),tick:()=>We("drawer_rummage",{cd:1.1,vol:.8}),dawn:()=>We("ui_confirm",{vol:.6}),dusk:()=>We("distant_howl",{vol:.9}),craft:()=>{We("craft_generic"),We("hammer_nail",{delay:.18,vol:.6})},eat:()=>We("eat_crunch"),drink:()=>We("drink_gulp"),build:()=>{We("build_place"),We("hammer_nail",{delay:.25}),We("hammer_nail",{delay:.55,vol:.8})},crash:(n,e)=>{We("branch_crack",{x:n,z:e}),We("tree_fall",{x:n,z:e,delay:.25})},rustle:(n,e)=>We("rustle_plants",{x:n,z:e}),dig:(n,e)=>We("dig",{x:n,z:e}),mine:(n,e)=>We("mine_stone",{x:n,z:e}),chop:(n,e)=>We("chop_wood",{x:n,z:e}),splash:(n,e)=>We("splash",{x:n,z:e}),clank:(n,e)=>We("clank_scrap",{x:n,z:e}),pickwood:()=>We("pick_branch"),pickstone:()=>We("pick_stone"),pour:()=>We("water_pour"),step:(n,e,t)=>We(T1(n,e),{vol:t?.9:.6,rate:t?1.08:1}),ignite:()=>{We("match_strike"),We("fire_ignite",{delay:.35})},alert:(n,e)=>We("zombie_alert",{x:n,z:e,cd:.6}),zattack:(n,e)=>We("zombie_attack",{x:n,z:e,cd:.3}),rise:(n,e)=>We("zombie_crawl_rise",{x:n,z:e}),reload:()=>We("gun_reload"),empty:()=>We("gun_click"),door:()=>We("door_open"),chest:()=>We("chest_open")};for(let[n,e]of Object.entries(E1)){let t=r_[n];Le[n]=(...i)=>{if(!(!Ke||Ke.state!=="running")){if(Kh){t&&t(...i);return}typeof e=="function"?e(...i):We(e[0],{x:i[0],z:i[1]})}}}var np=ne("c"),gn=new vh({canvas:np,antialias:!Zs,powerPreference:"high-performance"}),ws=Math.min(window.devicePixelRatio||1,Zs?2:1.5);mn.has("pr")&&(ws=parseFloat(mn.get("pr")));gn.setPixelRatio(ws);gn.shadowMap.enabled=!mn.has("noshadow");gn.shadowMap.type=Tc;gn.toneMapping=zo;gn.toneMappingExposure=1.2;var He=new _o;He.background=new we(725532);He.fog=new go(725532,.016);var jt=new nn(48,1,.5,240),Dh=new Do(8360900,2829107,1);He.add(Dh);var fi=new yr(11123967,1.5);fi.castShadow=gn.shadowMap.enabled;fi.shadow.mapSize.set(Zs?1024:2048,Zs?1024:2048);var $a=fi.shadow.camera;$a.left=-30;$a.right=30;$a.top=30;$a.bottom=-30;$a.near=1;$a.far=110;fi.shadow.bias=-6e-4;fi.shadow.normalBias=.04;He.add(fi,fi.target);var a_=new F(-14,34,12),Eh=[725532,.016,8360900,2829107,1,11123967,1.5,1.25,1],Ah=[[0,...Eh],[5,...Eh],[6,4868712,.015,11120336,4865852,1.45,16760982,1.9,1.25,.6],[7.5,9086648,.011,13623536,5591103,1.85,16773328,2.5,1.2,.1],[12,9679044,.009,13623536,5591103,1.7,16774884,2.4,1.15,0],[16.5,9679044,.009,13623536,5591103,1.65,16774884,2.3,1.15,0],[18,13206106,.012,14726298,4864566,1.6,16754016,2.3,1.25,.3],[19.5,2761792,.015,8023982,3287098,1.2,10132184,1.5,1.25,.75],[20.5,...Eh],[24,...Eh]].map(n=>({h:n[0],bg:new we(n[1]),fog:n[2],hs:new we(n[3]),hg:new we(n[4]),hi:n[5],sc:new we(n[6]),si:n[7],ex:n[8],dark:n[9]})),Xs={dark:1,bg:new we,hs:new we,hg:new we,sc:new we};function fl(n){let e=0;for(;e<Ah.length-2&&n>=Ah[e+1].h;)e++;let t=Ah[e],i=Ah[e+1],s=Qt((n-t.h)/(i.h-t.h),0,1),r=s*s*(3-2*s);Xs.bg.copy(t.bg).lerp(i.bg,r),He.background.copy(Xs.bg),He.fog.color.copy(Xs.bg),He.fog.density=Fn(t.fog,i.fog,r),Dh.color.copy(t.hs).lerp(i.hs,r),Dh.groundColor.copy(t.hg).lerp(i.hg,r),Dh.intensity=Fn(t.hi,i.hi,r),fi.color.copy(t.sc).lerp(i.sc,r),fi.intensity=Fn(t.si,i.si,r),gn.toneMappingExposure=Fn(t.ex,i.ex,r),Xs.dark=Fn(t.dark,i.dark,r);let a=n>=6&&n<18?(n-6)/12*Math.PI:(n+6)%24/12*Math.PI;a_.set(-Math.cos(a)*26,14+Math.sin(a)*22,12)}var dl=n=>n>=20||n<5?"night":n<7?"dawn":n<18?"day":"dusk",Ba=[];for(let n=0;n<3;n++){let e=new ps(16762488,0,15,1.6);He.add(e),Ba.push(e)}var ip=new ps(16747068,0,17,1.7);ip.position.set(0,1.2,0);He.add(ip);function A1(){let e=document.createElement("canvas");e.width=e.height=256;let t=e.getContext("2d");t.fillStyle="#3b4a35",t.fillRect(0,0,256,256);let i=i_(7);for(let r=0;r<3200;r++){let a=i()*256,o=i()*256,l=i();t.fillStyle=l<.45?`rgba(22,32,20,${.22+i()*.3})`:l<.8?`rgba(84,104,66,${.16+i()*.25})`:`rgba(98,80,56,${.14+i()*.2})`,t.fillRect(a,o,1+i()*3,1+i()*4)}let s=new ks(e);return s.wrapS=s.wrapT=Ui,s.repeat.set(56,56),s.colorSpace=Dt,s.anisotropy=4,s}var sp=new rt(new Fi(230,230),new Nn({map:A1(),roughness:1,metalness:0}));sp.rotation.x=-Math.PI/2;sp.receiveShadow=!0;He.add(sp);function rp(n,e){let t=document.createElement("canvas");t.width=t.height=128;let i=t.getContext("2d"),s=i.createRadialGradient(64,64,4,64,64,64);s.addColorStop(0,n),s.addColorStop(1,e),i.fillStyle=s,i.fillRect(0,0,128,128);let r=new ks(t);return r.colorSpace=Dt,r}var ap=new rt(new Fi(24,24),new Gt({map:rp("rgba(78,62,44,.9)","rgba(78,62,44,0)"),transparent:!0,depthWrite:!1}));ap.rotation.x=-Math.PI/2;ap.position.y=.015;He.add(ap);var R1=rp("rgba(0,0,0,.55)","rgba(0,0,0,0)"),o_=new Gt({map:R1,transparent:!0,depthWrite:!1,fog:!1}),l_=new Fi(1,1).rotateX(-Math.PI/2),Ii=new Nn({vertexColors:!0,roughness:.82,metalness:.05}),pl=new Gt({vertexColors:!0,toneMapped:!1,fog:!0}),Uh={uP:{value:new F},uC:{value:new F},uOn:{value:0}};Ii.onBeforeCompile=n=>{Object.assign(n.uniforms,Uh),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vGwW;`).replace("#include <project_vertex>",`#include <project_vertex>
vec4 gwW = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
gwW = instanceMatrix * gwW;
#endif
vGwW = (modelMatrix * gwW).xyz;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vGwW; uniform vec3 uP; uniform vec3 uC; uniform float uOn;`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
  if (uOn > 0.5 && vGwW.y > 0.75) {
    vec3 ab = uP - uC; float t = clamp(dot(vGwW - uC, ab) / dot(ab, ab), 0.0, 1.0);
    if (t < 0.97) {
      float d = length(vGwW - (uC + ab * t)); float a = 1.0 - smoothstep(1.5, 2.3, d); // clear core, thin dithered rim
      vec2 q = mod(floor(gl_FragCoord.xy), 4.0); int ix = int(q.x) + int(q.y) * 4;
      float bay[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
      if (a > (bay[ix] + 0.5) / 16.0) discard;
    }
  }`)};Ii.customProgramCacheKey=()=>"gw-see";var C1=n=>n.emissive&&n.emissive.r+n.emissive.g+n.emissive.b>.01;function kd(n,e){let t=n.attributes.position.count,i=new Float32Array(t*3);for(let s=0;s<t;s++)i[s*3]=e.r,i[s*3+1]=e.g,i[s*3+2]=e.b;n.setAttribute("color",new $t(i,3))}function c_(n,e,t){var r;let i=[],s=[];for(let a of n){let o=a.geometry.clone(),l=null,c=o.attributes.color;if(c){l=new Float32Array(c.count*3);for(let u=0;u<c.count;u++)l[u*3]=c.getX(u),l[u*3+1]=c.getY(u),l[u*3+2]=c.getZ(u)}for(let u of Object.keys(o.attributes))u!=="position"&&u!=="normal"&&o.deleteAttribute(u);o.applyMatrix4(e(a));let h=a.material;if(C1(h))kd(o,h.emissive.clone().multiplyScalar((r=h.emissiveIntensity)!=null?r:1)),s.push(o);else if(l){if(t){let u=new we;for(let f=0;f<l.length;f+=3)u.setRGB(l[f],l[f+1],l[f+2]),t(h.name,u),l[f]=u.r,l[f+1]=u.g,l[f+2]=u.b}o.setAttribute("color",new $t(l,3)),i.push(o)}else{let u=h.color.clone();t&&t(h.name,u),kd(o,u),i.push(o)}}return{lit:i.length?Da(i,!1):null,glow:s.length?Da(s,!1):null}}function h_(n,{tint:e=null,cast:t=!1}={}){let i=new Map;n.updateMatrixWorld(!0),n.traverse(s=>{s.isMesh&&(i.has(s.parent)||i.set(s.parent,[]),i.get(s.parent).push(s))});for(let[s,r]of i){let{lit:a,glow:o}=c_(r,l=>(l.updateMatrix(),l.matrix),e);for(let l of r)s.remove(l);if(a){let l=new rt(a,Ii);l.castShadow=t,s.add(l)}if(o){let l=new rt(o,pl);s.add(l)}}return n}var Dr=!1,ke={zombie:null,player:null,props:{},lamps:[]},P1={Prop_Tombstone:[[0,0,.5]],Prop_Obelisk:[[0,0,.5]],Prop_Urn:[[0,0,.45]],Prop_Ledger:[[0,.7,.5],[0,-.3,.5]],Prop_TombstoneBroken:[[0,0,.5]],Prop_DeadTree:[[0,0,.34]],Prop_Crate:[[0,0,.62]],Prop_Barrel:[[0,0,.38]],Prop_BarrelToxic:[[0,0,.38]],Prop_Car:[[0,-1.35,1.05],[0,0,1.05],[0,1.35,1.05]],Prop_Lamp:[[0,0,.2]],Prop_Rock1:[[0,0,.8]],Prop_Rock2:[[0,0,.5]],Prop_Fence:[[-.9,0,.35],[0,0,.35],[.9,0,.35]],Prop_Crypt:[[-1.15,-.8,1],[0,-.8,1],[1.15,-.8,1],[-1.15,.8,1],[0,.8,1],[1.15,.8,1]],Prop_Workbench:[[-.5,0,.55],[.5,0,.55]],Prop_Campfire:[[0,0,.55]],Prop_Tent:[[-.7,0,.8],[.7,0,.8],[0,0,.8]],Prop_Sandbags:[[-.75,0,.35],[0,0,.35],[.75,0,.35]],Prop_SupplyBox:[[0,0,.6]],Prop_Duffel:[[0,0,.45]],Prop_Chest:[[0,0,.55]],Prop_Flame:[]},Ng=[null,(n,e)=>{(n==="z_shirt"||n==="z_shirt2")&&e.offsetHSL(.45,.05,-.02),(n==="z_skin"||n==="z_skin2")&&e.offsetHSL(.02,-.12,.05)},(n,e)=>{(n==="z_shirt"||n==="z_shirt2")&&e.offsetHSL(.18,.05,.03),(n==="z_skin"||n==="z_skin2")&&e.offsetHSL(-.03,-.18,.08)},(n,e)=>{(n==="z_skin"||n==="z_skin2")&&e.offsetHSL(-.1,.1,-.06),n==="z_shirt"&&e.offsetHSL(-.04,-.1,-.08)}],zd=[],I1=["nature","buildings","objects","vehicles"];function Sd(n,e,t){n.updateMatrixWorld(!0);let i=0;for(let s of n.children){if(!/^(Prop_|W_)/.test(s.name))continue;let r=new Be().copy(s.matrixWorld).invert(),a=[];s.traverse(d=>{d.isMesh&&a.push(d)});let{lit:o,glow:l}=c_(a,d=>new Be().multiplyMatrices(r,d.matrixWorld)),c=e&&e.models&&e.models[s.name],h=c?(c.collider||[]).map(([d,g,v])=>[d,-g,v]):P1[s.name]||[],u={name:s.name,lit:o,glow:l,colliders:h,meta:c||{},tags:c&&c.tags||[],pack:t},f=s.getObjectByName("Lamp_Light");f&&(u.lamp=f.position.clone()),ke.props[s.name]=u,i++}return i}async function L1(){let n=new bh,e=null,t=m=>m&&m.byteLength>12&&new Uint8Array(m,0,4).join()==="103,108,84,70",i=m=>{if(!m||m.byteLength<4)return m;let w=new Uint8Array(m,0,2);if(w[0]!==31||w[1]!==139)return m;let E=Pg(new Uint8Array(m));return E.buffer.slice(E.byteOffset,E.byteOffset+E.byteLength)},s=async()=>{if(!e)try{e=await(await fetch("models/models.json")).json()}catch{e={}}return e},r=0,a=10,o=()=>{r++;let m=ne("btnStart");m&&!Dr&&(m.textContent=`${vn().loading} ${Math.min(99,Math.round(r/a*100))}%`)},l=async(m,w=!1)=>{let E=null;setTimeout(o,0);try{let T=await fetch(`models/${m}.glz`);T.ok&&(E=i(await T.arrayBuffer()))}catch{}if(!t(E))try{let T=await fetch(`models/${m}.glb`);T.ok&&(E=await T.arrayBuffer())}catch{}if(!t(E)){let T=await s();if(!T[m]){if(w)return null;throw new Error("missing model "+m)}let R=atob(T[m]),S=new Uint8Array(R.length);for(let x=0;x<R.length;x++)S[x]=R.charCodeAt(x);E=i(S.buffer)}return new Promise((T,R)=>n.parse(E,"",T,R))},c=async m=>{try{let E=await fetch(`models/${m}.json`);if(E.ok)return await E.json()}catch{}let w=await s();return w._meta&&w._meta[m]||null},h=await Promise.all(["zombie","player","props"].map(m=>l(m,!0))),[u,f,d]=h;d&&Sd(d.scene,null,"legacy");for(let m of I1){let w=await l(m,!0);w&&Sd(w.scene,await c(m),m)}let g=await l("weapons",!0);g&&(ke.weaponMeta=await c("weapons"),Sd(g.scene,ke.weaponMeta,"weapons"));let v=await l("zombies",!0),_=await l("hero",!0);if(ke.zmeta=v?await c("zombies"):null,ke.hmeta=_?await c("hero"):null,v)Lw(v);else if(u){ke.zombieClips=u.animations;for(let m=0;m<Ng.length;m++)zd.push(h_(u.scene.clone(!0),{tint:Ng[m]}))}_?bw(_):f&&(ke.playerClips=f.animations,ke.playerSrc=f.scene,ke.playerProto=yp()),Dr=!0}var N1=[],Hd=new Map,$s=6,u_=(n,e)=>n*1e3+e;function qa(n){N1.push(n);let e=Math.floor((n.x-n.r)/$s),t=Math.floor((n.x+n.r)/$s),i=Math.floor((n.z-n.r)/$s),s=Math.floor((n.z+n.r)/$s);for(let r=e;r<=t;r++)for(let a=i;a<=s;a++){let o=u_(r,a),l=Hd.get(o);l||Hd.set(o,l=[]),l.push(n)}}function Jh(n,e,t,i){let s=Math.floor((n-t)/$s),r=Math.floor((n+t)/$s),a=Math.floor((e-t)/$s),o=Math.floor((e+t)/$s);for(let l=s;l<=r;l++)for(let c=a;c<=o;c++){let h=Hd.get(u_(l,c));if(h)for(let u of h)i(u)}}function op(n,e){Jh(n.x,n.z,e+1.2,s=>{if(s.dead)return;let r=n.x-s.x,a=n.z-s.z,o=e+s.r,l=r*r+a*a;if(l<o*o&&l>1e-8){let c=Math.sqrt(l),h=(o-c)/c;n.x+=r*h,n.z+=a*h}});let t=Math.hypot(n.x,n.z),i=Ei-.4;t>i&&(n.x*=i/t,n.z*=i/t)}var f_=[],ml=[],Ss=i_(1337),Ut=(n,e)=>n+Ss()*(e-n),Br=[],Gd=(n,e,t)=>{for(let i of Br)if(Math.hypot(i.x-n,i.z-e)<i.r+t)return!1;return!0},d_=new Xt,Yi=new F,Vd=new F,Dg=22,Wd=new Map,D1=[];function U1(n,e){let t=Math.floor(n/Dg),i=Math.floor(e/Dg),s=t*1e3+i,r=Wd.get(s);return r||Wd.set(s,r={parts:[],group:null,dirty:!0}),r}var wd=new Be;function F1(n){n.group&&(He.remove(n.group),n.group.traverse(s=>{s.isMesh&&s.geometry&&s.geometry.dispose()}),n.group=null);let e=[],t=[];for(let s of n.parts){if(!s.on)continue;let r=ke.props[s.type];r&&(wd.compose(Yi.set(s.x,0,s.z),d_.setFromAxisAngle(ep,s.yaw),Vd.set(s.scale,s.scale,s.scale)),r.lit&&e.push(r.lit.clone().applyMatrix4(wd)),r.glow&&t.push(r.glow.clone().applyMatrix4(wd)))}let i=new yt;if(e.length){let s=new rt(Da(e,!1),Ii);s.castShadow=!0,s.receiveShadow=!0,s.geometry.computeBoundingSphere(),i.add(s)}if(t.length){let s=new rt(Da(t,!1),pl);s.geometry.computeBoundingSphere(),i.add(s)}for(let s of[...e,...t])s.dispose();He.add(i),n.group=i,n.dirty=!1}function O1(){for(let n of Wd.values())n.dirty&&F1(n)}function B1(n){let e=ke.props[n.type];if(n.cols=[],!e||n.noCol)return;let t=Math.cos(n.yaw),i=Math.sin(n.yaw);for(let[s,r,a]of e.colliders){let o={x:n.x+(s*t+r*i)*n.scale,z:n.z+(-s*i+r*t)*n.scale,r:a*n.scale,kind:n.type};qa(o),n.cols.push(o)}}function vs(n,e,t,i=0,s=1,{collide:r=!0,spacing:a=0}={}){let o=ke.props[n];if(!o)return null;let l=U1(e,t),c={type:n,x:e,z:t,yaw:i,scale:s,on:!0,cols:[],ch:l,noCol:!r};return l.parts.push(c),l.dirty=!0,D1.push(c),r&&B1(c),a&&Br.push({x:e,z:t,r:a}),o.lamp&&f_.push(new F(e+(o.lamp.x*Math.cos(i)+o.lamp.z*Math.sin(i))*s,o.lamp.y*s,t+(-o.lamp.x*Math.sin(i)+o.lamp.z*Math.cos(i))*s)),c}function Ya(n){let e=ke.props[n],t=new yt;if(!e)return t;if(e.lit){let i=new rt(e.lit,Ii);i.castShadow=!0,i.receiveShadow=!0,t.add(i)}return e.glow&&t.add(new rt(e.glow,pl)),t}function k1(n,e){let t=Ya(ka(["Prop_Barrel_Toxic","Prop_BarrelToxic"]));t.position.set(n,0,e),He.add(t);let i={x:n,z:e,r:.4,kind:"barrel",hp:3,obj:t,dead:!1};qa(i),ml.push(i),Br.push({x:n,z:e,r:1.1})}var kr=parseFloat(mn.get("daylen"))||600,Lr=mn.has("hour")?parseFloat(mn.get("hour")):7.5,tt={hungerH:1.7,thirstH:3.3,energyH:1.3,sleepGain:12,sleepHp:3.5,sleepSpeed:1.3,sleepDrain:.6,starve:.25,dehydrate:.35,exhaust:.1,fuelPerWood:3,fuelMax:12,fireHeal:.7,respawnH:30,nodeRespawnH:48,corpseH:24,repairLoss:.06,repairFloor:.45,bagBase:8,bagUp:4,waterRefillH:8,waterMax:3,autosave:8},XR=24/kr,En={wood:{ar:"\u062D\u0637\u0628",en:"Wood",st:10,col:"#b9824a"},stone:{ar:"\u062D\u062C\u0631",en:"Stone",st:10,col:"#9a9a96"},flint:{ar:"\u0635\u0648\u0651\u0627\u0646",en:"Flint",st:6,col:"#6e7782"},fiber:{ar:"\u0623\u0644\u064A\u0627\u0641 \u0646\u0628\u0627\u062A\u064A\u0629",en:"Plant fibre",st:12,col:"#a9b86a"},rope:{ar:"\u062D\u0628\u0644",en:"Rope",st:4,col:"#c8a86a"},clay:{ar:"\u0637\u064A\u0646",en:"Clay",st:6,col:"#b9704a"},hide:{ar:"\u062C\u0644\u062F",en:"Hide",st:4,col:"#8a5a3a"},scrap:{ar:"\u062E\u0631\u062F\u0629",en:"Scrap",st:10,col:"#9aa6b3"},cloth:{ar:"\u0642\u0645\u0627\u0634",en:"Cloth",st:10,col:"#e2d6b8"},nails:{ar:"\u0645\u0633\u0627\u0645\u064A\u0631",en:"Nails",st:20,col:"#8a929c"},ammo:{ar:"\u0630\u062E\u064A\u0631\u0629",en:"Ammo",st:12,col:"#e5c15a"},can:{ar:"\u0645\u0639\u0644\u0651\u0628\u0627\u062A",en:"Canned food",st:4,col:"#d98b3a",use:{hunger:38}},dates:{ar:"\u062A\u0645\u0631",en:"Dates",st:6,col:"#8a5230",use:{hunger:9,thirst:2}},berries:{ar:"\u062A\u0648\u062A \u0628\u0631\u064A",en:"Wild berries",st:6,col:"#b0305a",use:{hunger:5,thirst:3},life:24},mushroom:{ar:"\u0641\u0637\u0631 \u0646\u064A\u0621",en:"Raw mushroom",st:6,col:"#c9a07a",use:{hunger:3,hp:-10},life:24},mushroom_cooked:{ar:"\u0641\u0637\u0631 \u0645\u0634\u0648\u064A",en:"Grilled mushroom",st:6,col:"#a8794a",use:{hunger:9},life:30},egg:{ar:"\u0628\u064A\u0636",en:"Egg",st:4,col:"#efe3c6",use:{hunger:8},life:72},honey:{ar:"\u0639\u0633\u0644 \u0628\u0631\u064A",en:"Wild honey",st:3,col:"#e8a92a",use:{hunger:14,hp:10}},meat_raw:{ar:"\u0644\u062D\u0645 \u0646\u064A\u0621",en:"Raw meat",st:3,col:"#d86a6a",use:{hunger:12,hp:-8},life:12},meat_cooked:{ar:"\u0644\u062D\u0645 \u0645\u0634\u0648\u064A",en:"Grilled meat",st:3,col:"#b5683a",use:{hunger:35,hp:6},life:30},rotten:{ar:"\u0637\u0639\u0627\u0645 \u0641\u0627\u0633\u062F",en:"Spoiled food",st:6,col:"#6b7048",use:{hunger:3,hp:-12}},water_dirty:{ar:"\u0645\u0627\u0621 \u063A\u064A\u0631 \u0646\u0638\u064A\u0641",en:"Dirty water",st:3,col:"#8a8f55",use:{thirst:25,hp:-6}},water_clean:{ar:"\u0645\u0627\u0621 \u0646\u0638\u064A\u0641",en:"Clean water",st:3,col:"#6fc3ff",use:{thirst:45}},herb:{ar:"\u0623\u0639\u0634\u0627\u0628 \u0637\u0628\u064A\u0629",en:"Medicinal herb",st:6,col:"#6fae5a"},bandage:{ar:"\u0636\u0645\u0627\u062F\u0629",en:"Bandage",st:5,col:"#f1efe6",use:{hp:16,time:.9}},medkit:{ar:"\u0639\u0644\u0628\u0629 \u0625\u0633\u0639\u0627\u0641",en:"Medkit",st:2,col:"#e5504a",use:{hp:45,time:1.5}},snare:{ar:"\u0641\u062E",en:"Snare",st:3,col:"#b79a62"}},Zt=n=>En[n][Yt],z1=n=>{let e=En[n].use;if(!e)return"";let t=[];return e.hunger&&t.push(`${C("\u062C\u0648\u0639","food")} +${e.hunger}`),e.thirst&&t.push(`${C("\u0639\u0637\u0634","water")} +${e.thirst}`),e.hp&&t.push(`${C("\u0635\u062D\u0629","hp")} ${e.hp>0?"+":""}${e.hp}`),t.join(" \xB7 ")};function lp(n,e,t,i,s){let r=En[t].st,a=En[t].life,o=i,l=s!=null?s:a?p.totalH+a:null;for(let c of n)if(c.id===t&&c.n<r&&o>0){let h=Math.min(r-c.n,o);a&&l!=null&&(c.ex=((c.ex!=null?c.ex:l)*c.n+l*h)/(c.n+h)),c.n+=h,o-=h}for(;o>0&&n.length<e;){let c=Math.min(r,o),h={id:t,n:c};a&&(h.ex=l),n.push(h),o-=c}return i-o}function H1(n,e,t){let i=t;for(let s=n.length-1;s>=0&&i>0;s--){let r=n[s];if(r.id!==e)continue;let a=Math.min(r.n,i);r.n-=a,i-=a,r.n<=0&&n.splice(s,1)}return t-i}var G1=(n,e)=>n.reduce((t,i)=>t+(i.id===e?i.n:0),0),On=n=>Object.keys(n).every(e=>Ct(e)>=n[e]),Nr=n=>Object.keys(n).map(e=>{let t=Ct(e);return`<b class="${t>=n[e]?"ok":"no"}">${Zt(e)} ${t}/${n[e]}</b>`}).join(" \xB7 ");function V1(){for(let n of[p.bag,p.base.store])for(let e of n)if(e.ex!=null&&p.totalH>=e.ex){let t=e.id;e.id="rotten",delete e.ex,n===p.bag&&De(C(`\u0641\u0633\u062F: ${Zt(t)}`,`Spoiled: ${Zt(t)}`),"bad")}}var W1={hand:["\u0628\u062F\u0648\u0646 \u0648\u0631\u0634\u0629","By hand"],fire:["\u0639\u0646\u062F \u0627\u0644\u0646\u0627\u0631","At the campfire"],grill:["\u0627\u0644\u0641\u0631\u0646 \u0627\u0644\u0637\u064A\u0646\u064A","Clay oven"],bench1:["\u0627\u0644\u0648\u0631\u0634\u0629 \u0645\u0633\u062A\u0648\u0649 1","Workbench L1"],bench2:["\u0627\u0644\u0648\u0631\u0634\u0629 \u0645\u0633\u062A\u0648\u0649 2","Workbench L2"],bench3:["\u0627\u0644\u0648\u0631\u0634\u0629 \u0645\u0633\u062A\u0648\u0649 3","Workbench L3"]},jh=[{id:"rope",st:"hand",ar:"\u062D\u0628\u0644",en:"Rope",dar:"\u0645\u0646 3 \u0623\u0644\u064A\u0627\u0641 \u0646\u0628\u0627\u062A\u064A\u0629",den:"Twisted from 3 plant fibres",cost:{fiber:3},out:{i:"rope",n:1}},{id:"stone_axe",st:"hand",ar:"\u0641\u0623\u0633 \u062D\u062C\u0631\u064A",en:"Stone axe",dar:"\u064A\u0642\u0637\u0639 \u0627\u0644\u0623\u0634\u062C\u0627\u0631. \u064A\u062A\u0644\u0641 \u0645\u0639 \u0627\u0644\u0627\u0633\u062A\u0639\u0645\u0627\u0644",den:"Fells trees. Wears out",cost:{wood:2,stone:2,fiber:1},out:{w:"stone_axe"}},{id:"stone_pick",st:"hand",ar:"\u0645\u0639\u0648\u0644 \u062D\u062C\u0631\u064A",en:"Stone pick",dar:"\u064A\u0643\u0633\u0631 \u0627\u0644\u0635\u062E\u0648\u0631 \u0648\u064A\u062D\u0641\u0631 \u0627\u0644\u0637\u064A\u0646",den:"Breaks rock, digs clay",cost:{wood:2,stone:3,fiber:1},out:{w:"stone_pick"}},{id:"knife",st:"hand",ar:"\u0633\u0643\u064A\u0646 \u0635\u0648\u0651\u0627\u0646",en:"Flint knife",dar:"\u064A\u0642\u0637\u0639 \u0627\u0644\u0623\u0639\u0634\u0627\u0628 \u0648\u064A\u0633\u0644\u062E \u0627\u0644\u0635\u064A\u062F",den:"Cuts plants and skins game",cost:{wood:1,flint:1,fiber:1},out:{w:"knife"}},{id:"stick",st:"hand",ar:"\u0639\u0635\u0627",en:"Stick",dar:"\u0633\u0644\u0627\u062D \u0628\u062F\u0627\u0626\u064A. \u062A\u062A\u0643\u0633\u0631 \u0628\u0633\u0631\u0639\u0629",den:"A crude weapon. Breaks fast",cost:{wood:2},out:{w:"stick"}},{id:"spear",st:"hand",ar:"\u0631\u0645\u062D",en:"Spear",dar:"\u0645\u062F\u0649 \u0637\u0648\u064A\u0644\u060C \u0636\u0631\u0628\u0629 \u0645\u0633\u062A\u0642\u064A\u0645\u0629",den:"Long reach, narrow thrust",cost:{wood:3,flint:1,fiber:1},out:{w:"spear"}},{id:"bandage",st:"hand",ar:"\u0636\u0645\u0627\u062F\u0629",en:"Bandage",dar:"\u0645\u0646 \u0642\u0645\u0627\u0634. \u062A\u0639\u0627\u0644\u062C \u0642\u0644\u064A\u0644",den:"Made from cloth. Heals a little",cost:{cloth:1},out:{i:"bandage",n:1}},{id:"bandage_herb",st:"hand",ar:"\u0636\u0645\u0627\u062F\u0629 \u0623\u0639\u0634\u0627\u0628",en:"Herbal bandage",dar:"\u0623\u0639\u0634\u0627\u0628 \u0648\u0644\u064A\u0641 \u0628\u062F\u0644 \u0627\u0644\u0642\u0645\u0627\u0634",den:"Herbs and fibre instead of cloth",cost:{herb:2,fiber:1},out:{i:"bandage",n:1}},{id:"snare",st:"hand",ar:"\u0641\u062E \u0623\u0631\u0627\u0646\u0628",en:"Rabbit snare",dar:"\u0636\u0639\u0647 \u0642\u0631\u0628 \u0622\u062B\u0627\u0631 \u0627\u0644\u0623\u0631\u0627\u0646\u0628 \u0648\u0627\u0631\u062C\u0639 \u0628\u0643\u0631\u0629",den:"Set it by rabbit tracks, check at dawn",cost:{rope:1,wood:2,stone:1},out:{i:"snare",n:1}},{id:"boil",st:"fire",ar:"\u063A\u0644\u064A \u0627\u0644\u0645\u0627\u0621",en:"Boil water",dar:"\u0639\u0646\u062F \u0627\u0644\u0646\u0627\u0631 \u0627\u0644\u0645\u0634\u062A\u0639\u0644\u0629 (\u064A\u062D\u0631\u0642 \u0646\u0635 \u0633\u0627\u0639\u0629 \u0648\u0642\u0648\u062F)",den:"Needs a lit campfire (burns 0.5 h of fuel)",cost:{water_dirty:1},out:{i:"water_clean",n:1}},{id:"grill",st:"grill",ar:"\u0634\u0648\u064A \u0627\u0644\u0644\u062D\u0645",en:"Grill meat",dar:"\u0641\u064A \u0627\u0644\u0641\u0631\u0646 \u0627\u0644\u0637\u064A\u0646\u064A \u0648\u0627\u0644\u0646\u0627\u0631 \u0645\u0634\u062A\u0639\u0644\u0629",den:"In the clay oven, fire lit",cost:{meat_raw:1},out:{i:"meat_cooked",n:1}},{id:"grill_mushroom",st:"grill",ar:"\u0634\u0648\u064A \u0627\u0644\u0641\u0637\u0631",en:"Grill mushroom",dar:"\u0627\u0644\u0641\u0637\u0631 \u0627\u0644\u0646\u064A\u0621 \u0633\u0627\u0645. \u0627\u0634\u0648\u064A\u0647",den:"Raw mushrooms are poison. Cook them",cost:{mushroom:1},out:{i:"mushroom_cooked",n:1}},{id:"nails_hand",st:"hand",ar:"\u0645\u0633\u0627\u0645\u064A\u0631 (\u0628\u0627\u0644\u064A\u062F)",en:"Nails (by hand)",dar:"\u062A\u0639\u062F\u0651\u0644 \u0627\u0644\u062E\u0631\u062F\u0629 \u0628\u062D\u062C\u0631",den:"Straighten scrap with a stone",cost:{scrap:2,stone:1},out:{i:"nails",n:2}},{id:"nails",st:"bench1",ar:"\u0645\u0633\u0627\u0645\u064A\u0631",en:"Nails",dar:"\u062E\u0631\u062F\u0629 \u062A\u062A\u062D\u0648\u0644 \u0645\u0633\u0627\u0645\u064A\u0631 (\u0623\u0643\u062B\u0631 \u0645\u0646 \u0627\u0644\u064A\u062F)",den:"Scrap into nails (more than by hand)",cost:{scrap:2},out:{i:"nails",n:4}},{id:"bat",st:"bench1",ar:"\u0645\u0636\u0631\u0628 \u0645\u0633\u0627\u0645\u064A\u0631",en:"Nail bat",dar:"\u0636\u0631\u0628\u0629 \u0642\u0648\u064A\u0629 \u0648\u062A\u062F\u0641\u0639 \u0627\u0644\u0632\u0648\u0645\u0628\u064A",den:"Heavy hits that shove them back",cost:{wood:4,nails:5},out:{w:"bat"}},{id:"bag",st:"bench1",once:"bagUp",ar:"\u062D\u0642\u064A\u0628\u0629 \u062C\u0644\u062F",en:"Hide bag",dar:"+4 \u062E\u0627\u0646\u0627\u062A \u0641\u064A \u0627\u0644\u0634\u0646\u0637\u0629",den:"+4 bag slots",cost:{hide:2,rope:2,cloth:2},out:{bag:1}},{id:"axe",st:"bench2",ar:"\u0641\u0623\u0633 \u062D\u062F\u064A\u062F",en:"Iron axe",dar:"\u064A\u0642\u0637\u0639 \u0623\u0633\u0631\u0639 \u0648\u064A\u062A\u062D\u0645\u0644",den:"Chops twice as fast, lasts longer",cost:{scrap:6,wood:3,rope:1},out:{w:"axe"}},{id:"pickaxe",st:"bench2",ar:"\u0645\u0639\u0648\u0644 \u062D\u062F\u064A\u062F",en:"Pickaxe",dar:"\u064A\u0643\u0633\u0631 \u0627\u0644\u0635\u062E\u0631 \u0628\u0633\u0631\u0639\u0629",den:"Breaks rock fast",cost:{scrap:6,wood:3,rope:1},out:{w:"pickaxe"}},{id:"medkit",st:"bench2",ar:"\u0639\u0644\u0628\u0629 \u0625\u0633\u0639\u0627\u0641",en:"Medkit",dar:"\u0645\u0646 4 \u0636\u0645\u0627\u062F\u0627\u062A",den:"Built from 4 bandages",cost:{bandage:4,scrap:3},out:{i:"medkit",n:1}},{id:"machete",st:"bench3",ar:"\u0633\u0627\u0637\u0648\u0631",en:"Machete",dar:"\u0633\u0631\u064A\u0639 \u0648\u0642\u0648\u064A \u0648\u064A\u062A\u062D\u0645\u0644",den:"Fast, strong and durable",cost:{scrap:10,wood:2,rope:1},out:{w:"machete"}}],Vt={fire:{wood:5,stone:4},bench:[{wood:12,stone:6,rope:2,scrap:3},{wood:20,stone:10,scrap:10,nails:8,rope:3,cloth:4},{wood:30,stone:14,scrap:24,nails:16,rope:4,cloth:8,hide:2}],tent:[{cloth:5,wood:4,rope:2},{cloth:6,wood:4,nails:2,hide:1}],grill:{clay:6,stone:4,wood:2},storage:{wood:10,nails:4,rope:1},sand:{cloth:1,wood:2}},cp=[10,16,26],gl=()=>p.play/(kr/24),Xd={common:13620957,uncommon:8118410,rare:7320831,epic:16761421},X1={crate:{need:1.2,prop:["Prop_Crate_Wood_A","Prop_Crate_Wood_B","Prop_Crate_Wood_C"],cr:.62,tier:"common",ring:1,ar:"\u0635\u0646\u062F\u0648\u0642",en:"Crate",resp:72},bag:{need:.9,prop:["Prop_Duffel_Bag","Prop_Suitcase_A","Prop_Suitcase_B","Prop_Backpack_Ground","Prop_Toolbox_Red"],cr:.45,tier:"uncommon",ring:.8,ar:"\u0634\u0646\u0637\u0629",en:"Duffel bag",resp:96},cabinet:{need:1.3,prop:["Prop_Cabinet_Metal","Prop_Wardrobe_Wood","Prop_Dresser","Prop_Locker"],cr:.6,tier:"common",ring:1,ar:"\u062E\u0632\u0627\u0646\u0629",en:"Cabinet",resp:96},fridge:{need:1.3,prop:["Prop_Fridge_Old","Prop_Cooler_Box"],cr:.6,tier:"common",ring:1,ar:"\u062B\u0644\u0627\u062C\u0629",en:"Fridge",resp:96},medcab:{need:1.4,prop:["Prop_Medical_Cabinet","Prop_First_Aid_Box"],cr:.55,tier:"uncommon",ring:1,ar:"\u062E\u0632\u0627\u0646\u0629 \u0637\u0628\u064A\u0629",en:"Medical cabinet",resp:144},supply:{need:1.6,prop:["Prop_Crate_Supply"],cr:.6,tier:"rare",ring:1,ar:"\u0635\u0646\u062F\u0648\u0642 \u0625\u0645\u062F\u0627\u062F",en:"Supply box",resp:168},chest:{need:1.8,prop:["Prop_Chest","Prop_Safe"],cr:.55,tier:"epic",ring:1,ar:"\u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u0645\u0642\u0628\u0631\u0629",en:"Crypt chest",resp:240},police:{need:2.2,prop:["Prop_Crate_Military"],cr:.6,tier:"epic",ring:1.1,ar:"\u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u0634\u0631\u0637\u0629",en:"Police crate",resp:96,gated:!0},car:{need:1.5,prop:null,cr:1.4,tier:"common",ring:1.9,ar:"\u0633\u064A\u0627\u0631\u0629",en:"Wreck",resp:120},remains:{need:.6,prop:["Prop_Backpack_Ground","Prop_Duffel_Bag"],cr:.45,tier:"uncommon",ring:.8,ar:"\u062C\u062B\u0629 \u0646\u0627\u062C\u064D",en:"Survivor remains",resp:null},start:{need:.4,prop:["Prop_Crate_Wood_B"],cr:.62,tier:"epic",ring:1,ar:"\u0635\u0646\u062F\u0648\u0642 \u0642\u062F\u064A\u0645",en:"Old crate",resp:null},corpse:{need:.5,prop:["Prop_Duffel_Bag","Prop_Duffel"],cr:.45,tier:"epic",ring:1,ar:"\u0623\u063A\u0631\u0627\u0636\u0643",en:"Your gear",resp:null}},$1={crate:{e:[["scrap",.14,1,1],["cloth",.2,1,1],["nails",.14,2,3],["rope",.08,1,1],["flint",.08,1,1],["dates",.08,1,2],["water_dirty",.08,1,1],["can",.03,1,1],["bandage",.04,1,1]],fb:["stone","wood","fiber"]},bag:{e:[["cloth",.45,1,2],["dates",.15,1,2],["bandage",.12,1,1],["can",.08,1,1],["water_dirty",.1,1,1],["rope",.06,1,1],["flint",.05,1,1],["medkit",.015,1,1]],mn:{medkit:60},fb:["cloth"]},cabinet:{e:[["can",.22,1,2],["dates",.25,1,3],["water_dirty",.15,1,1],["cloth",.25,1,1],["bandage",.15,1,1],["honey",.04,1,1],["rope",.05,1,1],["nails",.1,2,3]],fb:["cloth"]},fridge:{e:[["can",.3,1,2],["water_clean",.2,1,1],["dates",.1,1,2],["rotten",.35,1,2]],fb:["rotten"]},medcab:{e:[["bandage",.55,1,2],["medkit",.1,1,1],["water_clean",.1,1,1],["can",.05,1,1],["herb",.15,1,2],["honey",.05,1,1]],mn:{medkit:30},fb:["herb"]},car:{e:[["scrap",.55,1,3],["nails",.3,2,4],["rope",.06,1,1],["can",.06,1,1],["bandage",.08,1,1],["water_dirty",.06,1,1]],w:[.02,[["bat",1]]],fb:["scrap"]},supply:{e:[["can",.45,1,2],["water_clean",.35,1,1],["bandage",.35,1,2],["scrap",.35,2,3],["nails",.25,3,5],["rope",.15,1,1],["medkit",.08,1,1]],mn:{medkit:45},w:[.06,[["axe",2],["machete",1]]],fb:["scrap"]},chest:{e:[["scrap",.6,2,4],["cloth",.5,2,3],["nails",.4,3,6],["bandage",.4,1,3],["can",.35,1,2],["medkit",.2,1,1],["honey",.15,1,1]],w:[.25,[["axe",12],["machete",10],["katana",3]]],fb:["scrap"]},remains:{e:[["cloth",.4,1,2],["rope",.12,1,1],["scrap",.25,1,2],["can",.15,1,1],["bandage",.2,1,1]],w:[.05,[["bat",1]]],fb:["cloth"]},police:{e:[["scrap",.4,2,3],["nails",.3,3,5],["bandage",.4,1,2],["can",.3,1,2],["water_clean",.25,1,1],["medkit",.1,1,1]],fb:["scrap"]}},q1=()=>p.play/60>=90&&p.day>=6;function Y1(n){if(n.fixed)return n.fixed.map(r=>({...r}));let e=$1[n.kind],t=[],i=p.play/60;if(!e)return t;for(let[r,a,o,l]of e.e)e.mn&&e.mn[r]&&i<e.mn[r]||Math.random()<a&&t.push({t:"item",id:r,n:Od(o,l)});let s=e.w;if(s&&Math.random()<s[0]){let r=Math.random()*s[1].reduce((o,l)=>o+l[1],0),a=s[1][0][0];for(let o of s[1])if(r-=o[1],r<=0){a=o[0];break}t.push({t:"weapon",id:a,dur:Math.max(6,Math.round(Pt[a].dur*ln(.45,.9)))})}if(n.kind==="police"){let r=p.pity||0;Math.random()<.04||r>=7?(p.pity=0,t.push({t:"weapon",id:"pistol",dur:Math.round(Pt.pistol.dur*ln(.4,.65))}),t.push({t:"item",id:"ammo",n:3})):(p.pity=r+1,Math.random()<.1&&t.push({t:"item",id:"ammo",n:Od(2,4)}))}return t.length||t.push({t:"item",id:tp(e.fb),n:1}),t}var Qn=[],p_=new Ma(.78,1,28).rotateX(-Math.PI/2),hp={};for(let n of Object.keys(Xd))hp[n]=new Gt({color:Xd[n],transparent:!0,opacity:.6,depthWrite:!1,toneMapped:!1,fog:!1});var Ug=new Nn({vertexColors:!0,color:6974058,roughness:.95});function up(n,e){n.traverse(t=>{t.isMesh&&(e&&t.material===Ii?t.material=Ug:!e&&t.material===Ug&&(t.material=Ii))})}function Ws(n,e,t,i=0,s={}){let r=X1[n],a=null,o=null,l=r.prop?r.prop.filter(Za):[],c=l.length?l[Math.floor(Ss()*l.length)]:null;c&&(a=Ya(c),a.position.set(e,0,t),a.rotation.y=i,He.add(a),o={x:e,z:t,r:r.cr,kind:"container"},qa(o));let h=new rt(p_,hp[r.tier]);h.position.set(e,.06,t),h.scale.setScalar(r.ring),He.add(h);let u={kind:n,K:r,x:e,z:t,obj:a,col:o,ring:h,looted:!1,revealed:!1,items:null,prog:0,respH:0,noised:!1,respawn:s.respawn!==!1&&r.resp!=null,locked:!1,fixed:s.fixed||null,dyn:!!s.dyn,sr:r.cr+1.5};return Qn.push(u),s.dyn||Br.push({x:e,z:t,r:r.cr+.8}),u}function Qh(n,e){n.looted=e,n.ring.visible=!e&&!n.locked,n.prog=0,n.noised=!1,n.obj&&up(n.obj,e),e?n.respH=gl()+(n.K.resp||0)*(.9+Math.random()*.3):(n.revealed=!1,n.items=null)}function fp(n){He.remove(n.ring),n.obj&&He.remove(n.obj),n.col&&(n.col.dead=!0);let e=Qn.indexOf(n);e>=0&&Qn.splice(e,1)}var al=n=>n.K[Yt],Fg={},Z1=(n,e=0)=>Fg[n+"|"+e]||(Fg[n+"|"+e]=new Nn({color:n,roughness:.8,metalness:.1,emissive:e?n:0,emissiveIntensity:e}));function Ir(n,e,t,i,s,r,a,o=0,l=0){let c=new rt(new dn(n,e,t),Z1(a,o));return c.position.set(i,s,r),c.rotation.y=l,c.castShadow=!0,c.receiveShadow=!0,c}function K1(n){let e=new Xt,t=new yi,i=new F(1,1,1),s=new F,r=n.map(([a,o,l,c,h,u,f,d,g])=>{let v=new dn(a,o,l);return v.deleteAttribute("uv"),v.applyMatrix4(new Be().compose(s.set(c,h,u),e.setFromEuler(t.set(0,f||0,d||0)),i)),kd(v,new we(g)),v});return Da(r,!1)}function J1(){let n=new yt;for(let[t,i]of[[-.4,-.22],[.4,-.22],[-.4,.22],[.4,.22]])n.add(Ir(.06,.6,.06,t,.3,i,3816770));n.add(Ir(.95,.12,.5,0,.5,0,1708560)),n.add(Ir(.98,.05,.55,0,.62,0,2763824));for(let t=-3;t<=3;t++)n.add(Ir(.025,.025,.5,t*.14,.66,0,9080985));let e=Ir(.8,.03,.4,0,.56,0,16734746,1.2);return e.name="coal",n.add(e),n}var Te={bench:{x:4.5,z:-1.6,yaw:-.25},tent:{x:-5,z:-3,yaw:.35},grill:{x:-2.2,z:-2.9,yaw:.2},store:{x:3.4,z:-4.6,yaw:-.4},barrel:{x:-3.1,z:.4},flame:null,sand:[],x:0,z:0},Vn=[];function Oa(n,e,t,i,s=1){let r=Ya(n);r.position.set(e,0,t),r.rotation.y=i,r.scale.setScalar(s),He.add(r);let a=ke.props[n]||{colliders:[]},o=Math.cos(i),l=Math.sin(i),c=[];for(let[h,u,f]of a.colliders){let d={x:e+(h*o+u*l)*s,z:t+(-h*l+u*o)*s,r:f*s,kind:n};qa(d),c.push(d)}return Br.push({x:e,z:t,r:1.5}),{obj:r,cols:c}}var j1=new Gt({color:6737151,transparent:!0,opacity:.12,depthWrite:!1,toneMapped:!1,fog:!1}),Rh=(n,e,t,i,s,r)=>{let a=new rt(new dn(n,e,t),j1);return a.position.set(i,s,r),a},ge=(n,e,t,i,s,r,a,o=0,l=0)=>[n,e,t,i,s,r,o,l,a];function Q1(n,e,t=[]){ke.props[n]={name:n,lit:K1(e),glow:null,colliders:t,meta:{},tags:[],pack:"js"}}var Og=(n,e,t,i)=>{let s=[ge(e,n,e,0,n/2,0,"#5a4330"),ge(e*.7,n*.3,e*.7,.1,n*.85,.05,"#4f3a29",.5)];return i.forEach(([r,a,o,l,c],h)=>s.push(ge(r,a,r*.9,o,l,c,t[h%t.length],h*.7))),s},Vs=(n,e)=>[ge(n,n*.7,n*.85,0,n*.35,0,e,.4),ge(n*.7,n*.55,n*.6,n*.2,n*.8,-n*.1,e,-.5),ge(n*.45,n*.4,n*.5,-n*.3,n*.2,n*.35,"#7b7e80",1)],Cr=(n,e,t=8)=>{let i=[];for(let s=0;s<t;s++){let r=s*2.4;i.push(ge(.05,n*(.7+s%3*.15),.05,Math.cos(r)*.2,n*.4,Math.sin(r)*.2,e[s%e.length],r,s%2?.25:-.25))}return i},ew={Prop_Branch_Pile:()=>[[ge(.9,.05,.05,0,.05,0,"#6b4a2b",.2),ge(.8,.05,.05,.05,.1,.08,"#7a5532",.38),ge(.7,.045,.045,-.05,.14,-.07,"#5e4026",.05),ge(.5,.04,.04,.1,.18,0,"#7a5532",.5)],[]],Prop_Stone_Pile:()=>[[ge(.3,.18,.26,0,.09,0,"#8d8f90",.4),ge(.22,.14,.2,.25,.07,.1,"#7b7e80",-.3),ge(.2,.12,.18,-.2,.06,.15,"#9a9c9c",.8),ge(.16,.1,.16,.05,.2,-.1,"#85888a",1.1)],[]],Prop_Fiber_Plant:()=>[Cr(.8,["#7f9a45","#93ad53","#6f8a3c"]),[]],Prop_TallGrass_A:()=>[Cr(1,["#8aa04a","#a3b45e"]),[]],Prop_TallGrass_B:()=>[Cr(.9,["#7f9a45","#98a850"],10),[]],Prop_TallGrass_C:()=>[Cr(1.15,["#93a34f","#7a9040"],7),[]],Prop_Reeds:()=>[Cr(1.5,["#9aa55a","#86954a","#b3b070"],10),[]],Prop_Clay_Deposit:()=>[[ge(1,.22,.8,0,.11,0,"#b5683f",.3),ge(.7,.2,.55,.1,.3,0,"#c47a4c",-.2),ge(.4,.14,.35,-.2,.44,.05,"#a85d37",.7)],[]],Prop_Herb_Plant:()=>[[...Cr(.5,["#5f9a4a","#74ae58"],6),ge(.07,.07,.07,.05,.55,0,"#b88ad8"),ge(.07,.07,.07,-.1,.45,.08,"#d8b0e8")],[]],Prop_Aloe:()=>[Cr(.6,["#5f9a6a","#4f8a5a"],7),[]],Prop_Bush_Berry:()=>[[ge(.9,.5,.8,0,.3,0,"#4a7a38",.2),ge(.6,.4,.6,.2,.55,.05,"#5a8a42",.9),ge(.07,.07,.07,.3,.5,.35,"#b0305a"),ge(.07,.07,.07,-.25,.45,.35,"#c03a68"),ge(.07,.07,.07,.1,.7,.3,"#a02850"),ge(.07,.07,.07,-.35,.3,-.3,"#b0305a")],[[0,0,.5]]],Prop_Mushrooms_Red:()=>[[ge(.06,.18,.06,0,.09,0,"#e8dcc8"),ge(.22,.07,.22,0,.2,0,"#c4382e"),ge(.05,.12,.05,.2,.06,.1,"#e8dcc8"),ge(.16,.06,.16,.2,.14,.1,"#d4483a")],[]],Prop_Mushrooms_Brown:()=>[[ge(.07,.2,.07,0,.1,0,"#d8c8a8"),ge(.26,.07,.26,0,.22,0,"#8a6038"),ge(.05,.12,.05,-.2,.06,.12,"#d8c8a8"),ge(.17,.06,.17,-.2,.14,.12,"#9a7044")],[]],Prop_Pond:()=>[[ge(5.4,.05,5.4,0,.03,0,"#3b7fa6",0),ge(5.4,.05,5.4,0,.035,0,"#3b7fa6",.52),ge(5.4,.05,5.4,0,.04,0,"#3b7fa6",1.05),...Array.from({length:12},(n,e)=>{let t=e*Math.PI/6;return ge(.55,.22,.5,Math.cos(t)*3.05,.1,Math.sin(t)*3.05,"#8a8478",t+.4)})],[]],Prop_Puddle:()=>[[ge(1.9,.04,1.9,0,.025,0,"#3f7a95",.3),ge(1.6,.04,1.6,0,.03,0,"#4a86a0",.9)],[]],Prop_Well:()=>[[...Array.from({length:8},(n,e)=>{let t=e*Math.PI/4;return ge(.45,.7,.3,Math.cos(t)*.8,.35,Math.sin(t)*.8,"#8d8a82",t)}),ge(.08,1.8,.08,-.8,.9,0,"#5a4330"),ge(.08,1.8,.08,.8,.9,0,"#5a4330"),ge(2,.08,.1,0,1.8,0,"#6b4a2b")],[[0,0,1]]],Prop_Stump_A:()=>[[ge(.8,.45,.8,0,.22,0,"#6a5038"),ge(.8,.45,.8,0,.22,0,"#5e4631",.78)],[[0,0,.5]]],Prop_Stump_B:()=>[[ge(.6,.35,.6,0,.17,0,"#6a5038"),ge(.6,.35,.6,0,.17,0,"#5e4631",.78),ge(.3,.1,.1,.4,.05,.1,"#5a4330",.4)],[[0,0,.4]]],Prop_Tree_Sapling:()=>[[ge(.06,.9,.06,0,.45,0,"#6a5038"),ge(.5,.35,.5,0,1,0,"#5f8a3e",.4),ge(.35,.3,.35,.1,1.25,0,"#74a04a",.9)],[]],Prop_Acacia_A:()=>[Og(3.4,.28,["#5d7a34","#6b8a3c","#587230"],[[3.6,.45,0,3.8,0],[2.6,.4,.8,4.2,.3],[2.2,.35,-.9,4,-.3]]),[[0,0,.38]]],Prop_Acacia_B:()=>[Og(3,.24,["#6b8a3c","#5d7a34"],[[3.2,.4,.2,3.5,.1],[2.4,.35,-.6,3.9,.4]]),[[0,0,.34]]],Prop_DatePalm_A:()=>[[ge(.34,4.6,.34,0,2.3,0,"#7a5f3e"),...Array.from({length:7},(n,e)=>{let t=e*.9;return ge(2.2,.06,.42,Math.cos(t)*1,4.5,Math.sin(t)*1,"#4f8a3a",-t,-.35)})],[[0,0,.4]]],Prop_DatePalm_B:()=>[[ge(.3,4,.3,.1,2,0,"#86693f",.2,.04),...Array.from({length:6},(n,e)=>{let t=e*1.05+.3;return ge(2,.06,.4,.2+Math.cos(t)*.9,4,Math.sin(t)*.9,"#5a9442",-t,-.3)})],[[0,0,.38]]],Prop_DatePalm_C:()=>[[ge(.36,5,.36,0,2.5,0,"#6e5436"),...Array.from({length:8},(n,e)=>{let t=e*.8;return ge(2.4,.06,.44,Math.cos(t)*1.1,4.9,Math.sin(t)*1.1,"#4a7f36",-t,-.4)})],[[0,0,.42]]],Prop_Rock_S_A:()=>[Vs(.7,"#8a8c8c"),[[0,0,.4]]],Prop_Rock_S_B:()=>[Vs(.6,"#989a96"),[[0,0,.35]]],Prop_Rock_S_C:()=>[Vs(.8,"#84867f"),[[0,0,.45]]],Prop_Rock_M_A:()=>[Vs(1.5,"#85888a"),[[0,0,.8]]],Prop_Rock_M_B:()=>[Vs(1.7,"#8f8f8a"),[[0,0,.85]]],Prop_Rock_M_C:()=>[Vs(1.4,"#7d8083"),[[0,0,.75]]],Prop_Rock_L_A:()=>[Vs(2.4,"#838689"),[[0,0,1.2]]],Prop_Rock_L_B:()=>[Vs(2.8,"#8a8a85"),[[0,0,1.4]]],Prop_Dates_Cluster:()=>[[ge(.1,.4,.1,0,0,0,"#6a5038"),ge(.12,.12,.12,.08,-.3,0,"#8a5230"),ge(.12,.12,.12,-.08,-.35,.05,"#7a4628"),ge(.12,.12,.12,0,-.45,-.06,"#8a5230")],[]],Prop_Bird_Nest:()=>[[ge(.45,.1,.45,0,0,0,"#7a5a38",.3),ge(.4,.1,.4,0,.04,0,"#6a4a2a",.9),ge(.09,.09,.09,.05,.12,0,"#efe3c6")],[]],Prop_Hive:()=>[[ge(.42,.55,.42,0,0,0,"#9a6a2a"),ge(.34,.2,.34,0,-.35,0,"#b07a30")],[]],Prop_Snare:()=>[[ge(.9,.04,.04,0,.03,0,"#b79a62",.2),ge(.04,.4,.04,.35,.2,0,"#6b4a2b"),ge(.04,.4,.04,-.35,.2,0,"#6b4a2b"),ge(.5,.03,.03,0,.38,0,"#c8a86a"),ge(.28,.03,.03,.05,.1,.1,"#c8a86a",.6)],[]],Prop_Hare_Tracks:()=>[Array.from({length:6},(n,e)=>ge(.09,.012,.13,e%2?.1:-.1,.01,e*.38-1,"#4a4034",e%2?.2:-.2)),[]],Prop_Scrap_Pile:()=>[[ge(.55,.05,.4,0,.03,0,"#7b858f",.3),ge(.3,.2,.3,.1,.14,.05,"#5d636b",-.4),ge(.35,.04,.18,-.15,.1,-.1,"#9aa0a8",.8,.2),ge(.5,.05,.08,.05,.22,.12,"#8a5a3a",.2,.15)],[]],Prop_Rag_Pile:()=>[[ge(.6,.03,.45,0,.02,0,"#d6c9a8",.2),ge(.4,.05,.3,.1,.06,.05,"#a8423a",-.5,.1),ge(.3,.09,.3,-.12,.07,-.1,"#c9bda0",.9)],[]]},Td={Prop_Workbench_L1:"Prop_Workbench",Prop_Workbench_L2:"Prop_Workbench",Prop_Workbench_L3:"Prop_Workbench",Prop_Tent_Torn:"Prop_Tent",Prop_Tent_Small:"Prop_Tent",Prop_Tent_Large:"Prop_Tent",Prop_Storage_Chest:"Prop_Chest",Prop_Water_Barrel:"Prop_Barrel",Prop_Barrel_Toxic:"Prop_BarrelToxic"};function Za(n){if(ke.props[n])return!0;if(Td[n]&&Za(Td[n]))return ke.props[n]=ke.props[Td[n]],!0;if(/^Prop_DeadTree_[ABC]$/.test(n)&&ke.props.Prop_DeadTree||/^Prop_(Pine|Oak|Spruce)/.test(n)&&ke.props.Prop_DeadTree)return ke.props[n]=ke.props.Prop_DeadTree,!0;let e=ew[n];if(!e)return!1;let[t,i]=e();return Q1(n,t,i),!0}var ka=n=>n.find(e=>Za(e))||null,$d={branch:{ar:"\u063A\u0635\u0648\u0646 \u0645\u062A\u0633\u0627\u0642\u0637\u0629",en:"Fallen branches",vb:["\u0627\u062C\u0645\u0639","Gather"],flat:{s:1,y:[["wood",1,2]]},resp:24,noise:0,heat:0,models:["Prop_Branch_Pile"],rr:1.2,snd:"rustle",sp:.9},loose_stone:{ar:"\u062D\u062C\u0627\u0631\u0629",en:"Loose stones",vb:["\u0627\u0644\u062A\u0642\u0637","Pick up"],flat:{s:.8,y:[["stone",1,2]]},resp:36,noise:0,heat:0,models:["Prop_Stone_Pile"],rr:1.2,snd:"dig",sp:.9},fiber_plant:{ar:"\u062D\u0634\u0627\u0626\u0634",en:"Tall grass",vb:["\u0627\u0642\u0637\u0639","Cut"],cls:"knife",hands:{s:1.8,y:[["fiber",2,2]]},stone:{s:1.2,y:[["fiber",3,3]]},resp:36,noise:0,heat:0,models:["Prop_Fiber_Plant","Prop_TallGrass_A","Prop_TallGrass_B","Prop_TallGrass_C"],rr:1.2,snd:"rustle",sp:.8},dead_tree:{ar:"\u0634\u062C\u0631\u0629 \u0645\u064A\u062A\u0629",en:"Dead tree",vb:["\u0627\u0642\u0637\u0639","Chop"],cls:"axe",hands:{s:3.6,y:[["wood",2,2]]},stone:{s:1.8,y:[["wood",3,3]]},metal:{s:1.2,y:[["wood",4,4]]},resp:168,noise:4,heat:.25,models:["Prop_DeadTree_A","Prop_DeadTree_B","Prop_DeadTree_C"],felled:["Prop_Stump_A","Prop_Stump_B"],tree:!0,big:!0,rr:1.9,snd:"chop",sp:1.5},acacia:{ar:"\u0634\u062C\u0631\u0629 \u0637\u0644\u062D",en:"Acacia tree",vb:["\u0627\u0642\u0637\u0639","Chop"],cls:"axe",stone:{s:4.8,y:[["wood",3,3]]},metal:{s:2.4,y:[["wood",4,4]]},resp:120,noise:6,heat:.3,models:["Prop_Acacia_A","Prop_Acacia_B"],felled:["Prop_Stump_A","Prop_Stump_B"],regrow:"Prop_Tree_Sapling",tree:!0,big:!0,rr:2,snd:"chop",sp:2.4},palm:{ar:"\u0646\u062E\u0644\u0629",en:"Date palm",vb:["\u0627\u0642\u0637\u0639","Chop"],cls:"axe",stone:{s:7.2,y:[["wood",3,3],["fiber",2,2]]},metal:{s:3.6,y:[["wood",4,4],["fiber",3,3]]},resp:192,noise:6,heat:.3,models:["Prop_DatePalm_A","Prop_DatePalm_B","Prop_DatePalm_C"],felled:["Prop_Stump_A"],regrow:"Prop_Tree_Sapling",tree:!0,big:!0,rr:2,snd:"chop",sp:2.6},date_cluster:{ar:"\u0639\u0630\u0642 \u062A\u0645\u0631",en:"Date cluster",vb:["\u0627\u0642\u0637\u0641","Pick"],flat:{s:3,y:[["dates",1,3]]},resp:120,noise:2,heat:0,models:["Prop_Dates_Cluster"],rr:2.2,snd:"rustle",child:!0},rock_outcrop:{ar:"\u0635\u062E\u0631\u0629",en:"Rock",vb:["\u0627\u0643\u0633\u0631","Break"],cls:"pick",stone:{s:6,y:[["stone",3,3],["flint",1,1,.3]]},metal:{s:3,y:[["stone",4,4],["flint",1,1,.4]]},stages:2,resp:144,noise:10,heat:.35,models:["Prop_Rock_M_A","Prop_Rock_M_B","Prop_Rock_M_C","Prop_Rock_L_A","Prop_Rock_L_B"],stage2:["Prop_Rock_S_A","Prop_Rock_S_B","Prop_Rock_S_C"],big:!0,rr:2.1,snd:"mine",sp:2.2},flint_vein:{ar:"\u0639\u0631\u0642 \u0635\u0648\u0651\u0627\u0646",en:"Flint seam",vb:["\u0627\u0643\u0633\u0631","Break"],cls:"pick",hands:{s:3.6,y:[["flint",1,1],["stone",1,1]]},stone:{s:1.8,y:[["flint",2,2],["stone",1,1]]},metal:{s:1.2,y:[["flint",3,3],["stone",1,1]]},resp:96,noise:6,heat:.2,models:["Prop_Rock_S_A","Prop_Rock_S_B","Prop_Rock_S_C"],pale:!0,rr:1.4,snd:"mine",sp:1.2},clay_bank:{ar:"\u0636\u0641\u0629 \u0637\u064A\u0646",en:"Clay bank",vb:["\u0627\u062D\u0641\u0631","Dig"],cls:"pick",hands:{s:3,y:[["clay",2,2]]},stone:{s:1.8,y:[["clay",3,3]]},metal:{s:1.2,y:[["clay",4,4]]},resp:72,noise:2,heat:0,models:["Prop_Clay_Deposit"],rr:1.6,snd:"dig",sp:1.6},herb_bush:{ar:"\u0623\u0639\u0634\u0627\u0628 \u0637\u0628\u064A\u0629",en:"Medicinal herb",vb:["\u0627\u0642\u0637\u0641","Cut"],cls:"knife",hands:{s:1.8,y:[["herb",1,1]]},stone:{s:1.2,y:[["herb",2,2]]},resp:72,noise:0,heat:0,models:["Prop_Herb_Plant","Prop_Aloe"],rr:1.2,snd:"rustle",sp:1},berry_bush:{ar:"\u0634\u062C\u064A\u0631\u0629 \u062A\u0648\u062A",en:"Berry bush",vb:["\u0627\u0642\u0637\u0641","Pick"],flat:{s:1.8,y:[["berries",2,3]]},resp:60,noise:0,heat:0,models:["Prop_Bush_Berry"],rr:1.6,snd:"rustle",sp:1.4},mushroom_patch:{ar:"\u0641\u0637\u0631 \u0628\u0631\u064A",en:"Wild mushrooms",vb:["\u0627\u0642\u0637\u0641","Pick"],flat:{s:1,y:[["mushroom",1,3]]},resp:72,noise:0,heat:0,models:["Prop_Mushrooms_Red","Prop_Mushrooms_Brown"],rr:1.1,snd:"rustle",sp:1},bird_nest:{ar:"\u0639\u0634 \u0637\u064A\u0648\u0631",en:"Bird nest",vb:["\u062E\u0630","Take"],flat:{s:2,y:[["egg",1,2]]},resp:96,noise:6,heat:.5,models:["Prop_Bird_Nest"],rr:2.2,snd:"rustle",child:!0},wild_hive:{ar:"\u062E\u0644\u064A\u0629 \u0646\u062D\u0644",en:"Wild beehive",vb:["\u062E\u0630 \u0627\u0644\u0639\u0633\u0644","Take honey"],flat:{s:4,y:[["honey",1,1]],sting:[.5,5]},resp:168,noise:5,heat:.4,models:["Prop_Beehive_Wild","Prop_Hive"],rr:2.2,snd:"rustle",child:!0},pond:{ar:"\u0628\u0631\u0643\u0629 \u0645\u0627\u0621",en:"Pond",vb:["\u0627\u0633\u062D\u0628 \u0645\u0627\u0621","Draw water"],flat:{s:2.2,y:[["water_dirty",1,1]]},uses:8,every:3,resp:0,noise:1,heat:0,models:["Prop_Pond"],rr:4.1,snd:"splash",nocol:!0,sp:4.6},seep:{ar:"\u0645\u0633\u062A\u0646\u0642\u0639 \u0635\u063A\u064A\u0631",en:"Seep",vb:["\u0627\u0633\u062D\u0628 \u0645\u0627\u0621","Draw water"],flat:{s:2.2,y:[["water_dirty",1,1]]},uses:4,every:4,resp:0,noise:1,heat:0,models:["Prop_Puddle"],rr:1.8,snd:"splash",nocol:!0,sp:2.4},well:{ar:"\u0628\u0626\u0631 \u0642\u062F\u064A\u0645\u0629",en:"Old well",vb:["\u0627\u0633\u062D\u0628 \u0645\u0627\u0621 \u0646\u0638\u064A\u0641","Draw clean water"],flat:{s:3.5,y:[["water_clean",1,1]]},uses:3,every:8,resp:0,noise:6,heat:.4,models:["Prop_Well_Stone","Prop_Well_Wood","Prop_Well"],needRope:!0,rr:2,snd:"splash",sp:2.6},scrap_pile:{ar:"\u0643\u0648\u0645\u0629 \u062E\u0631\u062F\u0629",en:"Scrap heap",vb:["\u0641\u062A\u0651\u0634","Scavenge"],cls:"pick",hands:{s:3.6,y:[["scrap",1,2],["nails",1,2,.25]],cut:[.3,3]},stone:{s:2.4,y:[["scrap",2,3],["nails",2,2,.35]]},metal:{s:1.2,y:[["scrap",2,4],["nails",2,2,.5]]},resp:96,noise:8,heat:.3,models:["Prop_Scrap_Metal_Pile","Prop_Scrap_Pile"],rr:1.4,snd:"clank",sp:1.4},rag_pile:{ar:"\u0643\u0648\u0645\u0629 \u0642\u0645\u0627\u0634",en:"Rag pile",vb:["\u0627\u062C\u0645\u0639","Gather"],flat:{s:1.2,y:[["cloth",1,2]]},resp:72,noise:0,heat:0,models:["Prop_Rag_Pile"],rr:1.3,snd:"rustle",sp:1}},tw={branch:[6,12,14,8],loose_stone:[4,8,8,4],fiber_plant:[3,8,8,6],dead_tree:[0,6,8,10],acacia:[0,3,5,3],palm:[0,1,2,1],rock_outcrop:[0,2,6,7],flint_vein:[0,1,2,2],clay_bank:[0,2,1,0],herb_bush:[0,1,3,3],berry_bush:[0,1,2,1],mushroom_patch:[0,0,2,2],scrap_pile:[0,2,5,6],rag_pile:[1,3,4,3]},m_={stone_axe:["axe",1],axe:["axe",2],stone_pick:["pick",1],pickaxe:["pick",2],knife:["knife",1]},Bg={axe:["\u0641\u0623\u0633","an axe"],pick:["\u0645\u0639\u0648\u0644","a pick"],knife:["\u0633\u0643\u064A\u0646","a knife"]},An=[],qd=new Map,nw=new Be,iw=new Xt,sw=new F,rw=new F,aw=new Be().makeScale(0,0,0),g_=(n,e)=>{let t=Math.hypot(n,e);return t<10?0:t<18?1:t<27?2:3},dp=[[2.4,8.2],[10,18],[18,27],[27,32.5]];function Ch(n,e,t=90,i=0,s=Math.PI*2){let[r,a]=dp[n];for(let o=0;o<t;o++){let l=Math.sqrt(Ut(r*r,a*a)),c=Ut(i,s),h=Math.cos(c)*l,u=Math.sin(c)*l;if(Gd(h,u,e))return[h,u]}return null}function kg(n,e,t,i={}){let s=$d[n],r=h=>h[Math.floor(Ss()*h.length)],a={full:r(i.models||s.models)};s.felled&&(a.down=r(s.felled)),s.regrow&&(a.sap=s.regrow),s.stage2&&(a.s2=r(s.stage2));let o=Ut(0,6.283),l=s.big?Ut(.9,1.15):Ut(.9,1.1),c={type:n,nd:s,x:e,z:t,yaw:o,sc:i.sc||l,y0:i.y||0,names:a,st:"full",respH:0,sapH:0,uses:s.uses||0,nextH:0,rr:s.rr,parent:i.parent||null,kids:[],slot:{},cols:{},id:An.length};return i.parent?i.parent.kids.push(c):Br.push({x:e,z:t,r:s.sp||1}),An.push(c),c}function ow(n,e){let t=ke.props[n.names[e]];if(!t||n.nd.nocol)return[];let i=Math.cos(n.yaw),s=Math.sin(n.yaw),r=[];for(let[a,o,l]of t.colliders){let c={x:n.x+(a*i+o*s)*n.sc,z:n.z+(-a*s+o*i)*n.sc,r:l*n.sc,kind:n.names[e],dead:!0};qa(c),r.push(c)}return r}function Ri(n,e){n.st=e;for(let[t,i]of Object.entries(n.slot))i.m.im.setMatrixAt(i.i,t===e?nw.compose(sw.set(n.x,n.y0,n.z),iw.setFromAxisAngle(ep,n.yaw),rw.setScalar(n.sc)):aw),i.m.dirty=!0;for(let[t,i]of Object.entries(n.cols))for(let s of i)s.dead=t!==e}function lw(){let n=new Map;for(let e of An)for(let[t,i]of Object.entries(e.names))if(Za(i)&&ke.props[i].lit){let s=n.get(i)||{c:0,big:!1};s.c++,s.big=s.big||!!e.nd.big,n.set(i,s)}else delete e.names[t];for(let[e,t]of n){let i=new ls(ke.props[e].lit,Ii,t.c);i.castShadow=t.big,i.receiveShadow=!0,i.frustumCulled=!1,i.count=t.c,He.add(i),qd.set(e,{im:i,i:0,dirty:!0})}for(let e of An)for(let[t,i]of Object.entries(e.names)){let s=qd.get(i);e.slot[t]={m:s,i:s.i++},e.cols[t]=ow(e,t)}for(let e of An)Ri(e,"full");Ur()}function Ur(){for(let n of qd.values())n.dirty&&(n.im.instanceMatrix.needsUpdate=!0,n.dirty=!1)}function cw(n){let e=null,t=0;for(let i of p.slots){if(!i)continue;let s=m_[i.id];s&&s[0]===n&&s[1]>t&&(t=s[1],e=i)}return e?{item:e,tier:t===2?"metal":"stone"}:{item:null,tier:"hands"}}function __(n){let e=n.nd;if(e.uses&&n.uses<=0)return{ok:!1,why:C("\u0646\u0634\u0641\u062A. \u0627\u0631\u062C\u0639 \u0628\u0639\u062F\u064A\u0646","Dry for now. Come back later")};if(e.needRope&&!Ct("rope"))return{ok:!1,why:C("\u062A\u062D\u062A\u0627\u062C \u062D\u0628\u0644 \u0641\u064A \u0627\u0644\u0634\u0646\u0637\u0629","Needs a rope in your bag")};if(e.flat)return{ok:!0,s:e.flat.s,y:e.flat.y,tool:null,tier:"hands",sting:e.flat.sting};let t=cw(e.cls),i=e[t.tier];return i?{ok:!0,s:i.s,y:i.y,tool:t.item,tier:t.tier,cut:i.cut}:{ok:!1,why:C(`\u062A\u062D\u062A\u0627\u062C ${Bg[e.cls][0]}`,`Needs ${Bg[e.cls][1]}`)}}function hw(n){let e=n.n,t=n.plan,i=e.nd,s=!1,r=!1,a=[];for(let[l,c,h,u]of t.y)u!==void 0&&Math.random()>=u||a.push([l,Od(c,h)]);for(let[l,c]of a){let h=Ts(l,c);h>0&&(s=!0,De(`+${h} ${Zt(l)}`)),h<c&&(r=!0)}if(a.length&&!s){De(C("\u0627\u0644\u0634\u0646\u0637\u0629 \u0645\u0645\u062A\u0644\u0626\u0629","Bag is full"),"bad"),Le.click();return}r&&De(C("\u0627\u0644\u0634\u0646\u0637\u0629 \u0645\u0645\u062A\u0644\u0626\u0629","Bag is full"),"bad"),Le.pick(),p.gathered=(p.gathered||0)+1,t.tool&&Jd(t.tool,Math.max(1,Math.round(t.s/.6))),t.cut&&Math.random()<t.cut[0]&&($h(t.cut[1]),De(C("\u062C\u0631\u062D\u062A\u0643 \u0627\u0644\u062E\u0631\u062F\u0629","The scrap cut you"),"bad")),t.sting&&Math.random()<t.sting[0]&&($h(t.sting[1]),De(C("\u0644\u0633\u0639\u062A\u0643 \u0627\u0644\u0646\u062D\u0644!","Stung by bees!"),"bad"));let o=gl();if(i.uses){p.flags.drew=1,e.uses--,(e.nextH<=o||e.nextH===0)&&(e.nextH=o+i.every),e.uses<=0&&De(C("\u0646\u0634\u0641\u062A","Dry now"));return}if(i.tree){uw(e);return}if(i.stages&&e.st==="full"&&e.names.s2){Ri(e,"s2"),Ur(),di(e.x,.8,e.z,10,10132118,3,3);return}e.respH=o+i.resp*ln(.9,1.15),Ri(e,"gone"),Ur()}var Va=[];function uw(n){let e=n.nd,t=gl(),i=ke.props[n.names.full];if(i&&i.lit){let s=Ya(n.names.full);s.position.set(n.x,0,n.z),s.rotation.y=n.yaw,s.scale.setScalar(n.sc),He.add(s);let r=n.x-B.x,a=n.z-B.z,o=Math.hypot(r,a)||1;Va.push({g:s,t:0,ax:a/o,az:-r/o,y:n.yaw})}n.respH=t+e.resp*ln(.9,1.15),n.sapH=t+(n.respH-t)*.6,Ri(n,n.names.down?"down":"gone");for(let s of n.kids)s.parentGone=!0,Ri(s,"gone");Ur(),di(n.x,1.2,n.z,16,7031339,4,3),Le.crash&&Le.crash(),p.shake=Math.min(.5,p.shake+.25),Js(n.x,n.z,e.noise+4,!1)}function fw(n){for(let e=Va.length-1;e>=0;e--){let t=Va[e];t.t+=n;let i=Math.min(1,t.t/1.1),s=i*i;t.g.quaternion.setFromAxisAngle(Yi.set(t.ax,0,t.az),s*1.45).multiply(d_.setFromAxisAngle(ep,t.y)),t.t>3.2&&(t.g.position.y=-(t.t-3.2)*.8),t.t>4.4&&(He.remove(t.g),Va.splice(e,1))}}function pp(){let n=gl(),e=!1;for(let t of An){let i=t.nd;if(i.uses){t.uses<i.uses&&n>=t.nextH&&(t.uses++,t.nextH=n+i.every);continue}if(t.st==="gone"||t.st==="down"||t.st==="sap"){if(t.parentGone){t.parent.st==="full"&&(t.parentGone=!1,Ri(t,"full"),e=!0);continue}if(t.st==="down"&&t.names.sap&&n>=t.sapH&&n<t.respH&&(Ri(t,"sap"),e=!0),n>=t.respH&&Math.hypot(t.x-B.x,t.z-B.z)>3){Ri(t,"full"),e=!0;for(let s of t.kids)s.parentGone&&(s.parentGone=!1,Ri(s,"full"))}}}e&&Ur()}var zg=["Prop_Car_Sedan_A","Prop_Car_Sedan_B","Prop_Car_Sedan_C","Prop_Car_Hatch","Prop_SUV_A","Prop_SUV_B","Prop_Van_A","Prop_Pickup_A","Prop_Pickup_B","Prop_Army_Jeep","Prop_Car_Wreck_Burnt","Prop_Car_Wreck_Flipped"],eu=[],dw=[],Es=[],il=(n,e)=>{let t=n*Math.PI/180;return[Math.cos(t)*e,Math.sin(t)*e]},Ed=(n,e)=>Math.atan2(-n,-e);function pw(){Te.fireO=Oa("Prop_Campfire",0,0,0),Te.fireG=Rh(1.1,.3,1.1,0,.15,0),He.add(Te.fireG),Vn.push({kind:"fire",x:0,z:0,r:2.7});let n=Te.bench,e=Te.tent;Te.spawn={x:e.x+2.6,z:e.z+3},Te.benchV=["Prop_Workbench_L1","Prop_Workbench_L2","Prop_Workbench_L3"].map(S=>Oa(S,n.x,n.z,n.yaw)),Vn.push({kind:"bench",x:n.x,z:n.z,r:3}),Te.tentV=["Prop_Tent_Torn","Prop_Tent_Small","Prop_Tent_Large"].map(S=>Oa(S,e.x,e.z,e.yaw)),Vn.push({kind:"tent",x:e.x,z:e.z,r:3});let t=Te.grill;Te.grillO=J1(),Te.grillO.position.set(t.x,0,t.z),Te.grillO.rotation.y=t.yaw,He.add(Te.grillO),Te.grillG=Rh(1,.7,.55,t.x,.35,t.z),Te.grillG.rotation.y=t.yaw,He.add(Te.grillG),Te.grillCol={x:t.x,z:t.z,r:.55,kind:"grill"},qa(Te.grillCol),Vn.push({kind:"grill",x:t.x,z:t.z,r:2.3});let i=Te.store;Te.storeO=Oa("Prop_Storage_Chest",i.x,i.z,i.yaw,1),Te.storeG=Rh(1.1,.8,.8,i.x,.4,i.z),Te.storeG.rotation.y=i.yaw,He.add(Te.storeG),Vn.push({kind:"storage",x:i.x,z:i.z,r:2.3});let s=Te.barrel;Te.barrelO=Oa("Prop_Water_Barrel",s.x,s.z,0),Te.water=Ir(.5,.03,.5,s.x,.95,s.z,4891615,.5),He.add(Te.water),Vn.push({kind:"barrel",x:s.x,z:s.z,r:2.1});let r=0;for(let S=0;S<18;S++){if([2,3,8,9,14,15].includes(S))continue;let x=(S*20+5)*Math.PI/180,b=Math.cos(x)*9,N=Math.sin(x)*9,P=Math.atan2(-Math.cos(x),-Math.sin(x)),D=Oa("Prop_Sandbags",b,N,P),k=Rh(2.2,.35,.6,b,.18,N);k.rotation.y=P,He.add(k);let W={i:r,x:b,z:N,d:D,g:k};Te.sand.push(W),Vn.push({kind:"sand",x:b,z:N,r:2.4,i:r,slot:W}),r++}Ws("start",2.4,3.3,.3,{respawn:!1,fixed:[{t:"item",id:"cloth",n:2},{t:"item",id:"dates",n:2},{t:"item",id:"water_dirty",n:1}]});for(let[S,x]of[[-3.4,2.6],[6.4,2.8]])vs("Prop_Lamp",S,x,Ut(0,6.28),1,{spacing:1.4});Te.flame=ke.props.Prop_Campfire&&ke.props.Prop_Campfire.glow?null:Ya("Prop_Flame"),Te.flame&&He.add(Te.flame);let a={},o=(S,x,b,N)=>{let P=kg(S,x,b,N);return(a[S]||(a[S]=[0,0,0,0]))[g_(x,b)]++,P},l=(S,x,b,N)=>[S+Math.cos(N)*b,x+Math.sin(N)*b],[c,h]=[13,-7];o("pond",c,h,{models:["Prop_Pond"]});for(let S=0;S<5;S++)o("fiber_plant",...l(c,h,3.9,S*1.25+.4),{models:["Prop_Reeds"]});o("clay_bank",...l(c,h,4.7,1)),o("clay_bank",...l(c,h,4.7,3.5)),o("berry_bush",...l(c,h,5.4,5.2)),o("flint_vein",...l(c,h,4.9,2.2)),o("palm",...l(c,h,6.2,.3));for(let S of[2.6,4.1,5.6])o("acacia",...l(c,h,7.4,S));let[u,f]=[-17,15];o("well",u,f,{models:[ka($d.well.models)||"Prop_Well"]}),o("acacia",u+3.4,f+2.4),o("acacia",u-3.2,f-2.7),o("palm",u+1.8,f-3.9),o("herb_bush",u+3.3,f-2.2),o("rag_pile",u-2.9,f+3.1),o("seep",...il(200,21));for(let[S,x]of[[235,15.5],[120,22],[345,19]]){let[b,N]=il(S,x);dw.push({x:b,z:N}),vs("Prop_Hare_Tracks",b,N,Ut(0,6.28),1,{collide:!1}),Vn.push({kind:"track",x:b,z:N,r:2.6}),Br.push({x:b,z:N,r:1.2})}for(let[S,x,b]of[[40,26,40],[220,29,220]]){let[N,P]=il(S,x),[D,k]=il(b,33),W=Ed(D,k);vs(ka([S<100?"Prop_Crypt_A":"Prop_Mausoleum_B","Prop_Crypt_A","Prop_Crypt"]),D,k,W,1,{spacing:4.6}),Ws("chest",D+Math.sin(W)*3.4,k+Math.cos(W)*3.4,W);let L={x:N,z:P,graves:[],t:8,risen:0};for(let $=-6;$<=6;$+=3.3)for(let Y=-6;Y<=6;Y+=3.5){let V=N+$+Ut(-.6,.6),ie=P+Y+Ut(-.6,.6);if(Math.hypot(V-N,ie-P)>6.6||Math.hypot(V,ie)>Ei-2||Math.hypot(V,ie)<18||!Gd(V,ie,1.2)||Ss()<.22)continue;let X=Ss(),ee=ka(X<.62?[["Prop_Gravestone_A","Prop_Gravestone_B","Prop_Gravestone_C","Prop_Gravestone_D"][Math.floor(Ss()*4)],"Prop_Tombstone"]:X<.85?["Prop_Grave_Mound","Prop_Ledger"]:["Prop_Gravestone_Broken","Prop_TombstoneBroken"]);vs(ee,V,ie,Ut(-.22,.22),Ut(.9,1.15),{spacing:1}),L.graves.push({x:V,z:ie+1.1,used:!1})}eu.push(L)}let d=[[["Prop_Najdi_House_A","Prop_Najdi_House_B"],2,"cabinet"],[["Prop_Ruin_House_A","Prop_Ruin_House_B"],2,"fridge"],[["Prop_Shack_A","Prop_Shack_C"],1,"crate"],[["Prop_Container_A","Prop_Container_B"],2,null],[["Prop_Generator_Shed"],2,null],[["Prop_Outhouse"],1,null],[["Prop_Shack_B","Prop_Cabin_Wood_A"],3,"bag"],[["Prop_Ruin_Wall_A","Prop_Ruin_Wall_C"],3,null],[["Prop_Ruin_Pillars"],2,null],[["Prop_Ruin_Wall_B"],3,null]];for(let[S,x,b]of d){let N=S.filter(Za);if(!N.length)continue;let P=N[Math.floor(Ss()*N.length)],D=ke.props[P],k=D.meta&&D.meta.size||[4,4,3],W=Math.hypot(k[0],k[1])/2,[L,$]=dp[x];if(L+W>Ei-1.5)continue;let Y=Math.min($,Ei-1.5-W),V=null;for(let se=0;se<160&&!V;se++){let be=Ut(Math.max(L,9+W),Y),Fe=Ut(0,6.283),K=Math.cos(Fe)*be,he=Math.sin(Fe)*be;Gd(K,he,W+.8)&&(V=[K,he])}if(!V)continue;let[ie,X]=V,ee=Ed(ie,X)+Ut(-.35,.35);if(vs(P,ie,X,ee,1,{spacing:W+.6}),b){let se=k[1]/2+1.3;Ws(b,ie+Math.sin(ee)*se,X+Math.cos(ee)*se,ee+Ut(-.3,.3))}}let g=[["cabinet",0,1],["crate",1,1],["bag",1,1],["crate",2,2],["bag",2,1],["medcab",2,1],["supply",2,1],["crate",3,1],["supply",3,1],["remains",3,2]];for(let[S,x,b]of g)for(let N=0;N<b;N++){let P=Ch(x,2.2,160);P&&Ws(S,P[0],P[1],Ut(0,6.28))}for(let S of[1,2,3]){let x=Ch(S,3.6,160);if(x){let b=Ut(0,6.28);vs(ka([zg[Math.floor(Ss()*zg.length)],"Prop_Car"]),x[0],x[1],b,1,{spacing:3.2}),Ws("car",x[0],x[1],b)}}for(let[S,x]of[[130,31],[300,32]]){let[b,N]=il(S,x);Ws("police",b,N,Ed(b,N))}for(let S=0;S<5;S++){let x=Ch(S<2?2:3,1.6,100);x&&k1(x[0],x[1])}let v=["dead_tree","acacia","palm","rock_outcrop","scrap_pile","flint_vein","clay_bank","berry_bush","herb_bush","mushroom_patch"],_=S=>{for(let x=0;x<4;x++)for(let b of S){let N=tw[b][x]-(a[b]&&a[b][x]||0);for(let P=0;P<N;P++){let D=Ch(x,$d[b].sp||1,120);D&&o(b,D[0],D[1])}}};_(v),_(["branch","loose_stone","fiber_plant","rag_pile"]);let m=(S,x,b,N)=>{let P=Ut(0,6.28);return kg(S,x.x+Math.cos(P)*N,x.z+Math.sin(P)*N,{parent:x,y:b})};for(let S of An.filter(x=>x.type==="palm")){let x=m("date_cluster",S,3.9,1.3);x.rr=1.7}let w=An.filter(S=>S.type==="acacia"||S.type==="dead_tree");for(let S=w.length-1;S>0;S--){let x=Math.floor(Ss()*(S+1));[w[S],w[x]]=[w[x],w[S]]}w.slice(0,4).forEach(S=>{let x=m("bird_nest",S,2.5,1);x.rr=1.5}),w.slice(4,6).forEach(S=>{let x=m("wild_hive",S,2.3,1);x.rr=1.5});for(let[S,x]of[[-10,0],[11,-3],[0,14],[-8,-15],[12,-17],[-22,4],[20,3],[-4,29],[14,25],[-24,-17],[24,-15],[0,-26]])vs("Prop_Lamp",S,x,Ut(0,6.28),1,{spacing:1.6});let E=Ei+.8,T=Math.round(Math.PI*2*E/2.1);for(let S=0;S<T;S++){let x=S/T*Math.PI*2;vs("Prop_Fence",Math.cos(x)*E,Math.sin(x)*E,Math.atan2(-Math.cos(x),-Math.sin(x)),1,{collide:!1})}let R=ka(["Prop_Spruce_Small","Prop_Pine_C","Prop_DeadTree"]);for(let S=0;S<90;S++){let x=Ut(0,6.28),b=Ut(Ei+2.5,Ei+14);vs(R,Math.cos(x)*b,Math.sin(x)*b,Ut(0,6.28),Ut(1,1.7),{collide:!1})}O1(),lw()}function mw(n){if(p.phase==="night")for(let e of eu){if(Math.hypot(e.x-B.x,e.z-B.z)>26||Math.hypot(B.x,B.z)<18||(e.t-=n,e.t>0)||(e.t=ln(20,35),e.risen>=Math.min(8,2+Math.floor(p.day/3))))continue;let t=e.graves.filter(r=>!r.used&&Math.hypot(r.x-B.x,r.z-B.z)>4.5);if(!t.length)continue;let i=tp(t);i.used=!0,e.risen++;let s=tu(Vp(),i.x,i.z,"rising");s.grave=!0}}function mp(){for(let n of eu){n.risen=0,n.t=ln(8,18);for(let e of n.graves)e.used=!1}}function Wn(){let n=p.base,e=Math.max(1,n.bench)-1;Te.benchV.forEach((s,r)=>{s.obj.visible=r===e;for(let a of s.cols)a.dead=r!==e});let t=Te.benchV[0].obj;e===0&&(up(t,n.bench===0),t.rotation.z=n.bench===0?.16:0,t.position.y=n.bench===0?-.05:0);let i=n.tent===0?0:n.tent>=2?2:1;Te.tentV.forEach((s,r)=>{s.obj.visible=r===i;for(let a of s.cols)a.dead=r!==i}),Te.grillO.visible=n.grill,Te.grillG.visible=!n.grill,Te.grillO.traverse(s=>{s.name==="coal"&&(s.visible=n.fire>0)}),Te.grillCol.dead=!n.grill,Te.fireO.obj.visible=!!n.fireB,Te.fireG.visible=!n.fireB;for(let s of Te.fireO.cols)s.dead=!n.fireB;Te.fireO.obj.traverse(s=>{s.isMesh&&s.material===pl&&(s.visible=n.fire>0)}),Te.storeO.obj.visible=n.storage,Te.storeG.visible=!n.storage;for(let s of Te.storeO.cols)s.dead=!n.storage;for(let s of Te.sand){let r=n.sand.includes(s.i);s.d.obj.visible=r,s.g.visible=!r;for(let a of s.d.cols)a.dead=!r}Te.water.visible=n.water>0}var Pt={fists:{kind:"melee",dmg:1.2,rate:.5,arc:100,reach:1.6,knock:.5,noise:3,heat:.2,dur:0,rank:0,tier:"common"},stick:{kind:"melee",dmg:1.9,rate:.48,arc:110,reach:1.95,knock:.6,noise:4,heat:.3,dur:28,rank:1,tier:"common"},spear:{kind:"melee",dmg:2.9,rate:.62,arc:46,reach:3,knock:.7,noise:4,heat:.4,dur:40,rank:2,tier:"uncommon"},bat:{kind:"melee",dmg:3.1,rate:.5,arc:125,reach:2,knock:1.4,noise:6,heat:.5,dur:70,rank:2,tier:"uncommon"},machete:{kind:"melee",dmg:3.8,rate:.38,arc:140,reach:2.3,knock:.7,noise:4,heat:.4,dur:110,rank:3,tier:"rare"},pistol:{kind:"gun",dmg:2,rate:.34,noise:20,heat:1.2,ammo:1,dur:100,spread:.04,life:.75,speed:42,rank:3,tier:"common",sfx:"pistol",muzzle:.36},axe:{kind:"melee",dmg:3.2,rate:.55,arc:130,reach:2.1,knock:.9,noise:6,heat:.5,dur:90,rank:3,tier:"uncommon"},stone_axe:{kind:"melee",dmg:2.4,rate:.52,arc:115,reach:1.9,knock:.7,noise:5,heat:.4,dur:45,rank:1,tier:"common"},stone_pick:{kind:"melee",dmg:2,rate:.56,arc:100,reach:1.9,knock:.6,noise:5,heat:.4,dur:40,rank:1,tier:"common"},knife:{kind:"melee",dmg:1.8,rate:.32,arc:90,reach:1.4,knock:.3,noise:2,heat:.15,dur:35,rank:1,tier:"common"},pickaxe:{kind:"melee",dmg:2.8,rate:.6,arc:110,reach:2,knock:.9,noise:6,heat:.5,dur:80,rank:2,tier:"uncommon"},katana:{kind:"melee",dmg:4.4,rate:.34,arc:160,reach:2.4,knock:.6,noise:4,heat:.4,dur:70,rank:5,tier:"epic"},shotgun:{kind:"gun",dmg:1.1,pellets:6,rate:.85,noise:32,heat:4,ammo:2,durCost:2,dur:40,spread:.22,life:.3,speed:42,rank:4,tier:"rare",sfx:"shotgun",muzzle:.86},rifle:{kind:"gun",dmg:4.5,rate:.26,noise:34,heat:3,ammo:1,dur:55,spread:.025,life:.95,speed:62,pierce:1,rank:4,tier:"rare",sfx:"rifle",muzzle:.68}},gp=()=>({fire:0,fireB:!1,bench:0,tent:0,grill:!1,storage:!1,water:1,waterH:0,sand:[1,7],store:[],bagUp:!1}),p={running:!1,over:!1,paused:!1,hp:100,hunger:80,thirst:70,energy:90,kills:0,deaths:0,shake:0,t:0,hurtT:0,bag:[],bagCap:tt.bagBase,slots:[null,null,null,null],sel:-1,torch:!0,jamT:0,healT:0,healFrom:0,healTo:0,healDur:1.4,startH:Lr,totalH:0,clockH:Lr,phase:dl(Lr),day:1,heat:0,hordeCd:0,hordeT:0,hordeDir:{x:1,z:0},noiseLvl:0,looted:0,popT:0,tickT:0,search:null,play:0,pity:0,gathered:0,sleptDay:0,emerge:null,safeT:0,awayNote:null,started:0,got:{},flags:{},obj:0,base:gp(),sleep:null,act:null,actT:0,saveT:0,custom:!1},xt=[],qs=[],B=null,$i=new Set,Ce={mx:0,mz:0,ax:0,az:1,firing:!1,manualAimT:0,aimAt:-99},Ph=new F,Pr=new F;var Ct=n=>G1(p.bag,n);function Ts(n,e){let t=lp(p.bag,p.bagCap,n,e);return t>0&&(p.got[n]=(p.got[n]||0)+t,It()),t}function Ks(n,e){let t=H1(p.bag,n,e);return It(),t}var zr=n=>{for(let e of Object.keys(n))Ks(e,n[e])},ys=(n,e=0,t=.35)=>new Nn({color:n,roughness:.55,metalness:t,emissive:e});function ct(n,e,t,i,s,r,a){let o=new rt(new dn(n,e,t),a);return o.position.set(i,s,r),o.castShadow=!0,o}function Hg(){let n=ys(10135219,0,.8),e=ys(2303531),t=ys(7031339,0,.05),i=ys(14937589,1714746,.9),s=ys(2895670),r=ys(13219978,0,0),a={};a.pistol=new yt,a.pistol.add(ct(.06,.09,.26,0,0,.2,e),ct(.05,.12,.07,0,-.09,.12,s),ct(.04,.04,.1,0,.02,.33,n)),a.shotgun=new yt,a.shotgun.add(ct(.05,.06,.8,0,0,.46,n),ct(.06,.1,.34,0,-.01,0,t),ct(.075,.07,.22,0,-.06,.4,t),ct(.05,.05,.5,0,-.07,.46,e)),a.axe=new yt,a.axe.add(ct(.05,.05,.95,0,0,.38,t),ct(.03,.22,.18,0,.09,.78,n),ct(.06,.07,.07,0,0,.7,e)),a.katana=new yt,a.katana.add(ct(.025,.07,1,0,0,.62,i),ct(.045,.045,.3,0,0,0,s));let o=new rt(new Ro(.075,.075,.02,14).rotateX(Math.PI/2),n);o.position.set(0,0,.16),a.katana.add(o),a.stick=new yt,a.stick.add(ct(.045,.045,.85,0,0,.36,t),ct(.06,.06,.05,0,0,.8,t)),a.spear=new yt,a.spear.add(ct(.035,.035,1.55,0,0,.55,t),ct(.05,.03,.26,0,0,1.4,n),ct(.055,.05,.05,0,0,1.22,r)),a.bat=new yt,a.bat.add(ct(.04,.04,.35,0,0,.12,t),ct(.08,.08,.55,0,0,.62,t),ct(.03,.03,.03,.045,0,.7,n),ct(.03,.03,.03,-.045,.01,.6,n),ct(.03,.03,.03,0,.045,.78,n)),a.stone_axe=new yt,a.stone_axe.add(ct(.05,.05,.85,0,0,.34,t),ct(.09,.16,.2,0,.07,.72,ys(9277328,0,.1)),ct(.06,.06,.06,0,0,.62,r)),a.stone_pick=new yt,a.stone_pick.add(ct(.05,.05,.85,0,0,.34,t),ct(.05,.05,.5,0,.05,.74,ys(9277328,0,.1)),ct(.06,.06,.06,0,0,.7,r)),a.pickaxe=new yt,a.pickaxe.add(ct(.05,.05,.95,0,0,.38,t),ct(.05,.06,.6,0,.05,.8,n)),a.knife=new yt,a.knife.add(ct(.03,.06,.34,0,0,.3,ys(6121072,0,.3)),ct(.04,.04,.14,0,0,.08,s)),a.machete=new yt,a.machete.add(ct(.03,.11,.72,0,0,.58,i),ct(.045,.05,.26,0,0,.1,s),ct(.04,.04,.05,0,0,.2,n));for(let l of Object.keys(a))a[l].visible=!1;return a}var _p=[null,"#f1c9a5","#d9a47a","#b97c52","#8a5636","#5b3a24"],xp=[null,"#3f6b4a","#3a4f7a","#7a3a3a","#4a4a4f","#c9b787"],vp=[null,"#2f3a2c","#2b3446","#5a4a36","#1e1e22","#6b6e57"],gw=["helmet","cap","beanie","shemagh","ghutra","bandana","hair","hairlong","curly","none"],_w=[null,"#1b1713","#4a3222","#8a6a3a","#b8b0a0","#8a2a20"],xw={helmet:["\u062E\u0648\u0630\u0629","Helmet"],cap:["\u0643\u0627\u0628","Cap"],beanie:["\u0642\u0628\u0639\u0629","Beanie"],shemagh:["\u0634\u0645\u0627\u063A","Shemagh"],ghutra:["\u063A\u062A\u0631\u0629","Ghutra"],bandana:["\u0628\u0627\u0646\u062F\u0627\u0646\u0627","Bandana"],hair:["\u0634\u0639\u0631 \u0642\u0635\u064A\u0631","Short hair"],hairlong:["\u0634\u0639\u0631 \u0637\u0648\u064A\u0644","Long hair"],curly:["\u0634\u0639\u0631 \u0645\u062C\u0639\u062F","Curly hair"],none:["\u0628\u062F\u0648\u0646","None"]},x_={skin:0,jacket:0,pants:0,hair:0,head:"cap",beard:"stubble",vest:!1,pack:!0,goggles:!1,name:""},_t={...x_};try{Object.assign(_t,JSON.parse(localStorage.getItem("gw3dLook")||"{}"))}catch{}var Ga=()=>{try{localStorage.setItem("gw3dLook",JSON.stringify(_t))}catch{}},Ms=(n,e)=>new Nn({name:n,color:new we(e),roughness:.85});function vw(n){let e=[],t=(s,r,a,o,l,c=0,h=0)=>{let u=new rt(s,r);return u.position.set(a,o,l),u.rotation.set(c,0,h),e.push(u),u},i=(s,r=14,a=10,o=Math.PI*2,l=Math.PI)=>new Co(s,r,a,0,o,0,l);if(n==="hair")t(i(.138,14,10,Math.PI*2,Math.PI*.55),Ms("g_hair","#1b1713"),0,.16,0);else if(n==="cap")t(i(.142,14,10,Math.PI*2,Math.PI*.5),Ms("g_cap","#2f5d3a"),0,.19,0),t(new dn(.2,.02,.14),Ms("g_cap","#2f5d3a"),0,.2,.15);else if(n==="shemagh"||n==="ghutra"){let s=n==="ghutra"?"#f3f1ec":"#c8342f",r=n==="ghutra"?"#e4e0d6":"#f1ece4";t(i(.148,16,12,Math.PI*2,Math.PI*.62),Ms("g_cloth",s),0,.17,-.005),t(new dn(.34,.28,.06),Ms("g_cloth",s),0,.02,-.13),t(new dn(.06,.24,.2),Ms("g_cloth",s),.15,.04,-.03),t(new dn(.06,.24,.2),Ms("g_cloth",s),-.15,.04,-.03),t(new dn(.2,.012,.06),Ms("g_trim",r),0,.2,.13);let a=t(new Po(.14,.014,6,20),Ms("g_igal","#15161a"),0,.23,-.005,Math.PI/2);a.name="igal"}return e}var yw={helmet:"H_Helmet",cap:"H_Cap",beanie:"H_Beanie",shemagh:"H_Shemagh",ghutra:"H_Ghutra",bandana:"H_Bandana",hair:"H_Hair_Short",hairlong:"H_Hair_Long",curly:"H_Hair_Curly",none:null},Mw={none:null,stubble:"B_Stubble",beard:"B_Beard"};function bw(n){ke.hero=n,ke.playerClips=n.animations;let e=[];n.scene.traverse(t=>{if(/^(P_|H_|B_)/.test(t.name)){let i=t.name.replace(/_\d+$/,"");e.includes(i)||e.push(i)}}),ke.heroParts=e,ke.playerProto=yp()}function yp(){if(!ke.hero)return Sw();let n=new Set(["P_Body","P_Jacket","P_Pants","P_Boots"]);_t.vest&&n.add("P_Vest"),_t.pack&&n.add("P_Pack"),_t.goggles&&n.add("H_Goggles");let e=yw[_t.head];e&&n.add(e);let t=Mw[_t.beard||"none"];t&&n.add(t);let i=v_(Ar(ke.hero.scene),l=>n.has(l)||!/^(P_|H_|B_)/.test(l),ke.heroParts),s=_p[_t.skin],r=xp[_t.jacket],a=vp[_t.pants],o=_w[_t.hair||0];return i.traverse(l=>{if(!l.isMesh&&!l.isSkinnedMesh)return;let c=Array.isArray(l.material)?l.material:[l.material];for(let h of c){if(!h.color||Tp(h))continue;let u=h.name;u==="skin"&&s?h.color.set(s):(u==="jacket"||u==="shirt")&&r?h.color.set(r):u==="pants"&&a?h.color.set(a):u==="hair"&&o&&h.color.set(o)}}),i}function Sw(){let n=ke.playerSrc.clone(!0),e=[];_t.head!=="helmet"&&e.push("P_Helmet","P_Rim","P_Goggles","P_Strap"),_t.vest||e.push("P_Vest","P_Pouch0","P_Pouch1","P_Pouch2");for(let o of e){let l=n.getObjectByName(o);l&&l.parent&&l.parent.remove(l)}let t=n.getObjectByName("P_Neck");if(t)for(let o of vw(_t.head))t.add(o);let i=_p[_t.skin],s=xp[_t.jacket],r=vp[_t.pants];return h_(n,{tint:(o,l)=>{o==="p_skin"&&i?l.set(i):o==="p_jacket"&&s?l.set(s):o==="p_pants"&&r&&l.set(r)},cast:!0})}function Ih(){let n=B,e=n?{x:n.x,z:n.z,yaw:n.yaw}:null;n&&(He.remove(n.obj),He.remove(n.blob));let t=ke.playerProto;ke.playerProto=yp(),B=Mp(),e&&Object.assign(B,e),t&&!ke.hero&&t.traverse(i=>{i.isMesh&&i.geometry&&i.geometry.dispose()}),B.obj.position.set(B.x,0,B.z),As()}var Gg={stick:"W_Stick",spear:"W_Spear_Wood",bat:"W_Bat_Nails",machete:"W_Machete",axe:"W_Axe_Iron",katana:"W_Machete",pistol:"W_Pistol",shotgun:"W_Shotgun",rifle:"W_Rifle_Hunting",stone_axe:"W_Axe_Stone",hatchet:"W_Hatchet",pickaxe:"W_Pickaxe",stone_pick:"W_Pickaxe",club:"W_Branch_Club",torch:"W_Torch",knife:"W_Knife_Hunting",hammer:"W_Hammer",crowbar:"W_Crowbar",stone_spear:"W_Spear_Stone",revolver:"W_Revolver",ak:"W_Rifle_Assault"},ww=n=>{let e=ke.props[n];if(!e)return null;let t=new yt;if(e.lit){let i=new rt(e.lit,Ii);i.castShadow=!0,t.add(i)}return e.glow&&t.add(new rt(e.glow,pl)),t.userData.len=e.meta&&e.meta.len||.8,t};function Mp(){let n=ke.hero?Ar(ke.playerProto):ke.playerProto.clone(!0),e=new Ta(n),t={};for(let f of ke.playerClips)t[f.name]=e.clipAction(f);t.Idle.play(),t.Run.setEffectiveWeight(0).play(),t.Walk.setEffectiveWeight(0).play();let i,s,r=[],a,o=null;if(ke.hero){if(o=n.getObjectByName("Hand_R"),i=new yt,s=new St,i.add(s),o){n.updateMatrixWorld(!0);let d=new Xt;o.getWorldQuaternion(d),i.quaternion.copy(d.invert()),i.position.set(...Tw),o.add(i)}else n.add(i);a={};for(let d of Object.keys(Pt)){let g=Gg[d]?ww(Gg[d]):null;g&&(a[d]=g,i.add(g))}let f=Hg();for(let d of Object.keys(f))a[d]||(a[d]=f[d],i.add(f[d]));i.userData.base=i.position.clone(),s.userData.base=s.position.clone()}else{i=n.getObjectByName("P_Rifle"),i.userData.base=i.position.clone(),s=n.getObjectByName("P_Muzzle"),s.userData.base=s.position.clone(),r=i.children.filter(f=>f.isMesh),a=Hg();for(let f of Object.keys(a))i.add(a[f])}let l=new xr(16773324,140,24,.5,.7,1.4);l.position.set(0,1.5,.2);let c=new St;c.position.set(0,.2,9),n.add(l,c),l.target=c;let h=new ps(16757575,0,9,2);h.position.set(0,1.3,.9),n.add(h),He.add(n);let u=new rt(l_,o_);return u.scale.set(1.5,1,1.5),u.position.y=.03,He.add(u),{obj:n,mixer:e,acts:t,rifle:i,rifleMeshes:r,held:a,muzzle:s,spot:l,flash:h,blob:u,hand:o,skinned:!!ke.hero,w:{Idle:1,Walk:0,Run:0},act:null,x:0,z:0,yaw:0,speed:0,cd:0,recoil:0,flashT:0,swingT:1,swingDir:1,r:.45,anim:"Idle"}}var Tw=[0,.05,0];function cl(n,e,t=1){if(n.anim=e,n.acts[e].timeScale=t,!n.skinned)for(let i of["Idle","Run","Walk"])n.acts[i].setEffectiveWeight(i===e?1:0)}function Yd(n,e,t=!1,i=1){let s=n.acts[e];!n.skinned||!s||n.act&&n.act.a===s&&t||(n.act&&n.act.a.stop(),s.reset(),s.enabled=!0,s.setLoop(t?Yo:qo,1/0),s.clampWhenFinished=!0,s.timeScale=i,s.setEffectiveWeight(0),s.play(),n.act={name:e,a:s,t:0,dur:s.getClip().duration/i,loop:t})}function Ew(n,e){n.act&&(!e||n.act.name===e)&&n.act.loop&&(n.act.loop=!1,n.act.t=Math.max(n.act.t,n.act.dur-.15))}function bp(n,e){if(!n.skinned)return;let t=0;if(n.act){n.act.t+=e;let{dur:i}=n.act;n.act.loop&&n.act.t>i&&(n.act.t-=i),t=Math.min(1,n.act.t/.07)*(n.act.loop?1:Math.min(1,Math.max(0,(i-n.act.t)/.14))),n.act.a.setEffectiveWeight(t),!n.act.loop&&n.act.t>=i&&(n.act.a.stop(),n.act=null,t=0)}for(let i of["Idle","Walk","Run"]){let s=i===n.anim?1:0;n.w[i]+=(s-n.w[i])*Math.min(1,e*10),n.acts[i].setEffectiveWeight(n.w[i]*(1-t))}}var Vh=()=>{let n=p.slots[p.sel];return n?{id:n.id,def:Pt[n.id],item:n}:{id:"fists",def:Pt.fists,item:null}};function As(){if(!B)return;let n=Vh();for(let t of B.rifleMeshes)t.visible=n.id==="rifle";for(let t of Object.keys(B.held))B.held[t].visible=t===n.id;let e=B.held[n.id];if(B.skinned){let t=e&&e.userData.len?Math.max(.3,e.userData.len):n.def.muzzle||.5;B.muzzle.position.set(0,.03,t)}else B.muzzle.position.copy(B.muzzle.userData.base),n.def.muzzle&&(B.muzzle.position.z=n.def.muzzle)}var Aw={walker:{hp:6,speed:1.5,wander:.55,sight:11,r:.5,dmg:8,scale:1,anim:1},runner:{hp:4,speed:3.5,wander:.7,sight:14,r:.45,dmg:6,scale:.92,anim:1.9},brute:{hp:22,speed:1.2,wander:.5,sight:11,r:.85,dmg:22,scale:1.55,anim:.85}},Rw=(()=>{let n=document.createElement("canvas");n.width=n.height=64;let e=n.getContext("2d");e.font="bold 54px sans-serif",e.textAlign="center",e.textBaseline="middle",e.lineWidth=7,e.strokeStyle="#fff",e.strokeText("!",32,34),e.fillStyle="#e8261f",e.fillText("!",32,34);let t=new ks(n);return t.colorSpace=Dt,t})(),Sp=[];for(let n=0;n<8;n++){let e=new ga(new pr({map:Rw,depthTest:!1,transparent:!0,fog:!1}));e.visible=!1,e.renderOrder=10,He.add(e),Sp.push({sp:e,t:0,z:null})}function wp(n){let e=Sp.find(t=>t.t<=0);e&&(e.t=1.1,e.z=n,e.sp.visible=!0)}function Cw(n){for(let e of Sp){if(e.t<=0)continue;if(e.t-=n,e.t<=0||!e.z||e.z.state==="dead"){e.t=0,e.sp.visible=!1;continue}let t=Math.min(1,(1.1-e.t)*8);e.sp.position.set(e.z.x,2.5*e.z.def.scale+Math.sin(p.t*14)*.05,e.z.z),e.sp.scale.setScalar(.35+.65*t)}}var Wh=[],Tp=n=>n.emissive&&n.emissive.r+n.emissive.g+n.emissive.b>.01;function Pw(n,e){if(Tp(n)){let i=new Gt({color:n.emissive.clone().multiplyScalar(n.emissiveIntensity||1),toneMapped:!1,fog:!0});return i.name=n.name,i}let t=new Nn({color:n.color.clone(),vertexColors:e,roughness:.82,metalness:.05});return t.name=n.name,t}function Iw(n,e){for(let t=n;t;t=t.parent){let i=t.name.replace(/_\d+$/,"");if(e.includes(t.name))return t.name;if(e.includes(i))return i}return null}function v_(n,e,t){let i=[];n.traverse(s=>{if(!(s.isMesh||s.isSkinnedMesh))return;let r=Iw(s,t);if(r&&!e(r)){i.push(s);return}let a=Array.isArray(s.material)?s.material:[s.material],o=!!s.geometry.attributes.color,l=a.map(c=>Pw(c,o));s.material=Array.isArray(s.material)?l:l[0],s.castShadow=!0,s.receiveShadow=!1,s.frustumCulled=!1,s.userData.part=r});for(let s of i)s.parent&&s.parent.remove(s);return n}function Lw(n){ke.zombieClips=n.animations;let e=[],t=ke.zmeta&&ke.zmeta.variants||{};for(let i of Object.keys(t))e.push(i);e.length||n.scene.traverse(i=>{if(/^Z_/.test(i.name)){let s=i.name.replace(/_\d+$/,"");e.includes(s)||e.push(s)}});for(let i of e){let s=v_(Ar(n.scene),a=>a===i,e),r=/Runner/i.test(i)?"runner":/Brute|Bloat/i.test(i)?"brute":/Soldier/i.test(i)?"soldier":"walker";Wh.push({name:i,root:s,kind:r,h:t[i]&&t[i].h||1.8,sc:t[i]&&t[i].scale||1})}}function Nw(n){let e=n.name;n.color&&(e==="skin"?n.color.offsetHSL(ln(-.03,.03),ln(-.12,.04),ln(-.07,.05)):e==="shirt"||e==="jacket"||e==="cloth"?n.color.offsetHSL(ln(-.5,.5),ln(-.1,.05),ln(-.06,.04)):e==="pants"&&n.color.offsetHSL(ln(-.05,.05),ln(-.1,.05),ln(-.05,.03)))}function Ep(n,e,t=!1,i=.2){let s=n.acts[e]||n.acts.Walk;!s||n.cur===s||(s.reset(),s.enabled=!0,s.setLoop(t?qo:Yo,1/0),s.clampWhenFinished=t,s.setEffectiveWeight(1),s.play(),n.cur&&n.cur.crossFadeTo(s,i,!1),n.cur=s)}function Ad(n,e){if(n.skinned){Ep(n,e);return}n.acts.Walk.setEffectiveWeight(e==="Walk"?1:0),n.acts.Attack.setEffectiveWeight(e==="Attack"?1:0),n.acts.Idle.setEffectiveWeight(e==="Idle"?1:0)}function Ti(n,e){n.state!==e&&(n.state=e,n.stateT=0,e==="attack"?(Ad(n,"Attack"),Le.zattack(n.x,n.z),n.skinned||n.acts.Attack.reset().play(),n.atkT=0):e==="idle"||e==="rising"?Ad(n,"Idle"):e==="chase"&&n.skinned&&n.acts.Run&&(n.def.run||n.horde)?Ep(n,"Run"):Ad(n,"Walk"))}function Dw(n){let e=Wh.filter(i=>i.kind===n),t=e.length?e:Wh.filter(i=>i.kind==="walker");return t[Math.floor(Math.random()*t.length)]}function tu(n,e,t,i="idle"){let s=Aw[n],r,a=[],o=!1,l=s.scale,c="";if(Wh.length){let g=Dw(n);r=Ar(g.root),o=!0,c=g.name,l=g.sc*.92*(.96+Math.random()*.1),r.traverse(v=>{if(!(v.isMesh||v.isSkinnedMesh))return;let m=(Array.isArray(v.material)?v.material:[v.material]).map(w=>{let E=w.clone();return Nw(E),E.emissive&&!Tp(E)&&a.push(E),E});v.material=Array.isArray(v.material)?m:m[0]})}else{let g=n==="brute"?3:n==="runner"?2:1+Math.floor(Math.random()*2)-(Math.random()<.4?1:0);r=zd[Qt(g,0,zd.length-1)].clone(!0);let v=Ii.clone();r.traverse(_=>{_.isMesh&&_.material===Ii&&(_.material=v)}),a.push(v),l=s.scale*(.95+Math.random()*.1)}r.scale.setScalar(l),r.rotation.order="YXZ";let h=new Ta(r),u={};for(let g of ke.zombieClips)u[g.name]=h.clipAction(g);let f={obj:r,mixer:h,acts:u,blob:null,mats:a,skinned:o,vname:c,cur:null,type:n,def:s,hp:s.hp,x:e,z:t,yaw:Math.random()*6.28,state:"",stateT:0,atkT:0,deadT:0,wob:Math.random()*6,r:s.r,tx:e,tz:t,lostT:0,horde:!1,flashT:0,riseT:0};o||(u.Walk.play(),u.Walk.time=Math.random()*1,u.Attack.setEffectiveWeight(0).play(),u.Idle.setEffectiveWeight(0).play()),He.add(r);let d=new rt(l_,o_);return d.scale.set(l*1.5,1,l*1.5),d.position.y=.03,He.add(d),f.blob=d,r.position.set(e,0,t),d.position.set(e,.03,t),xt.push(f),Ti(f,i),o&&f.cur&&(f.cur.time=Math.random()*f.cur.getClip().duration),i==="rising"&&(f.blob.visible=!1,f.obj.position.y=-2.2,di(e,.2,t,16,5916208,3,3)),i==="idle"&&(f.stateT=-Math.random()*3),f}var Zd=(n,e,t,i)=>{for(let s of n.mats)s.emissive.setRGB(e,t,i)};function Xh(n){n.state==="chase"||n.state==="attack"||n.state==="dead"||n.state==="rising"||(Ti(n,"chase"),wp(n),Math.random()<.6&&Le.growl(n.x,n.z))}function Js(n,e,t,i=!0){p.noiseLvl=Math.max(p.noiseLvl,t);for(let s of xt){if(s.state==="dead"||s.state==="rising")continue;let r=Math.hypot(s.x-n,s.z-e);r>t||(r<t*.5?Xh(s):s.state!=="chase"&&s.state!=="attack"&&(s.tx=n+(Math.random()-.5)*4,s.tz=e+(Math.random()-.5)*4,s.state!=="investigate"&&(Ti(s,"investigate"),Math.random()<.4&&wp(s))))}i&&t>=15&&Uw(n,e,t)}var Ap=[];for(let n=0;n<5;n++){let e=new rt(p_,new Gt({color:16771504,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1,fog:!1}));e.visible=!1,e.position.y=.09,He.add(e),Ap.push({m:e,t:0,r:1})}function Uw(n,e,t){let i=Ap.find(s=>s.t<=0);i&&(i.t=.7,i.r=t,i.m.position.x=n,i.m.position.z=e,i.m.visible=!0)}function Fw(n){for(let e of Ap){if(e.t<=0)continue;e.t-=n;let t=1-Math.max(0,e.t)/.7;e.m.scale.setScalar(Math.max(.5,e.r*(.15+.85*t))),e.m.material.opacity=.4*(1-t),e.t<=0&&(e.m.visible=!1)}}var _l=200,Pi=new ls(new dn(.12,.12,.12),new Gt({toneMapped:!1}),_l);Pi.instanceMatrix.setUsage(_f);Pi.frustumCulled=!1;var Rp=[];for(let n=0;n<_l;n++)Rp.push({life:0,p:new F,v:new F,s:1});Pi.setColorAt(0,new we(1,1,1));He.add(Pi);var Lh=0,Wa=new Be,Vg=new we,nu=new Be().makeScale(0,0,0);for(let n=0;n<_l;n++)Pi.setMatrixAt(n,nu);function di(n,e,t,i,s,r=4,a=3){for(let o=0;o<i;o++){let l=Rp[Lh],c=Lh;Lh=(Lh+1)%_l,l.life=.5+Math.random()*.5,l.p.set(n,e,t);let h=Math.random()*Math.PI*2,u=Math.random()*r;l.v.set(Math.cos(h)*u,a*(.4+Math.random()),Math.sin(h)*u),l.s=.6+Math.random()*.9,Vg.set(s).offsetHSL(0,0,(Math.random()-.5)*.15),Pi.setColorAt(c,Vg)}Pi.instanceColor&&(Pi.instanceColor.needsUpdate=!0)}function Ow(n){for(let e=0;e<_l;e++){let t=Rp[e];if(t.life<=0)continue;t.life-=n,t.v.y-=14*n,t.p.addScaledVector(t.v,n),t.p.y<.05&&(t.p.y=.05,t.v.multiplyScalar(.4),t.v.y=0);let i=t.life>0?t.s*Math.min(1,t.life*3):0;Wa.makeScale(i,i,i),Wa.setPosition(t.p),Pi.setMatrixAt(e,Wa),t.life<=0&&Pi.setMatrixAt(e,nu)}Pi.instanceMatrix.needsUpdate=!0}var iu=40,su=[],Rd=0,ul=new ls(new Fi(1,1).rotateX(-Math.PI/2),new Gt({map:rp("rgba(120,10,16,.85)","rgba(120,10,16,0)"),transparent:!0,depthWrite:!1}),iu);ul.frustumCulled=!1;He.add(ul);for(let n=0;n<iu;n++)su.push({x:0,z:0,s:0,age:99}),ul.setMatrixAt(n,nu);function Bw(n,e,t){let i=su[Rd];Rd=(Rd+1)%iu,i.x=n,i.z=e,i.s=t,i.age=0}function kw(n){for(let e=0;e<iu;e++){let t=su[e];if(t.age>60)continue;t.age+=n;let i=t.age<45?Math.min(1,t.age*6):Math.max(0,1-(t.age-45)/15);Wa.makeScale(t.s*i,1,t.s*i),Wa.setPosition(t.x,.02+e*4e-4,t.z),ul.setMatrixAt(e,t.age>60?nu:Wa)}ul.instanceMatrix.needsUpdate=!0}var zw=56,ru=[],Hw=new dn(.05,.05,1.1).translate(0,0,-.55),Gw=new Gt({color:16770458,toneMapped:!1});for(let n=0;n<zw;n++){let e=new rt(Hw,Gw);e.visible=!1,He.add(e),ru.push({m:e,on:!1,x:0,z:0,y:1.1,dx:0,dz:0,life:0,speed:40,dmg:1,pierce:0,last:null})}function Vw(n){B.muzzle.getWorldPosition(Yi);let e=Yi.x,t=Yi.y,i=Yi.z;for(let s=0;s<(n.pellets||1);s++){let r=ru.find(u=>!u.on);if(!r)break;let a=(Math.random()*2-1)*n.spread,o=Math.cos(a),l=Math.sin(a),c=Ce.ax*o-Ce.az*l,h=Ce.ax*l+Ce.az*o;r.on=!0,r.life=n.life,r.speed=n.speed,r.dmg=n.dmg,r.pierce=n.pierce||0,r.last=null,r.x=e,r.z=i,r.y=t,r.dx=c,r.dz=h,r.m.visible=!0,r.m.rotation.y=Math.atan2(c,h)+Math.PI,r.m.position.set(r.x,r.y,r.z)}B.recoil=1,B.flashT=.05,B.flash.intensity=n.pellets?22:14,p.shake=Math.min(.5,p.shake+(n.pellets?.14:.05))}function Wg(n,e,t,i,s,r,a){let o=t-n,l=i-e,c=o*o+l*l,h=c>0?((s-n)*o+(r-e)*l)/c:0;h=Qt(h,0,1);let u=n+o*h-s,f=e+l*h-r;return u*u+f*f<=a*a?h:-1}function Ww(n){for(let e of ru){if(!e.on)continue;let t=e.speed*n,i=e.x+e.dx*t,s=e.z+e.dz*t,r=-1,a=null,o=null;for(let c of xt){if(c.state==="dead"||c.state==="rising"||c===e.last)continue;let h=Wg(e.x,e.z,i,s,c.x,c.z,c.r+.05);h>=0&&(r<0||h<r)&&(r=h,a=c)}for(let c of ml){if(c.dead)continue;let h=Wg(e.x,e.z,i,s,c.x,c.z,c.r+.05);h>=0&&(r<0||h<r)&&(r=h,a=null,o=c)}let l=!1;r<0&&Jh(i,s,1.5,c=>{!c.dead&&c.kind!=="barrel"&&(i-c.x)**2+(s-c.z)**2<c.r*c.r&&(l=!0)}),a?(Pp(a,e.dmg,e.dx,e.dz),e.pierce>0?(e.pierce--,e.dmg*=.6,e.last=a,e.x=i,e.z=s,e.m.position.set(e.x,e.y,e.z)):e.on=!1):o?(o.hp--,di(o.x,1,o.z,5,8257359,2,2),Le.clank(o.x,o.z),o.hp<=0&&Cp(o),e.on=!1):l||(e.life-=n)<=0||Math.hypot(i,s)>Ei+4?(l&&di(i,e.y,s,3,13620184,2,2),e.on=!1):(e.x=i,e.z=s,e.m.position.set(e.x,e.y,e.z)),e.on||(e.m.visible=!1)}}function Cp(n){n.dead=!0,He.remove(n.obj),Le.boom(n.x,n.z),di(n.x,.8,n.z,40,8257359,9,7),di(n.x,.8,n.z,16,16757575,7,6),p.shake=.9,p.heat+=15,Js(n.x,n.z,38);for(let t of xt)t.state!=="dead"&&t.state!=="rising"&&Math.hypot(t.x-n.x,t.z-n.z)<6&&Pp(t,9,t.x-n.x,t.z-n.z,!0);for(let t of ml)!t.dead&&t!==n&&Math.hypot(t.x-n.x,t.z-n.z)<5&&(t.hp=0,setTimeout(()=>!t.dead&&Cp(t),140));Math.hypot(B.x-n.x,B.z-n.z)<3.2&&$h(15);let e=B.flash;e.position.set(n.x-B.x,2,n.z-B.z),e.intensity=30,B.flashT=.12,setTimeout(()=>e.position.set(0,1.3,.9),120)}function Pp(n,e,t,i,s,r=.18){if(n.state==="dead"||n.state==="rising")return;n.hp-=e;let a=Math.hypot(t,i)||1;n.x+=t/a*r,n.z+=i/a*r,n.flashT=.1,di(n.x,1.1,n.z,4,7213076,2.5,2.5),s||Le.hit(n.x,n.z),n.state!=="chase"&&n.state!=="attack"&&Xh(n),n.hp<=0&&Xw(n)}function Xw(n){if(n.state="dead",n.deadT=0,Zd(n,0,0,0),n.skinned&&n.acts.Death?Ep(n,"Death",!0,.08):n.skinned||(n.acts.Walk.paused=!0,n.acts.Attack.paused=!0,n.acts.Idle.paused=!0),p.kills++,Le.die(n.x,n.z),di(n.x,1,n.z,14,6257218,4,4),Bw(n.x,n.z,1.6+Math.random()*1.2),qs.push(n),qs.length>14){let e=qs.shift();Ys(e)}}function Ys(n){He.remove(n.obj),He.remove(n.blob);for(let t of n.mats)t.dispose();let e=xt.indexOf(n);e>=0&&xt.splice(e,1)}function $h(n){p.over||p.sleep||(p.hp=Math.max(0,p.hp-n),p.hurtT=.35,p.shake=Math.min(.6,p.shake+.25),Le.hurt(),ne("hurt").style.opacity="1",ut.fn&&Tn(),p.search=null,It(),p.hp<=0&&Hp())}var Xg=0;function Hr(n,e=1800){let t=ne("banner");t.textContent=n,t.classList.add("show"),clearTimeout(Xg),Xg=setTimeout(()=>t.classList.remove("show"),e)}function De(n,e=""){let t=ne("feed"),i=document.createElement("div");for(i.className="toast "+e,i.textContent=n,t.appendChild(i);t.children.length>4;)t.removeChild(t.firstChild);setTimeout(()=>i.remove(),2700)}var $w={fists:'<svg viewBox="0 0 36 20"><rect x="11" y="3" width="14" height="13" rx="4"/></svg>',stick:'<svg viewBox="0 0 36 20"><path d="M7 18L29 4"/></svg>',spear:'<svg viewBox="0 0 36 20"><path d="M5 18L27 6"/><path d="M26 2l7 5-8 2z"/></svg>',bat:'<svg viewBox="0 0 36 20"><path d="M6 18L24 7"/><path d="M22 5l9 3-2 4z"/></svg>',machete:'<svg viewBox="0 0 36 20"><path d="M6 17L20 8"/><path d="M19 7c5-4 10-4 12-1-4 4-9 6-12 8z"/></svg>',pistol:'<svg viewBox="0 0 36 20"><path d="M7 4h22v6H18l-2 7h-5l2-7H7z"/></svg>',axe:'<svg viewBox="0 0 36 20"><path d="M7 18L25 3"/><path d="M22 2c6 1 9 5 9 9-5-1-9-4-9-9z"/></svg>',katana:'<svg viewBox="0 0 36 20"><path d="M6 18L30 3"/><circle cx="8" cy="16" r="2.4"/></svg>',shotgun:'<svg viewBox="0 0 36 20"><path d="M3 8h30v4H13l-3 6H6l2-6H3z"/></svg>',rifle:'<svg viewBox="0 0 36 20"><path d="M2 9h32v3H15l-2 6H9l2-6H2z"/></svg>',stone_axe:'<svg viewBox="0 0 36 20"><path d="M7 18L25 3"/><path d="M21 2l9 3-3 6-8-4z"/></svg>',stone_pick:'<svg viewBox="0 0 36 20"><path d="M7 18L24 6"/><path d="M14 3c6-1 14 1 18 6-8-2-13-2-18-6z"/></svg>',pickaxe:'<svg viewBox="0 0 36 20"><path d="M7 18L24 6"/><path d="M12 2c7-1 16 1 21 7-9-3-15-3-21-7z"/></svg>',knife:'<svg viewBox="0 0 36 20"><path d="M8 17L18 9"/><path d="M17 8c5-4 10-4 12-2-3 4-8 6-12 7z"/></svg>'},ei=n=>n.max||Pt[n.id].dur;function Qs(){let n=ne("slots");n.innerHTML="",p.slots.forEach((e,t)=>{let i=document.createElement("div");i.className="slot"+(e?" r-"+Pt[e.id].tier:" empty")+(e&&t===p.sel?" on":""),i.innerHTML=`<span class="k">${t+1}</span>${e?$w[e.id]:""}<div class="db"><i></i></div>`,i.addEventListener("pointerdown",s=>{s.stopPropagation(),Rn(),Kd(t)}),n.appendChild(i)}),au()}function au(){let n=ne("slots").children;p.slots.forEach((e,t)=>{let i=n[t];if(!i)return;let s=e?Qt(e.dur/Pt[e.id].dur,0,1):0;i.querySelector(".db i").style.transform=`scaleX(${s})`,i.classList.toggle("warn",!!e&&s<.25)})}function Kd(n){!p.slots[n]||p.sel===n||(p.sel=n,p.jamT=0,As(),Qs(),Le.click())}var $g=()=>p.slots.some(n=>n&&Pt[n.id].kind==="gun");function It(){ne("hpNum").textContent=Math.ceil(p.hp),ne("hpFill").style.transform=`scaleX(${p.hp/100})`;let n=Ct("ammo"),e=Ct("medkit")+Ct("bandage");ne("nAmmo").textContent=n,ne("nMed").textContent=e,ne("nBag").textContent=`${p.bag.length}/${p.bagCap}`,ne("chipAmmo").style.display=$g()||n>0?"":"none",ne("chipAmmo").classList.toggle("low",$g()&&n===0),ne("chipMed").classList.toggle("low",e===0),ne("chipBag").classList.toggle("low",p.bag.length>=p.bagCap);for(let[t,i]of[["nHunger",p.hunger],["nThirst",p.thirst],["nEnergy",p.energy]]){let s=ne(t);s.firstElementChild.nextElementSibling.firstElementChild.style.transform=`scaleX(${Qt(i/100,0,1)})`,s.classList.toggle("low",i<22)}}function xl(n,e=1,t=null){let i=Pt[n],s=t!=null?t:Math.max(5,Math.round(i.dur*e)),r=vn().w[n],a=p.slots.findIndex(l=>!l);if(a<0)return De(C("\u062E\u0627\u0646\u0627\u062A \u0627\u0644\u0623\u0633\u0644\u062D\u0629 \u0645\u0645\u062A\u0644\u0626\u0629. \u0627\u0631\u0645\u0650 \u0633\u0644\u0627\u062D\u064B\u0627 \u0645\u0646 \u0627\u0644\u0634\u0646\u0637\u0629","Weapon slots are full. Drop one from the bag"),"bad"),!1;p.slots[a]={id:n,dur:s,max:i.dur};let o=p.slots[p.sel];return(!o||i.rank>Pt[o.id].rank)&&(p.sel=a),De(i.rank>=4?C(`\u0633\u0644\u0627\u062D \u0646\u0627\u062F\u0631: ${r}!`,`Rare weapon: ${r}!`):`+ ${r}`,i.rank>=4?"rare":""),Le.pick(),As(),Qs(),It(),!0}function y_(){let n=-1,e=-1;return p.slots.forEach((t,i)=>{t&&Pt[t.id].rank>e&&(e=Pt[t.id].rank,n=i)}),n}function qw(n){let e=p.slots[n];e&&(De(vn().broke(vn().w[e.id]),"bad"),Le.snap(),p.slots[n]=null,p.sel=y_(),p.jamT=0,As(),Qs())}function Jd(n,e){n.dur-=e,n.dur<=0?qw(p.slots.indexOf(n)):au()}function M_(n){let e=En[n].use;return!e||!p.running||p.sleep||p.healT>0?!1:e.hp>0&&!e.hunger&&!e.thirst&&p.hp>=99.5?(De(C("\u0635\u062D\u062A\u0643 \u0643\u0627\u0645\u0644\u0629","Health is full")),!1):e.hunger&&!e.thirst&&!e.hp&&p.hunger>96?(De(C("\u0645\u0648 \u062C\u0648\u0639\u0627\u0646","Not hungry")),!1):e.thirst&&!e.hunger&&!e.hp&&p.thirst>96?(De(C("\u0645\u0648 \u0639\u0637\u0634\u0627\u0646","Not thirsty")),!1):Ks(n,1)?(e.hunger&&(p.hunger=Qt(p.hunger+e.hunger,0,100)),e.thirst&&(p.thirst=Qt(p.thirst+e.thirst,0,100)),e.hp>0?(p.healT=e.time||.7,p.healDur=p.healT,p.healFrom=p.hp,p.healTo=Math.min(100,p.hp+e.hp),ne("healBar").style.display="block",Le.heal()):e.hp<0&&(p.hp=Math.max(1,p.hp+e.hp),p.hurtT=.3,ne("hurt").style.opacity="1",Le.hurt(),De(C("\u062D\u0633\u0651\u064A\u062A \u0628\u0645\u063A\u0635...","Your stomach turns..."),"bad")),(e.hunger||e.thirst)&&(Le.eat(),De(`${Zt(n)}`)),It(),!0):!1}function b_(){if(p.hp>=99.5){De(C("\u0635\u062D\u062A\u0643 \u0643\u0627\u0645\u0644\u0629","Health is full"));return}let n=p.hp<55?["medkit","bandage"]:["bandage","medkit"];for(let e of n)if(Ct(e)>0){M_(e);return}De(C("\u0645\u0627 \u0639\u0646\u062F\u0643 \u0639\u0644\u0627\u062C","No healing items"),"bad")}var ut={fn:null,target:null},Wt={};function jn(n,e=null){ut.fn=n,ut.target=e,p.search=null,ne("panel").classList.add("show"),Ip(),Le.click()}function Tn(){ut.fn=null,ut.target=null,ne("panel").classList.remove("show")}function Ip(){ut.fn&&(ne("pCard").innerHTML=ut.fn())}ne("panel").addEventListener("pointerdown",n=>{n.target===ne("panel")&&Tn()});ne("pCard").addEventListener("click",n=>{let e=n.target.closest("[data-a]");if(!e||e.disabled)return;Rn();let t=Wt[e.dataset.a];t&&t(e.dataset.i,e.dataset.j),ut.fn&&Ip()});var js=(n,e,t,i,s)=>`<div class="it"><i class="dot" style="background:${n}"></i><div class="nm">${e}${t?`<small>${t}</small>`:""}</div>${i?`<span class="ct">${i}</span>`:""}${s||""}</div>`,Rt=(n,e,t="",i="",s=!1,r="")=>`<button class="${i}" data-a="${e}" data-i="${t}" data-j="${r}"${s?" disabled":""}>${n}</button>`,Ki=(...n)=>`<div class="cardfoot">${n.join("")}${Rt(C("\u0625\u063A\u0644\u0627\u0642","Close"),"close","","cbtn")}</div>`;Wt.close=()=>Tn();var Lp=n=>Math.round(n.dur/ei(n)*100)+"%";function S_(n){let e=n.items.map((t,i)=>t.t==="weapon"?js("#cbd5e1",vn().w[t.id],`${C("\u0633\u0644\u0627\u062D","Weapon")} \xB7 ${Math.round(t.dur/Pt[t.id].dur*100)}%`,"",Rt(C("\u062E\u0630","Take"),"take",i,"go")):js(En[t.id].col,Zt(t.id),"","\xD7"+t.n,Rt(C("\u062E\u0630","Take"),"take",i,"go"))).join("")||`<div class="sub">${C("\u0641\u0627\u0636\u064A","Empty")}</div>`;return`<h2>${al(n)}</h2><div class="sub">${C("\u062E\u0630 \u0627\u0644\u0644\u064A \u062A\u062D\u062A\u0627\u062C\u0647 \u0648\u062E\u0644\u0651 \u0627\u0644\u0628\u0627\u0642\u064A","Take what you need, leave the rest")} \xB7 ${C("\u0627\u0644\u0634\u0646\u0637\u0629","Bag")} ${p.bag.length}/${p.bagCap}</div>${e}${Ki(Rt(C("\u062E\u0630 \u0627\u0644\u0643\u0644","Take all"),"takeAll","","cbtn go",!n.items.length))}`}function w_(n){(!n||!n.items||!n.items.length)&&(Yw(n),Tn()),It()}Wt.take=n=>{let e=ut.target;if(!e||!e.items)return;let t=e.items[+n];if(t){if(t.t==="weapon")xl(t.id,1,t.dur)&&e.items.splice(+n,1);else{let i=Ts(t.id,t.n);i>0?(Le.pick(),De(`+${i} ${Zt(t.id)}`),t.n-=i,t.n<=0&&e.items.splice(+n,1)):De(C("\u0627\u0644\u0634\u0646\u0637\u0629 \u0645\u0645\u062A\u0644\u0626\u0629","Bag is full"),"bad")}w_(e)}};Wt.takeAll=()=>{let n=ut.target;if(!(!n||!n.items)){for(let e=n.items.length-1;e>=0;e--){let t=n.items[e];if(t.t==="weapon")xl(t.id,1,t.dur)&&n.items.splice(e,1);else{let i=Ts(t.id,t.n);i>0&&(t.n-=i,t.n<=0&&n.items.splice(e,1))}}n.items.length?De(C("\u0628\u0642\u064A \u0623\u063A\u0631\u0627\u0636 \u0645\u0627 \u0627\u062A\u0633\u0639 \u0644\u0647\u0627 \u0645\u0643\u0627\u0646","Some items did not fit"),"bad"):Le.pick(),w_(n)}};function Yw(n){n.kind==="corpse"?fp(n):Qh(n,!0)}function Zw(n){n.revealed=!0,n.items=Y1(n),Le.open(),n.kind!=="corpse"&&n.kind!=="start"&&(p.looted++,Js(n.x,n.z,6,!1)),jn(()=>S_(n),n)}function vl(){let n=`<h2>${C("\u0627\u0644\u0634\u0646\u0637\u0629","Bag")} <small style="opacity:.6;font-size:13px">${p.bag.length}/${p.bagCap}</small></h2>`;n+=`<div class="sub">${C("\u062C\u0648\u0639","Food")} ${Math.round(p.hunger)}% \xB7 ${C("\u0639\u0637\u0634","Water")} ${Math.round(p.thirst)}% \xB7 ${C("\u0637\u0627\u0642\u0629","Rest")} ${Math.round(p.energy)}%</div>`,p.bag.length||(n+=`<div class="sub">${C("\u0627\u0644\u0634\u0646\u0637\u0629 \u0641\u0627\u0636\u064A\u0629","The bag is empty")}</div>`),p.bag.forEach((t,i)=>{let s=En[t.id].use;n+=js(En[t.id].col,Zt(t.id),s?z1(t.id):"","\xD7"+t.n,(s?Rt(C("\u0627\u0633\u062A\u062E\u062F\u0645","Use"),"use",i,"go"):"")+Rt(C("\u0627\u0631\u0645\u0650","Drop"),"drop",i))});let e=p.slots.map((t,i)=>t?js("#cbd5e1",vn().w[t.id],`${C("\u0645\u062A\u0627\u0646\u0629","Durability")} ${Lp(t)}`,"",(T_.includes(t.id)?Rt(C("\u0635\u0644\u0651\u062D","Fix"),"repairS",i,"go",!Ct("stone")||!Ct("fiber")||ei(t)-t.dur<1):"")+Rt(C("\u0627\u0631\u0645\u0650","Drop"),"dropW",i)):"").join("");return e&&(n+=`<h3>${C("\u0627\u0644\u0623\u0633\u0644\u062D\u0629","Weapons")}</h3>${e}`),n+Ki(Rt(C("\u0627\u0644\u0635\u0646\u0627\u0639\u0629","Craft"),"openCraft","","cbtn"))}var T_=["stone_axe","stone_pick","knife"];Wt.repairS=n=>{let e=p.slots[+n];if(!e||!T_.includes(e.id)||!Ct("stone")||!Ct("fiber"))return;let t=Pt[e.id].dur;Ks("stone",1),Ks("fiber",1),e.max=Math.max(t*tt.repairFloor,ei(e)-t*tt.repairLoss),e.dur=Math.min(ei(e),e.dur+18),Le.craft(),au(),It()};Wt.use=n=>{let e=p.bag[+n];e&&M_(e.id)};Wt.drop=n=>{let e=p.bag[+n];e&&(p.bag.splice(+n,1),De(C(`\u0631\u0645\u064A\u062A ${Zt(e.id)}`,`Dropped ${Zt(e.id)}`)),It())};Wt.dropW=n=>{p.slots[+n]&&(p.slots[+n]=null,p.sel===+n&&(p.sel=y_()),As(),Qs(),It())};Wt.openCraft=()=>jn(()=>Fr());var E_=()=>{p.running&&!p.sleep&&jn(vl)},Fh=(n,e=.8)=>Vn.find(t=>t.kind===n&&Math.hypot(t.x-B.x,t.z-B.z)<t.r+e);function A_(n){let e=n.st.startsWith("bench")?+n.st.slice(5):0,t=p.base;if(e){if(!Fh("bench"))return{ok:!1,why:C("\u0639\u0646\u062F \u0627\u0644\u0648\u0631\u0634\u0629","At the workbench")};if(t.bench<e)return{ok:!1,why:C(`\u0627\u0644\u0648\u0631\u0634\u0629 \u0645\u0633\u062A\u0648\u0649 ${e}`,`Workbench level ${e}`)}}if(n.st==="fire"){if(!t.fireB)return{ok:!1,why:C("\u0627\u0628\u0646\u0650 \u0627\u0644\u0646\u0627\u0631 \u0623\u0648\u0644","Build the fire first")};if(!Fh("fire"))return{ok:!1,why:C("\u0639\u0646\u062F \u0627\u0644\u0646\u0627\u0631","At the campfire")};if(t.fire<.5)return{ok:!1,why:C("\u0623\u0634\u0639\u0644 \u0627\u0644\u0646\u0627\u0631 \u0623\u0648\u0644","Light the fire first")}}if(n.st==="grill"){if(!t.grill)return{ok:!1,why:C("\u0627\u0628\u0646\u0650 \u0627\u0644\u0641\u0631\u0646 \u0627\u0644\u0637\u064A\u0646\u064A","Build the clay oven")};if(!Fh("grill"))return{ok:!1,why:C("\u0639\u0646\u062F \u0627\u0644\u0641\u0631\u0646","At the oven")};if(t.fire<=0)return{ok:!1,why:C("\u0623\u0634\u0639\u0644 \u0627\u0644\u0646\u0627\u0631 \u0623\u0648\u0644","Light the fire first")}}return n.once&&t[n.once]?{ok:!1,why:C("\u062A\u0645","Done")}:n.out.w&&!p.slots.some(i=>!i)?{ok:!1,why:C("\u062E\u0627\u0646\u0627\u062A \u0627\u0644\u0623\u0633\u0644\u062D\u0629 \u0645\u0645\u062A\u0644\u0626\u0629","Weapon slots full")}:On(n.cost)?{ok:!0,why:""}:{ok:!1,why:""}}function Np(n){let e=A_(n),t=e.why&&!!On(n.cost)&&!e.ok;return`<div class="it${!e.ok&&e.why?" locked":""}"><i class="dot" style="background:${n.out.w?"#cbd5e1":n.out.i?En[n.out.i].col:"#e2d6b8"}"></i><div class="nm">${n[Yt]}<small>${n[Yt==="ar"?"dar":"den"]}</small><div class="req">${Nr(n.cost)}${e.why?` \xB7 <b class="no">${e.why}</b>`:""}</div></div>${Rt(C("\u0627\u0635\u0646\u0639","Craft"),"craft",n.id,"go",!e.ok)}</div>`}function Fr(){let n=`<h2>${C("\u0627\u0644\u0635\u0646\u0627\u0639\u0629","Crafting")}</h2><div class="sub">${C("\u0623\u063A\u0644\u0628 \u0627\u0644\u0623\u062F\u0648\u0627\u062A \u062A\u0635\u0646\u0639\u0647\u0627 \u0628\u064A\u062F\u0643. \u0627\u0644\u0646\u0627\u0631 \u0648\u0627\u0644\u0648\u0631\u0634\u0629 \u0644\u0647\u0627 \u0648\u0635\u0641\u0627\u062A \u0623\u0643\u062B\u0631","Most tools are made by hand. The fire and workbench unlock more")}</div>`;Fh("bench")&&p.base.bench>=1&&(n+=tT());let e="";for(let t of jh)t.st!==e&&(e=t.st,n+=`<h3>${W1[t.st][Yt==="ar"?0:1]}</h3>`),n+=Np(t);return n+Ki()}Wt.craft=n=>{let e=jh.find(t=>t.id===n);!e||!A_(e).ok||(zr(e.cost),Le.craft(),e.id==="boil"&&(p.base.fire=Math.max(0,p.base.fire-.5),Wn()),e.out.w?(xl(e.out.w,1),p.flags.craftW=(p.flags.craftW||0)+1,e.out.w==="stick"&&(p.flags.stick=1),e.out.w==="stone_axe"&&(p.flags.axe=1),(e.out.w==="spear"||e.out.w==="bat"||e.out.w==="machete")&&(p.flags.wpn2=1)):e.out.bag?(p.base.bagUp=!0,p.bagCap+=tt.bagUp,De(C(`+${tt.bagUp} \u062E\u0627\u0646\u0627\u062A \u0641\u064A \u0627\u0644\u0634\u0646\u0637\u0629`,`+${tt.bagUp} bag slots`),"rare")):Ts(e.out.i,e.out.n)<e.out.n?De(C("\u0627\u0644\u0634\u0646\u0637\u0629 \u0645\u0645\u062A\u0644\u0626\u0629","Bag is full"),"bad"):De(`+${e.out.n} ${Zt(e.out.i)}`),It())};var qg={wood:["\u063A\u0635\u0648\u0646 \u0648\u0623\u0634\u062C\u0627\u0631","branches and trees"],stone:["\u062D\u062C\u0627\u0631\u0629 \u0648\u0635\u062E\u0648\u0631","loose stones and rocks"],fiber:["\u062D\u0634\u0627\u0626\u0634 \u0648\u0642\u0635\u0628","tall grass and reeds"],rope:["\u0627\u0635\u0646\u0639\u0647 \u0645\u0646 3 \u0623\u0644\u064A\u0627\u0641","craft it from 3 fibre"],scrap:["\u0623\u0643\u0648\u0627\u0645 \u0627\u0644\u062E\u0631\u062F\u0629 \u0648\u0627\u0644\u0633\u064A\u0627\u0631\u0627\u062A","scrap heaps and wrecks"],nails:["\u0623\u0643\u0648\u0627\u0645 \u0627\u0644\u062E\u0631\u062F\u0629 \u0648\u0627\u0644\u0633\u064A\u0627\u0631\u0627\u062A\u060C \u0623\u0648 \u0627\u0635\u0646\u0639\u0647\u0627 \u0645\u0646 \u062E\u0631\u062F\u0629 \u0648\u062D\u062C\u0631","scrap heaps and wrecks, or make them from scrap + a stone"],cloth:["\u0623\u0643\u0648\u0627\u0645 \u0627\u0644\u0642\u0645\u0627\u0634 \u0648\u0627\u0644\u062E\u0632\u0627\u0626\u0646","rag piles and cabinets"],hide:["\u0641\u062E \u0627\u0644\u0623\u0631\u0627\u0646\u0628 \u0645\u0639 \u0633\u0643\u064A\u0646","rabbit snares + a knife"],clay:["\u0636\u0641\u0629 \u0627\u0644\u0637\u064A\u0646 \u0639\u0646\u062F \u0627\u0644\u0628\u0631\u0643\u0629","the clay bank by the pond"],flint:["\u0639\u0631\u0642 \u0627\u0644\u0635\u0648\u0651\u0627\u0646 \u0642\u0631\u0628 \u0627\u0644\u0628\u0631\u0643\u0629","the flint seam near the pond"]},qh={fire:{nm:["\u0646\u0627\u0631 \u0627\u0644\u0645\u062E\u064A\u0645","Campfire"],gives:["\u062A\u063A\u0644\u064A \u0627\u0644\u0645\u0627\u0621 \u0648\u062A\u0636\u064A\u0621 \u0627\u0644\u0644\u064A\u0644 \u0648\u062A\u0639\u0627\u0644\u062C\u0643 \u0648\u0623\u0646\u062A \u062C\u0646\u0628\u0647\u0627","Boils water, lights the night, heals you while you rest by it"],cost:()=>p.base.fireB?null:Vt.fire,act:"buildFire",col:"#ff9a3c"},bench:{nm:["\u0627\u0644\u0648\u0631\u0634\u0629","Workbench"],cost:()=>p.base.bench<3?Vt.bench[p.base.bench]:null,act:"upBench",col:"#ffb066",gives:()=>[[C("\u062A\u0635\u0644\u064A\u062D \u0627\u0644\u0623\u0633\u0644\u062D\u0629\u060C \u0645\u0633\u0627\u0645\u064A\u0631\u060C \u0645\u0636\u0631\u0628 \u0645\u0633\u0627\u0645\u064A\u0631\u060C \u062D\u0642\u064A\u0628\u0629 \u062C\u0644\u062F","Weapon repairs, nails, nail bat, hide bag"),C("\u0623\u062F\u0648\u0627\u062A \u062D\u062F\u064A\u062F \u0648\u0639\u0644\u0628\u0629 \u0625\u0633\u0639\u0627\u0641","Iron tools and medkits"),C("\u0633\u0627\u0637\u0648\u0631 \u0648\u0623\u0641\u0636\u0644 \u062A\u0635\u0644\u064A\u062D","Machete and the best repairs")][Math.min(2,p.base.bench)],""]},tent:{nm:["\u0627\u0644\u062E\u064A\u0645\u0629","Tent"],cost:()=>p.base.tent<2?Vt.tent[p.base.tent]:null,act:"upTent",col:"#e2d6b8",gives:()=>[p.base.tent===0?C("\u0646\u0648\u0645 \u064A\u0642\u0635\u0651\u0631 \u0627\u0644\u0644\u064A\u0644 \u0648\u064A\u0631\u062C\u0651\u0639 \u0637\u0627\u0642\u062A\u0643\u060C \u0648\u062A\u062D\u0641\u0638 \u062A\u0642\u062F\u0645\u0643","Sleep through the night, recover energy, save your game"):C("\u0633\u0631\u064A\u0631: \u062A\u0631\u062C\u0639 \u0637\u0627\u0642\u062A\u0643 \u0623\u0633\u0631\u0639","A bed: faster recovery"),""]},grill:{nm:["\u0627\u0644\u0641\u0631\u0646 \u0627\u0644\u0637\u064A\u0646\u064A","Clay oven"],gives:["\u062A\u0634\u0648\u064A \u0627\u0644\u0644\u062D\u0645 \u0648\u0627\u0644\u0641\u0637\u0631 (\u0627\u0644\u0646\u0627\u0631 \u0644\u0627\u0632\u0645 \u062A\u0643\u0648\u0646 \u0645\u0634\u062A\u0639\u0644\u0629)","Cooks meat and mushrooms (needs the fire lit)"],cost:()=>p.base.grill?null:Vt.grill,act:"build",i:"grill",col:"#c8774a"},storage:{nm:["\u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u062A\u062E\u0632\u064A\u0646","Storage chest"],gives:["12 \u062E\u0627\u0646\u0629 \u062A\u0628\u0642\u0649 \u0644\u0648 \u0645\u062A","12 slots that survive your death"],cost:()=>p.base.storage?null:Vt.storage,act:"build",i:"storage",col:"#a8834e",need:()=>p.base.bench>=1?"":C("\u064A\u062D\u062A\u0627\u062C \u0648\u0631\u0634\u0629 \u0645\u0635\u0644\u062D\u0629 \u0623\u0648\u0644\u0627\u064B","Repair the workbench first")}},R_=n=>{let e=p.base;return n==="bench"?e.bench:n==="tent"?e.tent:n==="fire"?e.fireB?1:0:n==="grill"?e.grill?1:0:n==="storage"&&e.storage?1:0},C_=n=>{let e=qh[n]&&qh[n].cost;return e?e():null},Oh=n=>{let e=C_(n),t=qh[n];return!!e&&On(e)&&!(t.need&&t.need())},Kw=n=>{let e=Object.keys(n).filter(t=>Ct(t)<n[t]).map(t=>`${n[t]-Ct(t)} ${Zt(t)}`);return e.length?C("\u064A\u0646\u0642\u0635\u0643: ","Missing: ")+e.join("\u060C "):C("\u0639\u0646\u062F\u0643 \u0643\u0644 \u0634\u064A \u2713","You have everything \u2713")};function Jw(n){return Object.keys(n).map(e=>{let t=Ct(e),i=n[e],s=t>=i,r=qg[e]?qg[e][Yt==="ar"?0:1]:"",a=s?"":e==="rope"&&Ct("fiber")>=3?Rt(C("\u0627\u0635\u0646\u0639 \u062D\u0628\u0644","Make rope"),"craft","rope","go"):e==="nails"&&Ct("scrap")>=2&&Ct("stone")>=1?Rt(C("\u0627\u0635\u0646\u0639 \u0645\u0633\u0627\u0645\u064A\u0631","Make nails"),"craft","nails_hand","go"):"";return`<div class="it req-row${s?" have":""}"><i class="dot" style="background:${En[e]&&En[e].col||"#ccc"}"></i><div class="nm">${Zt(e)}<small>${s?C("\u062C\u0627\u0647\u0632","ready"):r}</small></div>${a}<span class="ct ${s?"ok":"no"}">${t}/${i}</span></div>`}).join("")}function za(n){let e=p.base;if(n==="fire"&&e.fireB)return Dp();if(n==="tent"&&e.tent>=1)return Up();if(n==="grill"&&e.grill)return I_();if(n==="storage"&&e.storage)return N_();let t=qh[n],i=C_(n),s=R_(n),r=t.nm[Yt==="ar"?0:1],a=typeof t.gives=="function"?t.gives()[0]:t.gives[Yt==="ar"?0:1],o=n==="bench"||n==="tent",l=`<div class="site-head"><i style="background:${t.col}"></i><div><h2>${r}</h2><div class="sub">${s===0?C("\u0645\u0643\u0633\u0648\u0631\u0629 / \u063A\u064A\u0631 \u0645\u0628\u0646\u064A\u0629","Broken / not built"):o?C(`\u0645\u0633\u062A\u0648\u0649 ${s}`,`Level ${s}`):C("\u0645\u0628\u0646\u064A\u0629","Built")}</div></div></div>`;if(i){let c=t.need?t.need():"",h=!c&&On(i),u=s===0?n==="bench"||n==="tent"?C("\u0623\u0635\u0644\u062D","Repair"):C("\u0627\u0628\u0646\u0650","Build"):C("\u0637\u0648\u0651\u0631","Upgrade");l+=`<div class="site-gives"><b>${s===0?C("\u0628\u0639\u062F \u0627\u0644\u0628\u0646\u0627\u0621:","Once built:"):C(`\u0627\u0644\u0645\u0633\u062A\u0648\u0649 ${s+1} \u064A\u0639\u0637\u064A\u0643:`,`Level ${s+1} gives:`)}</b> ${a}</div>`,l+=`<h3>${C("\u0627\u0644\u0645\u0648\u0627\u062F \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629","Materials needed")}</h3>${Jw(i)}`,l+=`<button class="site-go${h?"":" off"}" data-a="${t.act}" data-i="${t.i||""}"${h?"":" disabled"}>${u} ${r}<small>${c||Kw(i)}</small></button>`}else l+=`<div class="site-gives">${C("\u0648\u0635\u0644\u062A \u0623\u0639\u0644\u0649 \u0645\u0633\u062A\u0648\u0649","Fully upgraded")}</div>`;return n==="bench"&&s>=1&&(l+=jw()+`<div class="cardfoot" style="justify-content:center">${Rt(C("\u0627\u0641\u062A\u062D \u0648\u0635\u0641\u0627\u062A \u0627\u0644\u0635\u0646\u0627\u0639\u0629","Open crafting recipes"),"openCraft","","cbtn go")}</div>`),l+Ki()}function jw(){let n=p.base.bench;if(!n)return"";let e=p.slots.map((t,i)=>{if(!t)return"";let s=ei(t)-t.dur,r=cp[n-1],a=Math.ceil(s/r);return js("#cbd5e1",vn().w[t.id],`${Lp(t)} \xB7 ${C("\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0639\u0644\u0649","max")} ${Math.round(ei(t)/Pt[t.id].dur*100)}%`,s>.5?`${a} ${Zt("scrap")}`:"",Rt(C("\u0635\u0644\u0651\u062D","Repair"),"repairW",i,"go",s<.5||Ct("scrap")<1))}).join("");return e?`<h3>${C("\u062A\u0635\u0644\u064A\u062D \u0627\u0644\u0623\u0633\u0644\u062D\u0629 (\u0643\u0644 \u062A\u0635\u0644\u064A\u062D \u064A\u0646\u0642\u0635 \u0627\u0644\u0645\u062A\u0627\u0646\u0629 \u0627\u0644\u0642\u0635\u0648\u0649 \u0642\u0644\u064A\u0644\u0627\u064B)","Repair weapons (each repair lowers the max a little)")}</h3>${e}`:""}Wt.openCraft=()=>jn(Fr);var P_=[];function Yg(n){let e=document.createElement("canvas");e.width=e.height=96;let t=e.getContext("2d");t.fillStyle="rgba(10,16,26,.82)",t.beginPath(),t.arc(48,48,40,0,7),t.fill(),t.lineWidth=6,t.strokeStyle=n,t.stroke(),t.save(),t.translate(48,50),t.rotate(-.75),t.fillStyle="#c99a62",t.fillRect(-5,-6,10,34),t.fillStyle="#e8edf2",t.fillRect(-18,-20,36,15),t.fillStyle="#9aa3ad",t.fillRect(-18,-8,36,3),t.restore();let i=new ks(e);return i.colorSpace=Dt,i}function Qw(){let n=Yg("#ffb066"),e=Yg("#5fe08a");for(let t of["fire","bench","tent","grill","storage"]){let i=Vn.find(r=>r.kind===t);if(!i)continue;let s=new ga(new pr({map:n,depthTest:!1,transparent:!0,fog:!1}));s.scale.set(.9,.9,1),s.renderOrder=9,He.add(s),P_.push({k:t,s:i,sp:s,tW:n,tG:e,y:t==="tent"?2.6:2})}}function eT(){if(B){let n=(t,i,s=5)=>Math.hypot(t-B.x,i-B.z)<s,e=p.base;for(let t of Te.sand)t.g.visible=!e.sand.includes(t.i)&&n(t.x,t.z,4);Te.grillG&&(Te.grillG.visible=!e.grill&&n(Te.grill.x,Te.grill.z)),Te.storeG&&(Te.storeG.visible=!e.storage&&n(Te.store.x,Te.store.z)),Te.fireG&&(Te.fireG.visible=!e.fireB&&n(0,0))}for(let n of P_){let e=p.running&&R_(n.k)===0&&(n.k!=="storage"||p.base.bench>=1);if(n.sp.visible=e,!e)continue;let t=Oh(n.k);n.sp.material.map=t?n.tG:n.tW,n.sp.position.set(n.s.x,n.y+Math.sin(p.t*2.4+n.s.x)*.12,n.s.z);let i=t?1+.08*Math.sin(p.t*6):1;n.sp.scale.set(.9*i,.9*i,1)}}function tT(){let n=p.base.bench,e="";if(n<3){let i=Vt.bench[n];e+=`<div class="it"><i class="dot" style="background:#ffb066"></i><div class="nm">${C(`\u0637\u0648\u0651\u0631 \u0627\u0644\u0648\u0631\u0634\u0629 \u0625\u0644\u0649 \u0645\u0633\u062A\u0648\u0649 ${n+1}`,`Upgrade workbench to level ${n+1}`)}<small>${[C("\u0645\u0633\u0627\u0645\u064A\u0631 \u0648\u0645\u0636\u0631\u0628 \u0648\u062D\u0642\u064A\u0628\u0629 \u062C\u0644\u062F","Nails, nail bat, hide bag"),C("\u0623\u062F\u0648\u0627\u062A \u062D\u062F\u064A\u062F \u0648\u0639\u0644\u0628\u0629 \u0625\u0633\u0639\u0627\u0641","Iron tools and medkits"),C("\u0633\u0627\u0637\u0648\u0631 \u0648\u0623\u0641\u0636\u0644 \u062A\u0635\u0644\u064A\u062D","Machete and the best repairs")][n]}</small><div class="req">${Nr(i)}</div></div>${Rt(C("\u0637\u0648\u0651\u0631","Upgrade"),"upBench","","go",!On(i))}</div>`}let t=p.slots.map((i,s)=>{if(!i)return"";let r=ei(i)-i.dur,a=cp[n-1],o=Math.ceil(r/a),l=Pt[i.id].dur*tt.repairFloor,c=ei(i)<=l+.01;return js("#cbd5e1",vn().w[i.id],`${Lp(i)} \xB7 ${C("\u0627\u0644\u062D\u062F \u0627\u0644\u0623\u0639\u0644\u0649","max")} ${Math.round(ei(i)/Pt[i.id].dur*100)}%`,r>.5?`${o} ${Zt("scrap")}`:"",Rt(C("\u0635\u0644\u0651\u062D","Repair"),"repairW",s,"go",r<.5||Ct("scrap")<1))}).join("");return t&&(e+=`<h3>${C("\u062A\u0635\u0644\u064A\u062D \u0627\u0644\u0623\u0633\u0644\u062D\u0629 (\u0643\u0644 \u062A\u0635\u0644\u064A\u062D \u064A\u0646\u0642\u0635 \u0627\u0644\u0645\u062A\u0627\u0646\u0629 \u0627\u0644\u0642\u0635\u0648\u0649 \u0642\u0644\u064A\u0644\u0627\u064B)","Repair weapons (each repair lowers the max a little)")}</h3>${t}`),e}Wt.upBench=()=>{let n=p.base.bench;n>=3||!On(Vt.bench[n])||(zr(Vt.bench[n]),p.base.bench=n+1,Wn(),Le.build(),De(n===0?C("\u0623\u0635\u0644\u062D\u062A \u0627\u0644\u0648\u0631\u0634\u0629!","Workbench repaired!"):C(`\u0627\u0644\u0648\u0631\u0634\u0629 \u0645\u0633\u062A\u0648\u0649 ${n+1}`,`Workbench level ${n+1}`),"rare"),It(),pi())};Wt.repairW=n=>{let e=p.slots[+n];if(!e||!p.base.bench)return;let t=p.base.bench,i=cp[t-1],s=ei(e)-e.dur;if(s<.5)return;let r=Ct("scrap");if(!r)return;let a=Math.min(Math.ceil(s/i),r);e.dur=Math.min(ei(e),e.dur+a*i),Ks("scrap",a),e.max=Math.max(Pt[e.id].dur*tt.repairFloor,ei(e)-Pt[e.id].dur*tt.repairLoss),e.dur=Math.min(e.dur,e.max),Le.craft(),au(),It()};function Dp(){let n=p.base,e=n.fire,t=`<h2>${C("\u0646\u0627\u0631 \u0627\u0644\u0645\u062E\u064A\u0645","Campfire")}</h2>`;if(!n.fireB){let s=Vt.fire;return t+`<div class="sub">${C("\u062D\u0644\u0642\u0629 \u062D\u062C\u0627\u0631\u0629 \u0648\u062D\u0637\u0628. \u062A\u0639\u0627\u0644\u062C \u0648\u062A\u0636\u064A\u0621 \u0648\u062A\u063A\u0644\u064A \u0627\u0644\u0645\u0627\u0621","A ring of stones and wood. Heals, lights and boils water")}</div><div class="it"><i class="dot" style="background:#ffb066"></i><div class="nm">${C("\u0627\u0628\u0646\u0650 \u0627\u0644\u0646\u0627\u0631","Build the fire")}<div class="req">${Nr(s)}</div></div>${Rt(C("\u0627\u0628\u0646\u0650","Build"),"buildFire","","go",!On(s))}</div>${Ki()}`}let i=e>=tt.fuelMax-.01;if(t+=`<div class="sub">${e>0?C(`\u0645\u0634\u062A\u0639\u0644\u0629 \xB7 \u0628\u0627\u0642\u064A ${e.toFixed(1)} \u0633\u0627\u0639\u0629`,`Burning \xB7 ${e.toFixed(1)} h of fuel left`):C("\u0645\u0637\u0641\u064A\u0629. \u0627\u0644\u0625\u0634\u0639\u0627\u0644 \u064A\u062D\u062A\u0627\u062C \u062D\u0637\u0628 \u0648\u0635\u0648\u0651\u0627\u0646","Out. Lighting needs wood and flint")}</div>`,e<=0){let s={wood:1,flint:1};t+=`<div class="it"><i class="dot" style="background:#ff9a3c"></i><div class="nm">${C("\u0623\u0634\u0639\u0644 \u0627\u0644\u0646\u0627\u0631","Light the fire")}<small>${C("\u064A\u0639\u0637\u064A","gives")} ${tt.fuelPerWood} ${C("\u0633\u0627\u0639\u0627\u062A","hours")}</small><div class="req">${Nr(s)}</div></div>${Rt(C("\u0623\u0634\u0639\u0644","Light"),"lightFire","","go",!On(s))}</div>`}else t+=`<div class="it"><i class="dot" style="background:#b9824a"></i><div class="nm">${C("\u0623\u0636\u0641 \u062D\u0637\u0628","Add wood")}<small>+${tt.fuelPerWood} ${C("\u0633\u0627\u0639\u0627\u062A","hours")} \xB7 ${C("\u062A\u0639\u0627\u0644\u062C \u0648\u062A\u0636\u064A\u0621 \u0648\u062A\u063A\u0644\u064A \u0627\u0644\u0645\u0627\u0621","heals, lights and boils water")}</small><div class="req">${Nr({wood:1})}</div></div>${Rt(C("\u0623\u0636\u0641","Add"),"addWood","","go",Ct("wood")<1||i)}</div>`;return t+=jh.filter(s=>s.st==="fire").map(Np).join(""),t+Ki()}Wt.buildFire=()=>{p.base.fireB||!On(Vt.fire)||(zr(Vt.fire),p.base.fireB=!0,p.flags.fireB=1,Wn(),Le.build(),De(C("\u0628\u0646\u064A\u062A \u062D\u0644\u0642\u0629 \u0627\u0644\u0646\u0627\u0631","Campfire built"),"rare"))};Wt.lightFire=()=>{let n={wood:1,flint:1};p.base.fire>0||!On(n)||(zr(n),p.base.fire=tt.fuelPerWood,p.flags.fire=1,Le.ignite?Le.ignite():Le.heal(),Hr(C("\u0627\u0634\u062A\u0639\u0644\u062A \u0627\u0644\u0646\u0627\u0631","The fire is lit"),1400),Wn())};Wt.addWood=()=>{Ct("wood")<1||p.base.fire<=0||p.base.fire>=tt.fuelMax-.01||(Ks("wood",1),p.base.fire=Math.min(tt.fuelMax,p.base.fire+tt.fuelPerWood),Le.craft(),Wn())};function Up(){let n=p.base.tent,e=`<h2>${C("\u0627\u0644\u062E\u064A\u0645\u0629","Tent")}</h2>`;if(n===0){let t=Vt.tent[0];return e+=`<div class="sub">${C("\u0645\u0645\u0632\u0642\u0629. \u0623\u0635\u0644\u062D\u0647\u0627 \u0639\u0634\u0627\u0646 \u062A\u0646\u0627\u0645 \u0648\u062A\u062D\u0641\u0638","Torn. Fix it to sleep and save")}</div><div class="it"><i class="dot" style="background:#e2d6b8"></i><div class="nm">${C("\u0623\u0635\u0644\u062D \u0627\u0644\u062E\u064A\u0645\u0629","Repair the tent")}<div class="req">${Nr(t)}</div></div>${Rt(C("\u0623\u0635\u0644\u062D","Repair"),"upTent","","go",!On(t))}</div>`,e+Ki()}if(e+=`<div class="sub">${C("\u0646\u0627\u0645 \u0639\u0634\u0627\u0646 \u062A\u0631\u062C\u0639 \u0637\u0627\u0642\u062A\u0643 \u0648\u062A\u0642\u0635\u0651\u0631 \u0627\u0644\u0644\u064A\u0644 (\u064A\u0642\u0644 \u0627\u0644\u062C\u0648\u0639 \u0648\u0627\u0644\u0639\u0637\u0634 \u0623\u0628\u0637\u0623)","Sleep to recover and skip the night (hunger and thirst drain slower)")}</div>`,e+=`<div class="it"><i class="dot" style="background:#b48be8"></i><div class="nm">${C("\u0646\u0648\u0645","Sleep")}<small>${C("\u064A\u062D\u0641\u0638 \u0627\u0644\u062A\u0642\u062F\u0645 \u0639\u0646\u062F \u0627\u0644\u0627\u0633\u062A\u064A\u0642\u0627\u0638","Saves when you wake up")}</small></div>${Rt(C("\u0646\u0627\u0645","Sleep"),"sleep","","go")}</div>`,e+=`<div class="it"><i class="dot" style="background:#5fe08a"></i><div class="nm">${C("\u0627\u062D\u0641\u0638 \u0627\u0644\u0622\u0646","Save now")}</div>${Rt(C("\u0627\u062D\u0641\u0638","Save"),"saveNow")}</div>`,n<2){let t=Vt.tent[1];e+=`<div class="it"><i class="dot" style="background:#e2d6b8"></i><div class="nm">${C("\u0623\u0636\u0641 \u0633\u0631\u064A\u0631","Add a bed")}<small>${C("\u0646\u0648\u0645 \u0623\u0631\u064A\u062D: \u0637\u0627\u0642\u0629 \u0623\u0633\u0631\u0639","Better rest: faster recovery")}</small><div class="req">${Nr(t)}</div></div>${Rt(C("\u0627\u0628\u0646\u0650","Build"),"upTent","","go",!On(t))}</div>`}return e+Ki()}Wt.upTent=()=>{let n=p.base.tent;n>=2||!On(Vt.tent[n])||(zr(Vt.tent[n]),p.base.tent=n+1,Wn(),Le.build(),De(n===0?C("\u0623\u0635\u0644\u062D\u062A \u0627\u0644\u062E\u064A\u0645\u0629!","Tent repaired!"):C("\u0623\u0636\u0641\u062A \u0633\u0631\u064A\u0631","Bed added"),"rare"),It(),pi())};Wt.saveNow=()=>{pi(!0)};Wt.sleep=()=>pT();Wt.build=n=>{n!=="grill"&&p.base.bench<1||!On(Vt[n])||(zr(Vt[n]),p.base[n==="grill"?"grill":"storage"]=!0,Wn(),Le.craft(),De(C("\u062A\u0645 \u0627\u0644\u0628\u0646\u0627\u0621","Built"),"rare"),Tn(),pi())};function I_(){return`<h2>${C("\u0627\u0644\u0641\u0631\u0646 \u0627\u0644\u0637\u064A\u0646\u064A","Clay oven")}</h2><div class="sub">${p.base.fire>0?C("\u0627\u0644\u0646\u0627\u0631 \u0645\u0634\u062A\u0639\u0644\u0629","The fire is lit"):C("\u0623\u0634\u0639\u0644 \u0627\u0644\u0646\u0627\u0631 \u0623\u0648\u0644","Light the fire first")}</div>${jh.filter(n=>n.st==="grill").map(Np).join("")}${Ki()}`}var L_=12;function N_(){let n=`<h2>${C("\u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u062A\u062E\u0632\u064A\u0646","Storage")} <small style="opacity:.6;font-size:13px">${p.base.store.length}/${L_}</small></h2><div class="sub">${C("\u0623\u063A\u0631\u0627\u0636\u0643 \u0647\u0646\u0627 \u062A\u0646\u062C\u0648 \u0644\u0648 \u0645\u062A","Items here survive your death")}</div>`;return n+=`<h3>${C("\u0641\u064A \u0627\u0644\u0635\u0646\u062F\u0648\u0642","In storage")}</h3>`+(p.base.store.map((e,t)=>js(En[e.id].col,Zt(e.id),"","\xD7"+e.n,Rt(C("\u062E\u0630","Take"),"unstore",t,"go"))).join("")||`<div class="sub">${C("\u0641\u0627\u0636\u064A","Empty")}</div>`),n+=`<h3>${C("\u0641\u064A \u0627\u0644\u0634\u0646\u0637\u0629","In your bag")}</h3>`+(p.bag.map((e,t)=>js(En[e.id].col,Zt(e.id),"","\xD7"+e.n,Rt(C("\u062E\u0632\u0651\u0646","Store"),"store",t))).join("")||`<div class="sub">${C("\u0641\u0627\u0636\u064A\u0629","Empty")}</div>`),n+Ki()}Wt.store=n=>{let e=p.bag[+n];if(!e)return;let t=lp(p.base.store,L_,e.id,e.n);if(!t){De(C("\u0627\u0644\u0635\u0646\u062F\u0648\u0642 \u0645\u0645\u062A\u0644\u0626","Storage is full"),"bad");return}e.n-=t,e.n<=0&&p.bag.splice(+n,1),Le.pick(),It()};Wt.unstore=n=>{let e=p.base.store[+n];if(!e)return;let t=lp(p.bag,p.bagCap,e.id,e.n);if(!t){De(C("\u0627\u0644\u0634\u0646\u0637\u0629 \u0645\u0645\u062A\u0644\u0626\u0629","Bag is full"),"bad");return}e.n-=t,e.n<=0&&p.base.store.splice(+n,1),Le.pick(),It()};function nT(){let n=B,e=null,t=1e9,i=(s,r,a,o,l)=>{let c=Math.hypot(a-n.x,o-n.z);if(c<l){let h=c-Math.min(l,1.5);h<t&&(t=h,e={kind:s,ref:r})}};for(let s of Qn)!s.looted&&!s.locked&&i("cont",s,s.x,s.z,s.sr);for(let s of An)s.st!=="full"||s.parentGone||i("res",s,s.x,s.z,s.rr);for(let s of Vn)s.kind==="sand"&&p.base.sand.includes(s.i)||i(s.kind,s,s.x,s.z,s.r);return e}function iT(n){let e=n.nd,t=__(n),i=e.vb[Yt==="ar"?0:1],s="";return t.ok?(s=`${t.s.toFixed(1)} ${C("\u062B","s")}`,t.tool?s+=` \xB7 ${vn().w[t.tool.id]}`:e.cls&&(s+=` \xB7 ${C("\u0628\u0627\u0644\u064A\u062F","bare hands")}`),e.uses&&(s+=` \xB7 ${n.uses}/${e.uses}`)):s=t.why,[`${i} ${e[Yt]}`,s]}function sT(n){let e=p.base;switch(n.kind){case"cont":{let t=n.ref;return[t.kind==="corpse"?C("\u0627\u0633\u062A\u0631\u062C\u0639 \u0623\u063A\u0631\u0627\u0636\u0643","Recover your gear"):t.revealed?C(`\u0627\u0641\u062A\u062D ${al(t)}`,`Open ${al(t)}`):C(`\u0641\u062A\u0651\u0634 ${al(t)}`,`Search ${al(t)}`),t.revealed?"":C("\u0642\u0641 \u0633\u0627\u0643\u0646 \u0623\u062B\u0646\u0627\u0621 \u0627\u0644\u062A\u0641\u062A\u064A\u0634","Stand still while searching")]}case"res":return iT(n.ref);case"fire":return[e.fireB?e.fire>0?C("\u0627\u0644\u0646\u0627\u0631","Campfire"):C("\u0623\u0634\u0639\u0644 \u0627\u0644\u0646\u0627\u0631","Light the fire"):C("\u0627\u0628\u0646\u0650 \u0646\u0627\u0631 \u0627\u0644\u0645\u062E\u064A\u0645","Build the campfire"),e.fireB?e.fire>0?C(`\u0628\u0627\u0642\u064A ${e.fire.toFixed(1)} \u0633`,`${e.fire.toFixed(1)} h left`):C("\u062D\u0637\u0628 \u0648\u0635\u0648\u0651\u0627\u0646","Wood and flint"):jd(Vt.fire)];case"bench":return[e.bench===0?C("\u0623\u0635\u0644\u062D \u0627\u0644\u0648\u0631\u0634\u0629","Repair workbench"):C("\u0627\u0644\u0648\u0631\u0634\u0629","Workbench"),e.bench===0?Oh("bench")?C("\u062C\u0627\u0647\u0632 \u0644\u0644\u0625\u0635\u0644\u0627\u062D \u2713","Ready to repair \u2713"):C("\u0627\u0636\u063A\u0637 \u0644\u062A\u0634\u0648\u0641 \u0627\u0644\u0645\u0648\u0627\u062F","Tap to see materials"):C(`\u0645\u0633\u062A\u0648\u0649 ${e.bench} \xB7 \u062A\u0635\u0644\u064A\u062D \u0648\u0635\u0646\u0627\u0639\u0629`,`Level ${e.bench} \xB7 repair and craft`)];case"tent":return[e.tent===0?C("\u0623\u0635\u0644\u062D \u0627\u0644\u062E\u064A\u0645\u0629","Repair the tent"):C("\u0627\u0644\u062E\u064A\u0645\u0629","Tent"),e.tent===0?C("\u0645\u0645\u0632\u0642\u0629","Torn"):C("\u0646\u0648\u0645 \u0648\u062D\u0641\u0638","Sleep and save")];case"grill":return[e.grill?C("\u0627\u0644\u0641\u0631\u0646 \u0627\u0644\u0637\u064A\u0646\u064A","Clay oven"):C("\u0627\u0628\u0646\u0650 \u0641\u0631\u0646 \u0637\u064A\u0646","Build a clay oven"),e.grill?"":Oh("grill")?C("\u062C\u0627\u0647\u0632 \u0644\u0644\u0628\u0646\u0627\u0621 \u2713","Ready to build \u2713"):C("\u0627\u0636\u063A\u0637 \u0644\u062A\u0634\u0648\u0641 \u0627\u0644\u0645\u0648\u0627\u062F","Tap to see materials")];case"storage":return[e.storage?C("\u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u062A\u062E\u0632\u064A\u0646","Storage"):C("\u0627\u0628\u0646\u0650 \u0635\u0646\u062F\u0648\u0642 \u062A\u062E\u0632\u064A\u0646","Build storage"),e.storage?"":e.bench<1?C("\u064A\u062D\u062A\u0627\u062C \u0648\u0631\u0634\u0629 \u0645\u0635\u0644\u062D\u0629","Needs the workbench"):Oh("storage")?C("\u062C\u0627\u0647\u0632 \u0644\u0644\u0628\u0646\u0627\u0621 \u2713","Ready to build \u2713"):C("\u0627\u0636\u063A\u0637 \u0644\u062A\u0634\u0648\u0641 \u0627\u0644\u0645\u0648\u0627\u062F","Tap to see materials")];case"barrel":return[C("\u0628\u0631\u0645\u064A\u0644 \u0627\u0644\u0645\u0627\u0621","Water barrel"),C(`${e.water} \u0645\u062A\u0648\u0641\u0631`,`${e.water} ready`)];case"sand":return[C("\u0627\u0628\u0646\u0650 \u0623\u0643\u064A\u0627\u0633 \u0631\u0645\u0644","Build sandbags"),jd(Vt.sand)];case"track":return[C("\u0622\u062B\u0627\u0631 \u0623\u0631\u0646\u0628","Rabbit tracks"),Ct("snare")?C("\u0636\u0639 \u0641\u062E \u0647\u0646\u0627","Set a snare here"):C("\u062A\u062D\u062A\u0627\u062C \u0641\u062E","Needs a snare")];case"snare":return n.ref.s.st==="caught"?[C("\u062E\u0630 \u0627\u0644\u0635\u064A\u062F","Take the catch"),C("\u062C\u0644\u062F \u0645\u0639 \u0627\u0644\u0633\u0643\u064A\u0646","Hide with a knife")]:[C("\u0627\u0644\u0641\u062E","Snare"),C("\u0627\u0631\u0641\u0639\u0647","Pick it up")]}return["",""]}var jd=n=>Object.keys(n).map(e=>`${n[e]} ${Zt(e)}`).join(" + ");function Fp(){if(!p.running||p.over||p.sleep||p.emerge||ut.fn||!p.act)return;let n=p.act,e=p.base;switch(Rn(),n.kind){case"cont":{let t=n.ref;if(t.revealed){jn(()=>S_(t),t);break}p.search={c:t,prog:0},t.noised||(t.noised=!0,Js(t.x,t.z,5,!1));break}case"res":{let t=n.ref,i=__(t);if(!i.ok){De(i.why,"bad"),Le.click();break}let s=t.x-B.x,r=t.z-B.z,a=Math.hypot(s,r)||1;Ce.ax=s/a,Ce.az=r/a,Ce.manualAimT=1.2,p.search={n:t,prog:0,need:i.s,plan:i,hitT:.15};break}case"fire":jn(e.fireB?Dp:()=>za("fire"));break;case"bench":jn(()=>za("bench"));break;case"tent":jn(e.tent===0?()=>za("tent"):Up);break;case"grill":jn(e.grill?I_:()=>za("grill"));break;case"storage":jn(e.storage?N_:()=>za("storage"));break;case"barrel":{if(e.water<=0){De(C("\u0627\u0644\u0628\u0631\u0645\u064A\u0644 \u0641\u0627\u0636\u064A. \u064A\u0646\u062A\u0638\u0631 \u0627\u0644\u0645\u0637\u0631","The barrel is empty. Wait for rain"),"bad");break}if(!Ts("water_dirty",1)){De(C("\u0627\u0644\u0634\u0646\u0637\u0629 \u0645\u0645\u062A\u0644\u0626\u0629","Bag is full"),"bad");break}e.water--,Wn(),Le.pick(),De(`+1 ${Zt("water_dirty")}`);break}case"sand":{if(e.bench<0)break;if(!On(Vt.sand)){De(C("\u062A\u062D\u062A\u0627\u062C: ","Needs: ")+jd(Vt.sand),"bad");break}zr(Vt.sand),e.sand.push(n.ref.i),Wn(),Le.craft(),De(C("\u0628\u0646\u064A\u062A \u0623\u0643\u064A\u0627\u0633 \u0631\u0645\u0644","Sandbags built"));break}case"track":{let t=n.ref;if(!Ct("snare")){De(C("\u062A\u062D\u062A\u0627\u062C \u0641\u062E: \u0627\u0635\u0646\u0639\u0647 \u0645\u0646 \u062D\u0628\u0644 \u0648\u062D\u0637\u0628 \u0648\u062D\u062C\u0631","You need a snare: craft one from rope, wood and a stone"),"bad");break}if(Es.some(i=>Math.hypot(i.x-t.x,i.z-t.z)<3.4)){De(C("\u0641\u064A\u0647 \u0641\u062E \u0647\u0646\u0627","A snare is already here"),"bad");break}Ks("snare",1),U_(t.x+.9,t.z+.7),p.flags.snare=1,Le.build(),De(C("\u0646\u0635\u0628\u062A \u0627\u0644\u0641\u062E. \u0627\u0631\u062C\u0639 \u0628\u0639\u062F \u0627\u0644\u0641\u062C\u0631","Snare set. Check it after dawn"));break}case"snare":{let t=n.ref.s;if(t.st==="caught"){let i=p.slots.some(r=>r&&r.id==="knife"),s=Ts("meat_raw",1)>0;if(i&&(s=Ts("hide",1)>0||s),!s){De(C("\u0627\u0644\u0634\u0646\u0637\u0629 \u0645\u0645\u062A\u0644\u0626\u0629","Bag is full"),"bad");break}Le.pick(),De(`+1 ${Zt("meat_raw")}${i?" \xB7 +1 "+Zt("hide"):""}`),t.n++,t.n>=3?(Qd(t),De(C("\u0627\u0646\u0643\u0633\u0631 \u0627\u0644\u0641\u062E","The snare broke"),"bad")):(t.st="set",Op(t))}else Ts("snare",1)?(Qd(t),Le.pick()):De(C("\u0627\u0644\u0634\u0646\u0637\u0629 \u0645\u0645\u062A\u0644\u0626\u0629","Bag is full"),"bad");break}}}function rT(n){p.actT-=n;let e=ne("act");if(p.search){e.style.display="none";return}if(p.actT<=0&&(p.actT=.1,p.act=nT()),!p.act||ut.fn||!p.running||p.sleep){e.style.display="none";return}let[t,i]=sT(p.act);e.style.display="block",e.innerHTML=`${t}<kbd>E</kbd>${i?`<small>${i}</small>`:""}`}var aT={branch:"#a57a48",loose_stone:"#c9c9c4",fiber_plant:"#b4c46a",dead_tree:"#7a6a52",acacia:"#5f8a3e",palm:"#4f9a52",date_cluster:"#c98a4a",rock_outcrop:"#9a9a9a",flint_vein:"#6e8aa6",clay_bank:"#c4784c",herb_bush:"#7fc46a",berry_bush:"#c0386a",mushroom_patch:"#e0b890",bird_nest:"#efe3c6",wild_hive:"#e8a92a",pond:"#4aa3df",seep:"#4a9ac4",well:"#6fc3ff",scrap_pile:"#9aa6b3",rag_pile:"#e2d6b8"},oT={rustle:8362565,dig:9071178,chop:10123850,mine:11908528,splash:7320831,clank:10135219};function lT(n){let e=n.n,t=e.nd,i=n.plan,s=Le[t.snd];s&&s(e.x,e.z);let r=e.x-B.x,a=e.z-B.z,o=Math.hypot(r,a)||1,l=t.big?.5:.1;di(e.x-r/o*l,t.big?1.1:.4,e.z-a/o*l,t.big?5:3,oT[t.snd]||10132122,2.5,2),t.big&&(p.shake=Math.min(.3,p.shake+.04)),t.noise&&Js(e.x,e.z,t.noise*(i.tier==="metal"?1.15:1),!1),p.heat+=t.heat*(i.tier==="metal"?1.3:i.tier==="hands"?.5:1)}function cT(){let n=!!(p.search&&p.search.n);n&&!B.gA?(B.gA=!0,Yd(B,"Gather",!0,1)):!n&&B.gA&&(B.gA=!1,Ew(B,"Gather"))}function hT(n){let e=p.search,t=ne("search");if(!e){p.showRepair||(t.style.display="none");return}let i=e.c||e.n,s=e.c?e.c.sr:e.n.rr+.5;if(B.speed>.3||Math.hypot(i.x-B.x,i.z-B.z)>s+.6){p.search=null,t.style.display="none";return}if(e.prog+=n,e.n){if(e.hitT-=n,e.hitT<=0&&(e.hitT=.6,lT(e)),e.n.st!=="full"){p.search=null,t.style.display="none";return}}else p.tickT-=n,p.tickT<=0&&(p.tickT=.28,Le.tick());let r=e.c?e.c.K.need:e.need;t.style.display="block",ne("searchLabel").textContent=e.n?`${e.n.nd[Yt]}...`:C("\u062A\u0641\u062A\u064A\u0634...","Searching..."),ne("searchFill").style.transform=`scaleX(${Qt(e.prog/r,0,1)})`,e.prog>=r&&(p.search=null,t.style.display="none",e.c?Zw(e.c):hw(e))}var Zg=(n,e)=>{n.locked=e,n.ring.visible=!e&&!n.looted,n.obj&&up(n.obj,e||n.looted)};function D_(n){let e=gl(),t=q1();for(let s of Qn)s.K.gated&&(!t&&!s.locked?Zg(s,!0):t&&s.locked&&(Zg(s,!1),p.flags.sirens||(p.flags.sirens=1,De(C("\u0633\u0645\u0639\u062A \u0635\u0641\u0627\u0631\u0627\u062A \u0628\u0639\u064A\u062F\u0629... \u0635\u0646\u0627\u062F\u064A\u0642 \u0627\u0644\u0634\u0631\u0637\u0629 \u0627\u0646\u0641\u062A\u062D\u062A","Distant sirens... the police crates are reachable now"),"rare")))),s.looted?s.respawn&&e>=s.respH&&Math.hypot(s.x-B.x,s.z-B.z)>20&&Qh(s,!1):s.kind==="corpse"&&p.totalH>=s.expH&&fp(s);let i=.42+.22*Math.sin(p.t*3.2);for(let s of Object.values(hp))s.opacity=i}function U_(n,e,t="set",i=0){if(!Za("Prop_Snare"))return null;let s=Ya("Prop_Snare");s.position.set(n,0,e),s.rotation.y=ln(0,6.28),He.add(s);let r={x:n,z:e,st:t,n:i,obj:s,hare:null,site:null};return r.site={kind:"snare",x:n,z:e,r:1.9,s:r},Vn.push(r.site),Es.push(r),Op(r),r}function Op(n){n.st==="caught"&&!n.hare?(n.hare=Ir(.34,.18,.5,0,.14,.1,9071178),n.obj.add(n.hare)):n.st!=="caught"&&n.hare&&(n.obj.remove(n.hare),n.hare=null)}function Qd(n){He.remove(n.obj);let e=Vn.indexOf(n.site);e>=0&&Vn.splice(e,1);let t=Es.indexOf(n);t>=0&&Es.splice(t,1)}function F_(){let n=0;for(let e of Es)e.st==="set"&&Math.random()<.45&&(e.st="caught",Op(e),n++);return n}function Bp(){let n=Te.tent;B.x=n.x,B.z=n.z,B.speed=0,p.emerge={t:0,dur:1.6,fx:n.x,fz:n.z},p.safeT=45,B.yaw=Math.atan2(Te.spawn.x-n.x,Te.spawn.z-n.z),Ce.ax=Math.sin(B.yaw),Ce.az=Math.cos(B.yaw),Pr.set(0,0,0),B.obj.position.set(B.x,0,B.z),B.blob.position.x=B.x,B.blob.position.z=B.z,ui.textContent="",ui.style.transition="none",ui.style.opacity="1",ui.offsetWidth,ui.style.transition="opacity 1.1s",ui.style.opacity="0"}function uT(n){let e=p.emerge,t=B;e.t+=n;let i=Qt(e.t/e.dur,0,1),s=i*i*(3-2*i);t.x=Fn(e.fx,Te.spawn.x,s),t.z=Fn(e.fz,Te.spawn.z,s),t.speed=.5,cl(t,"Walk",1),bp(t,n),t.mixer.update(n),t.obj.position.set(t.x,0,t.z),t.obj.rotation.y=t.yaw,t.blob.position.x=t.x,t.blob.position.z=t.z,i>=1&&(p.emerge=null,t.speed=0,op(t,t.r))}function fT(n){let e=p.startH+p.totalH;p.hunger=Math.max(Math.min(p.hunger,20),p.hunger-tt.hungerH*n*.5),p.thirst=Math.max(Math.min(p.thirst,20),p.thirst-tt.thirstH*n*.5);let t=p.base;for(t.fire=Math.max(0,t.fire-n),t.waterH+=n;t.waterH>=tt.waterRefillH&&t.water<tt.waterMax;)t.waterH-=tt.waterRefillH,t.water++;p.play+=n*(kr/24);let i=n,s=(p.startH+p.totalH+n)%24;(s>=22||s<4)&&(i+=(5-s+24)%24),p.totalH+=i,(Math.floor((p.startH+p.totalH-5)/24)>Math.floor((e-5)/24)||i>n)&&F_(),mp()}function dT(){if(!ut.fn)return;let n=ut.target;if(!n){p.act===null&&ut.fn!==vl&&ut.fn;return}n.x!=null&&Math.hypot(n.x-B.x,n.z-B.z)>(n.sr||3)+2.2&&Tn()}function kp(n,e){let t=p.base,i=B;t.fire>0&&(t.fire=Math.max(0,t.fire-e),t.fire<=0&&(De(C("\u0627\u0646\u0637\u0641\u0623\u062A \u0627\u0644\u0646\u0627\u0631","The fire went out"),"bad"),Wn())),t.water<tt.waterMax&&(t.waterH+=e,t.waterH>=tt.waterRefillH&&(t.waterH=0,t.water++,Wn())),t.fire>0&&Math.hypot(i.x,i.z)<3.6&&p.hp<100&&p.healT<=0&&p.hunger>15&&p.thirst>15&&!p.sleep&&(p.hp=Math.min(100,p.hp+tt.fireHeal*n),It())}function zp(n,e){let t=p.sleep?tt.sleepDrain:1;p.hunger=Qt(p.hunger-tt.hungerH*e*t,0,100),p.thirst=Qt(p.thirst-tt.thirstH*e*t,0,100),p.energy=p.sleep?Qt(p.energy+tt.sleepGain*(p.base.tent>=2?1.25:1)*e,0,100):Qt(p.energy-tt.energyH*e,0,100);let i=0;p.hunger<=0&&(i+=tt.starve),p.thirst<=0&&(i+=tt.dehydrate),p.energy<=0&&(i+=tt.exhaust),p.sleep&&(p.hp=Math.min(100,p.hp+tt.sleepHp*e),i=0),i>0&&!p.over&&(p.hp=Math.max(0,p.hp-i*n),p.noteT=(p.noteT||0)-n,p.noteT<=0&&(p.noteT=6,De(p.thirst<=0?C("\u0639\u0637\u0634\u0627\u0646! \u0627\u0634\u0631\u0628","Dehydrated! Drink"):p.hunger<=0?C("\u062C\u0648\u0639\u0627\u0646! \u0643\u064F\u0644","Starving! Eat"):C("\u0645\u0646\u0647\u0643! \u0646\u0645","Exhausted! Sleep"),"bad")),p.hp<=0&&Hp()),p.needT=(p.needT||0)-n,p.needT<=0&&(p.needT=.5,It())}var ui=document.createElement("div");ui.id="fade";ui.style.cssText="position:fixed;inset:0;z-index:6;background:#02040a;opacity:0;pointer-events:none;transition:opacity .6s;display:flex;align-items:center;justify-content:center;font-size:22px;color:#9fb4d8;letter-spacing:2px";document.body.appendChild(ui);function pT(){if(xt.some(t=>(t.state==="chase"||t.state==="attack")&&Math.hypot(t.x-B.x,t.z-B.z)<30)){De(C("\u0645\u0627 \u062A\u0642\u062F\u0631 \u062A\u0646\u0627\u0645 \u0648\u0627\u0644\u062E\u0637\u0631 \u0642\u0631\u064A\u0628","You cannot sleep with danger close"),"bad");return}let n=p.phase==="night"||p.phase==="dusk";if(p.energy>=70){De(C("\u0645\u0648 \u0645\u062A\u0639\u0628 \u0627\u0644\u062D\u064A\u0646","You are not tired"),"bad");return}if(n&&p.sleptDay===p.day){De(C("\u0646\u0645\u062A \u0647\u0627\u0644\u0644\u064A\u0644\u0629. \u0627\u0644\u0644\u064A\u0644 \u0645\u0627 \u064A\u0646\u0627\u0645 \u0645\u0631\u062A\u064A\u0646","You already slept tonight"),"bad");return}n&&(p.sleptDay=p.day),Tn();let e=n?Qt((6.5-p.clockH+24)%24,2,10):Qt((100-p.energy)/tt.sleepGain,2,6);p.sleep={left:e,total:e},ui.textContent=C("\u0646\u0648\u0645...","Sleeping..."),ui.style.opacity="1",p.search=null}function mT(n){let e=p.sleep,t=Math.min(e.left,n*tt.sleepSpeed*1);if(e.left-=t,Gp(t),zp(n,t),kp(n,t),pp(),D_(n),e.left<=.001){p.sleep=null,ui.style.opacity="0";for(let i of[...xt])i.state!=="dead"&&Math.hypot(i.x,i.z)<18&&Ys(i);p.heat=0,Hr(vn().phaseMsg[p.phase],2200),Le.dawn(),pi()}}var sl=[{ar:"\u0627\u062C\u0645\u0639 \u0645\u0646 \u062D\u0648\u0644 \u0627\u0644\u0645\u062E\u064A\u0645: 3 \u062D\u0637\u0628 \u06482 \u062D\u062C\u0631 \u06482 \u0623\u0644\u064A\u0627\u0641",en:"Gather around camp: 3 wood, 2 stone, 2 fibre",done:()=>(p.got.wood||0)>=3&&(p.got.stone||0)>=2&&(p.got.fiber||0)>=2},{ar:"\u0627\u0635\u0646\u0639 \u0641\u0623\u0633 \u062D\u062C\u0631\u064A (C): \u0623\u0648\u0644 \u0623\u062F\u0627\u0629 \u0644\u0643",en:"Craft a stone axe (C): your first tool",done:()=>!!p.flags.axe},{ar:"\u0627\u0630\u0647\u0628 \u0644\u0644\u0628\u0631\u0643\u0629: \u0627\u0633\u062D\u0628 \u0645\u0627\u0621\u060C \u0627\u062D\u0641\u0631 \u0637\u064A\u0646\u060C \u0627\u0643\u0633\u0631 \u0635\u0648\u0651\u0627\u0646",en:"Go to the pond: draw water, dig clay, break flint",done:()=>!!p.flags.drew&&(p.got.clay||0)>=2&&(p.got.flint||0)>=1},{ar:"\u0627\u0628\u0646\u0650 \u0646\u0627\u0631 \u0627\u0644\u0645\u062E\u064A\u0645 (\u062D\u0637\u0628 \u0648\u062D\u062C\u0631) \u0648\u0623\u0634\u0639\u0644\u0647\u0627 \u0628\u0627\u0644\u0635\u0648\u0651\u0627\u0646",en:"Build the campfire (wood and stone) and light it with flint",done:()=>!!p.flags.fire},{ar:"\u0627\u0635\u0646\u0639 \u0631\u0645\u062D (\u062D\u0637\u0628 \u0648\u0635\u0648\u0651\u0627\u0646 \u0648\u0644\u064A\u0641)",en:"Craft a spear (wood, flint, fibre)",done:()=>!!p.flags.wpn2},{ar:"\u0627\u0628\u0646\u0650 \u0627\u0644\u0641\u0631\u0646 \u0627\u0644\u0637\u064A\u0646\u064A (\u0637\u064A\u0646 \u0648\u062D\u062C\u0631)",en:"Build the clay oven (clay and stone)",done:()=>p.base.grill},{ar:"\u0623\u0635\u0644\u062D \u0627\u0644\u0648\u0631\u0634\u0629 (\u0645\u0633\u062A\u0648\u0649 1)",en:"Repair the workbench (level 1)",done:()=>p.base.bench>=1},{ar:"\u0641\u062A\u0651\u0634 3 \u0635\u0646\u0627\u062F\u064A\u0642 \u0628\u0631\u0647 \u0627\u0644\u0645\u062E\u064A\u0645",en:"Search 3 containers outside camp",done:()=>p.looted>=3},{ar:"\u0623\u0635\u0644\u062D \u0627\u0644\u062E\u064A\u0645\u0629 \u0639\u0634\u0627\u0646 \u062A\u0646\u0627\u0645 \u0648\u062A\u062D\u0641\u0638",en:"Repair the tent so you can sleep and save",done:()=>p.base.tent>=1},{ar:"\u0627\u0646\u0635\u0628 \u0641\u062E \u0639\u0646\u062F \u0622\u062B\u0627\u0631 \u0623\u0631\u0646\u0628",en:"Set a snare by rabbit tracks",done:()=>!!p.flags.snare},{ar:"\u0627\u0635\u0645\u062F \u0644\u064A\u0646 \u0627\u0644\u064A\u0648\u0645 \u0627\u0644\u062B\u0627\u0644\u062B",en:"Survive until day 3",done:()=>p.day>=3},{ar:"\u0637\u0648\u0651\u0631 \u0627\u0644\u0648\u0631\u0634\u0629 \u0644\u0644\u0645\u0633\u062A\u0648\u0649 2",en:"Upgrade the workbench to level 2",done:()=>p.base.bench>=2},{ar:"\u0627\u0628\u0646\u0650 \u0635\u0646\u062F\u0648\u0642 \u0627\u0644\u062A\u062E\u0632\u064A\u0646",en:"Build the storage chest",done:()=>p.base.storage},{ar:"\u0627\u0635\u0645\u062F \u0644\u064A\u0646 \u0627\u0644\u064A\u0648\u0645 \u0627\u0644\u0633\u0627\u062F\u0633",en:"Survive until day 6",done:()=>p.day>=6}];function gT(){let n=p.obj;for(;n<sl.length&&sl[n].done();)n++;n!==p.obj&&(p.obj=n,De(C("\u2713 \u0623\u0646\u062C\u0632\u062A \u0627\u0644\u0645\u0647\u0645\u0629","\u2713 Goal complete"),"rare"),Le.pick());let e=ne("obj");if(!kt.hints||!p.running){e.style.display="none";return}e.style.display="block",ne("objS").innerHTML=p.obj>=sl.length?C("\u0627\u0635\u0645\u062F \u0648\u0637\u0648\u0651\u0631 \u0642\u0627\u0639\u062F\u062A\u0643. \u0644\u0627 \u064A\u0648\u062C\u062F \u0647\u062F\u0641 \u0646\u0647\u0627\u0626\u064A","Survive and grow your camp. There is no final goal"):`<b>${p.obj+1}/${sl.length}</b> ${sl[p.obj][Yt]}`}function _T(){let n=p.bag.map(s=>({t:"item",id:s.id,n:s.n}));if(p.slots.forEach(s=>{s&&n.push({t:"weapon",id:s.id,dur:Math.max(1,Math.round(s.dur))})}),!n.length)return;let[e,t]=Zh(B.x,B.z,2),i=Ws("corpse",e,t,.5,{dyn:!0,respawn:!1,fixed:n});return i.expH=p.totalH+tt.corpseH,i}function Hp(){if(p.over)return;p.over=!0,p.running=!1,p.deaths++,Le.pdie(),Tn(),p.search=null,ne("healBar").style.display="none",p.healT=0,_T(),p.bag.length=0,p.slots=[null,null,null,null],p.sel=-1,As(),Qs(),It();let n=p.day;try{n=Math.max(p.day,parseInt(localStorage.getItem("gw3dBest")||"0",10)||0),localStorage.setItem("gw3dBest",String(n))}catch{}let e=vn().stats;ne("overStats").innerHTML=`<div><b>${p.day}</b>${e.days}</div><div><b>${Math.floor(p.totalH)}</b>${e.hours}</div><div><b>${p.kills}</b>${e.kills}</div><div><b>${p.looted}</b>${e.loot}</div><div><b>${p.deaths}</b>${e.deaths}</div><div><b>${n}</b>${e.best}</div>`,ne("overNote").textContent=C("\u0623\u063A\u0631\u0627\u0636\u0643 \u0628\u0642\u064A\u062A \u0641\u064A \u0634\u0646\u0637\u0629 \u0645\u0643\u0627\u0646 \u0645\u0648\u062A\u0643 (\u062A\u0638\u0647\u0631 \u0641\u064A \u0627\u0644\u062E\u0631\u064A\u0637\u0629 \u0627\u0644\u0635\u063A\u064A\u0631\u0629 \u0644\u064A\u0648\u0645 \u0643\u0627\u0645\u0644). \u0627\u0644\u0642\u0627\u0639\u062F\u0629 \u0648\u0627\u0644\u0635\u0646\u062F\u0648\u0642 \u0633\u0644\u064A\u0645\u064A\u0646.","Your gear stays in a bag where you fell (shown on the minimap for a full day). Your camp and storage are safe."),pi(!1,!0),ne("over").classList.remove("hidden")}function O_(){p.over=!1,p.hp=50,p.hunger=Math.max(p.hunger,60),p.thirst=Math.max(p.thirst,60),p.energy=Math.max(p.energy,60),p.deaths>=2&&xl("stick",1),p.heat=0,p.hordeT=0,Bp();for(let n of[...xt])n.state!=="dead"&&Math.hypot(n.x-B.x,n.z-B.z)<22&&Ys(n);p.running=!0,ne("over").classList.add("hidden"),It(),Hr(C("\u0635\u062D\u064A\u062A \u0641\u064A \u0627\u0644\u0642\u0627\u0639\u062F\u0629","You wake at camp"),1800)}function Gp(n){p.totalH+=n,p.clockH=(p.startH+p.totalH)%24;let e=dl(p.clockH);e!==p.phase&&(p.phase=e,p.sleep||(Hr(vn().phaseMsg[e],2800),e==="dawn"?Le.dawn():(e==="dusk"||e==="night")&&Le.dusk()),e==="dawn"&&(F_()&&!p.sleep&&De(C("\u0641\u062E \u0641\u064A\u0647 \u0635\u064A\u062F!","A snare caught something!"),"rare"),pi()),e==="night"&&mp()),p.day=Math.max(1,Math.floor((p.startH+p.totalH-5+24)/24)),fl(p.clockH)}var xT=[[0,0,0,0,0],[0,0,1,2,2],[1,2,3,4,5],[2,3,4,6,7]],vT=[3,5,8,12,14],yT=n=>n<=1?0:n<=3?1:n<=7?2:n<=14?3:4;function MT(n,e){let t=Math.hypot(n,e)>11&&Math.hypot(n,e)<Ei-1.5;return Jh(n,e,1,i=>{!i.dead&&Math.hypot(i.x-n,i.z-e)<i.r+.6&&(t=!1)}),t}function Vp(){let n=xt.filter(e=>e.type==="brute"&&e.state!=="dead").length;return p.day>=6&&n<1+Math.floor((p.day-3)/3)&&Math.random()<.07?"brute":p.day>=3&&Math.random()<Math.min(.08+(p.day-2)*.04,.32)?"runner":"walker"}function B_(){let n=Math.min(p.day-1,12),e=p.phase==="night"?3+.9*n:p.phase==="dusk"?2+.6*n:1+.45*n;return Math.min(14,Math.round(e))}function bT(){let n=B,e=yT(p.day),t=B_(),i=[0,0,0,0];for(let h of xt)h.state!=="dead"&&!h.grave&&!h.horde&&i[g_(h.x,h.z)]++;let s=-1,r=0;for(let h=1;h<=3;h++){let u=Math.round(xT[h][e]*t/vT[e])-i[h];u>r&&(r=u,s=h)}if(s<0)return;let a=Vp(),[o,l]=dp[s],c=p.safeT>0?25:16;for(let h=0;h<14;h++){let u=Math.sqrt(Ut(o*o,l*l)),f=Math.random()*Math.PI*2,d=Math.cos(f)*u,g=Math.sin(f)*u;if(!(Math.hypot(d-n.x,g-n.z)<c||!MT(d,g))){tu(a,d,g,Math.random()<.5?"wander":"idle");return}}}function ST(n){if(p.safeT=Math.max(0,(p.safeT||0)-n),p.popT-=n,p.popT>0)return;p.popT=1.6;let e=0;for(let i of xt)i.state!=="dead"&&!i.grave&&!i.horde&&e++;let t=B_();if(e<t)bT();else if(e>t+2){let i=null,s=400;for(let r of xt){if(r.state==="dead"||r.state==="chase"||r.state==="attack"||r.horde||r.grave)continue;let a=(r.x-B.x)**2+(r.z-B.z)**2;a>s&&(s=a,i=r)}i&&Ys(i)}for(let i of[...xt])!i.grave||p.phase==="night"||p.phase==="dusk"||i.state==="dead"||(i.graveT=(i.graveT||0)+1.6,i.graveT>30&&(di(i.x,.3,i.z,8,5916208,2,2),Ys(i)));for(let i of[...xt])i.state!=="dead"&&!i.horde&&i.state!=="chase"&&i.state!=="attack"&&(i.x-B.x)**2+(i.z-B.z)**2>3600&&Ys(i)}function k_(){let n=Math.min(2+Math.floor(p.day/2),12),e=Math.random()*Math.PI*2;for(let t=0;t<8;t++){let i=Math.cos(e)*30,s=Math.sin(e)*30;if(Math.hypot(i-B.x,s-B.z)>20)break;e=Math.random()*Math.PI*2}for(let t=0;t<n;t++){let i=e+(Math.random()-.5)*.5,s=ln(26,33),r=tu(Vp(),Math.cos(i)*s,Math.sin(i)*s,"chase");r.horde=!0}p.heat=Math.max(0,p.heat-45),p.hordeCd=90,p.hordeT=6,p.hordeDir={x:Math.cos(e)-B.x/40,z:Math.sin(e)-B.z/40};{let t=Math.hypot(p.hordeDir.x,p.hordeDir.z)||1;p.hordeDir.x/=t,p.hordeDir.z/=t}Hr(vn().horde,2800),Le.horn(),p.shake=.4}function wT(n){p.heat=Math.max(0,p.heat-(p.phase==="night"?1.8:3)*n),p.hordeCd=Math.max(0,p.hordeCd-n),p.torch&&Xs.dark>.4&&(p.heat+=.25*n),p.hordeCd<=0&&p.day>=4&&p.heat>(p.phase==="night"?55:80)&&k_();let e=ne("hordeArrow");if(p.hordeT>0){p.hordeT-=n,e.style.display="block";let t=Math.min(innerWidth,innerHeight)*.36,i=p.hordeDir.x,s=p.hordeDir.z;e.style.transform=`translate(${i*t}px, ${s*t*.8}px) rotate(${Math.atan2(i,-s)}rad)`}else e.style.display="none";p.noiseLvl=Math.max(B.speed>.05?5:0,p.noiseLvl-16*n)}function Kg(n,e){let t=null,i=n*n;for(let s of xt){if(s.state==="dead"||s.state==="rising")continue;let r=s.x-B.x,a=s.z-B.z,o=r*r+a*a;o>i||e&&s.state!=="chase"&&s.state!=="attack"&&o>9||(i=o,t=s)}return t}var Jg={},qi=new rt(new Ht,new Gt({color:16777215,transparent:!0,opacity:0,side:Hn,depthWrite:!1,toneMapped:!1,fog:!1}));qi.visible=!1;qi.position.y=.55;He.add(qi);var ol=0;function TT(n,e,t){let i=Jg[n]||(Jg[n]=new Ma(e.reach*.5,e.reach,24,1,Math.PI/2-e.arc*Math.PI/360,e.arc*Math.PI/180).rotateX(Math.PI/2));qi.geometry=i,qi.position.x=B.x,qi.position.z=B.z,qi.rotation.y=t,qi.visible=!0,ol=.17}function ET(n){let e=B,t=n.def;if(t.kind==="gun"){if(Ct("ammo")<t.ammo){e.cd=.3,Le.click(),p.t-(p.noAmmoT||0)>1.5&&(p.noAmmoT=p.t,De(vn().noAmmo,"bad"));return}if(n.item.dur/ei(n.item)<.2&&Math.random()<.15){p.jamT=.9,e.cd=.9,De(vn().jam,"bad"),Le.click();return}Ks("ammo",t.ammo),e.cd=t.rate,Yd(e,"Shoot",!1,1.4),Vw(t),Le[t.sfx](),p.heat+=t.heat,Js(e.x,e.z,t.noise),It(),Jd(n.item,t.durCost||1)}else{e.cd=t.rate,e.swingT=0,Le.swing(),Yd(e,"Swing",!1,Math.max(.8,.6/t.rate));let i=Ce.ax,s=Ce.az,r=t.arc*Math.PI/360,a=Math.atan2(i,s),o=0;for(let l of xt){if(l.state==="dead"||l.state==="rising")continue;let c=l.x-e.x,h=l.z-e.z,u=Math.hypot(c,h);u>t.reach+l.r||(Math.abs(hl(a,Math.atan2(c,h)))<r||u<l.r+.5)&&(Pp(l,t.dmg,c,h,!0,t.knock),o++)}for(let l of ml){if(l.dead)continue;let c=l.x-e.x,h=l.z-e.z;Math.hypot(c,h)<t.reach+.4&&Math.abs(hl(a,Math.atan2(c,h)))<r&&(l.hp-=1,Le.clank(l.x,l.z),l.hp<=0&&Cp(l))}o&&(Le.thud(),p.shake=Math.min(.5,p.shake+.08*o)),TT(n.id,t,a),Js(e.x,e.z,t.noise,!1),p.heat+=t.heat,n.item&&Jd(n.item,m_[n.id]?2:1)}}var AT=()=>kt.aim||mn.has("auto");function RT(n){let e=B,t=Ce.mx,i=Ce.mz;ut.fn||(($i.has("KeyW")||$i.has("ArrowUp"))&&(i-=1),($i.has("KeyS")||$i.has("ArrowDown"))&&(i+=1),($i.has("KeyA")||$i.has("ArrowLeft"))&&(t-=1),($i.has("KeyD")||$i.has("ArrowRight"))&&(t+=1));let s=Math.hypot(t,i);s>1&&(t/=s,i/=s);let r=5.4*(p.energy<15?.85:1)*(p.hunger<=0?.88:1);e.x+=t*r*n,e.z+=i*r*n,op(e,e.r),e.speed=s>1?1:s;let a=Vh(),o=a.def,l=Ce.firing&&!ut.fn;if(Ce.manualAimT-=n,AT()&&Ce.manualAimT<=0&&!ut.fn){let h=Kg(o.kind==="gun"?15:o.reach+1,!0);if(h){let u=h.x-e.x,f=h.z-e.z,d=Math.hypot(u,f)||1;Ce.ax=u/d,Ce.az=f/d,l=o.kind==="gun"||d<o.reach+.6}else s>.2&&(Ce.ax=t/s,Ce.az=i/s)}else if(Ce.assist&&l&&o.kind==="gun"){let h=Kg(16,!0);if(h){let u=h.x-e.x,f=h.z-e.z,d=Math.hypot(u,f)||1;if((u*Ce.ax+f*Ce.az)/d>.975){Ce.ax=Fn(Ce.ax,u/d,.5),Ce.az=Fn(Ce.az,f/d,.5);let v=Math.hypot(Ce.ax,Ce.az)||1;Ce.ax/=v,Ce.az/=v}}}s>.15&&!l&&p.t-Ce.aimAt>(Zs?.3:1.2)&&(Ce.ax=t/s,Ce.az=i/s);let c=Math.atan2(Ce.ax,Ce.az);if(e.yaw+=hl(e.yaw,c)*Math.min(1,n*16),e.obj.position.set(e.x,0,e.z),e.obj.rotation.y=e.yaw,e.blob.position.x=e.x,e.blob.position.z=e.z,e.speed>.6?cl(e,"Run",.9+e.speed*.25):e.speed>.05?cl(e,"Walk",1):cl(e,"Idle",1),e.speed>.05){if(e.stepT=(e.stepT||0)-n,e.stepT<=0){let h=e.speed>.6;e.stepT=h?.3:.48,Le.step(e.x,e.z,h)}}else e.stepT=.08;if(bp(e,n),e.mixer.update(n),e.cd-=n,p.jamT-=n,l&&e.cd<=0&&p.jamT<=0&&!p.over&&ET(a),e.recoil=Math.max(0,e.recoil-n*14),e.rifle.position.z=e.rifle.userData.base.z-e.recoil*.07,e.skinned)e.swingT=1;else if(e.swingT<1){e.swingT=Math.min(1,e.swingT+n/.2);let h=e.swingT*e.swingT*(3-2*e.swingT);e.rifle.rotation.y=Fn(1,-1,h)}else e.rifle.rotation.y=0;if(e.flashT>0&&(e.flashT-=n,e.flashT<=0&&(e.flash.intensity=0)),ol>0&&(ol-=n,qi.material.opacity=Math.max(0,ol/.17)*.55,ol<=0&&(qi.visible=!1)),p.healT>0){p.healT-=n;let h=1-Math.max(0,p.healT)/p.healDur;p.hp=Fn(p.healFrom,p.healTo,h),ne("healFill").style.transform=`scaleX(${h})`,It(),p.healT<=0&&(ne("healBar").style.display="none")}}var bs=new F,rl=48;function CT(n){let e=innerWidth/innerHeight;jt.aspect=e;let t=1-Math.exp(-n*3);if(p.custom){let i=e>1.15;Ph.set(B.x,.92,B.z),bs.lerp(Ph,1-Math.exp(-n*6)),jt.position.lerp(Vd.set(B.x+.4,1.25,B.z+(i?4.4:5.4)),1-Math.exp(-n*5)),rl=Fn(rl,34,1-Math.exp(-n*5)),jt.setViewOffset(innerWidth,innerHeight,i?innerWidth*.16:0,i?0:innerHeight*.2,innerWidth,innerHeight)}else{jt.view&&jt.view.enabled&&jt.clearViewOffset();let i=(e<1?20:15.5)*kt.zoom,s=kt.pitch*Math.PI/180;Pr.x=Fn(Pr.x,Ce.ax*1.1,t),Pr.z=Fn(Pr.z,Ce.az*1.1,t),Ph.set(B.x+Pr.x,.8,B.z+.5+Pr.z),bs.lerp(Ph,1-Math.exp(-n*9));let r=Vd.set(bs.x,Math.sin(s)*i,bs.z+Math.cos(s)*i);jt.position.lerp(r,1-Math.exp(-n*7)),rl=Fn(rl,46,1-Math.exp(-n*5)),p.shake=Math.max(0,p.shake-n*1.8),p.shake>0&&jt.position.add(Yi.set((Math.random()-.5)*p.shake,(Math.random()-.5)*p.shake*.6,(Math.random()-.5)*p.shake))}jt.fov=rl,jt.lookAt(bs),jt.updateProjectionMatrix(),B&&(Uh.uP.value.set(B.x,1,B.z),Uh.uC.value.copy(jt.position),Uh.uOn.value=p.running&&!p.custom?1:0),fi.position.copy(bs).add(a_),fi.target.position.copy(bs)}var Cd=0;function PT(n){if(Cd-=n,Cd<=0){Cd=.4;let s=f_.map(r=>({l:r,d:(r.x-B.x)**2+(r.z-B.z)**2})).sort((r,a)=>r.d-a.d);for(let r=0;r<Ba.length;r++){let a=s[r];a&&a.d<900?(Ba[r].position.copy(a.l),Ba[r].userData.on=!0):Ba[r].userData.on=!1}}let e=Xs.dark,t=p.base.fire>0;for(let s of Ba)s.intensity=s.userData.on?55*e:0;let i=.86+.14*Math.sin(p.t*13)*Math.sin(p.t*7.3);ip.intensity=t?(16+26*e)*i*Ig(0,.6,p.base.fire):0,Te.flame&&(Te.flame.visible=t,Te.flame.scale.set(1+.07*Math.sin(p.t*9),.88+.28*Math.abs(Math.sin(p.t*11+Math.sin(p.t*3))),1+.07*Math.cos(p.t*8))),B.spot.intensity=p.torch&&e>.25&&!p.custom?140*Ig(.25,.7,e):0,ne("darkTint").style.opacity=(e*.9).toFixed(2)}var z_=ne("mini"),$e=z_.getContext("2d"),Pd=0;function IT(){let n=z_.width,e=n/2,t=e/34,i=B;$e.clearRect(0,0,n,n),$e.save(),$e.beginPath(),$e.arc(e,e,e-1,0,7),$e.clip(),$e.fillStyle="rgba(10,18,28,.8)",$e.fillRect(0,0,n,n);let s=a=>e+(a-i.x)*t,r=a=>e+(a-i.z)*t;$e.strokeStyle="rgba(255,90,90,.5)",$e.lineWidth=2,$e.beginPath(),$e.arc(s(0),r(0),Ei*t,0,7),$e.stroke(),$e.fillStyle=p.base.fire>0?"#ff9a3c":"#6b5a48",$e.beginPath(),$e.arc(s(0),r(0),5,0,7),$e.fill(),$e.strokeStyle="rgba(255,154,60,.35)",$e.lineWidth=1.5,$e.beginPath(),$e.arc(s(0),r(0),9*t,0,7),$e.stroke();for(let a of An){if(a.st!=="full"||a.parentGone)continue;let o=s(a.x),l=r(a.z);if(o<-4||l<-4||o>n+4||l>n+4)continue;$e.fillStyle=aT[a.type]||"#aaa";let c=a.nd.big||a.nd.uses?3.2:2;$e.fillRect(o-c/2,l-c/2,c,c)}for(let a of Es)$e.fillStyle=a.st==="caught"?"#ff6a4a":"#e8c26a",$e.fillRect(s(a.x)-2,r(a.z)-2,4,4);for(let a of Qn)if(!a.looted){if(a.kind==="corpse"){$e.fillStyle="#fff",$e.save(),$e.translate(s(a.x),r(a.z)),$e.rotate(Math.PI/4),$e.fillRect(-4,-4,8,8),$e.restore();continue}$e.fillStyle="#"+Xd[a.K.tier].toString(16).padStart(6,"0"),$e.fillRect(s(a.x)-2.5,r(a.z)-2.5,5,5)}for(let a of xt){if(a.state==="dead"||a.state==="rising")continue;let o=a.x-i.x,l=a.z-i.z;if(o*o+l*l>1156)continue;let c=a.state==="chase"||a.state==="attack";$e.fillStyle=c?"#ff3b3b":"rgba(210,120,120,.55)",$e.beginPath(),$e.arc(s(a.x),r(a.z),c?3.2:2.2,0,7),$e.fill()}$e.restore(),$e.save(),$e.translate(e,e),$e.rotate(Math.atan2(Ce.ax,-Ce.az)),$e.fillStyle="#fff",$e.beginPath(),$e.moveTo(0,-7),$e.lineTo(5,5),$e.lineTo(-5,5),$e.closePath(),$e.fill(),$e.restore()}var jg=n=>String(n).padStart(2,"0");function LT(n){let e=p.clockH;ne("clockTime").textContent=jg(Math.floor(e))+":"+jg(Math.floor(e%1*60)),ne("dayNo").textContent=p.day,ne("phase").textContent=vn().phase[p.phase],ne("noiseFill").style.transform=`scaleX(${Qt(p.noiseLvl/36,0,1)})`,Pd-=n,Pd<=0&&(Pd=.1,IT())}var Wp="gw3dSave3",H_="gw3dSave2",Xp=()=>{try{return localStorage.getItem(Wp)||localStorage.getItem(H_)}catch{return null}},$p=()=>!!Xp(),G_=()=>{try{localStorage.removeItem(Wp),localStorage.removeItem(H_)}catch{}},NT=()=>xt.some(n=>n.state!=="dead"&&n.state!=="rising"&&(n.state==="chase"||n.state==="attack"||Math.hypot(n.x-B.x,n.z-B.z)<12)),DT=n=>n.st==="full"&&!n.parentGone&&(!n.nd.uses||n.uses===n.nd.uses);function UT(){let n=e=>Math.round(e*100)/100;return{v:3,t:Date.now(),nres:An.length,ncont:Qn.filter(e=>!e.dyn).length,s:{hp:p.hp,hunger:p.hunger,thirst:p.thirst,energy:p.energy,kills:p.kills,deaths:p.deaths,looted:p.looted,totalH:p.totalH,startH:p.startH,torch:p.torch,sel:p.sel,obj:p.obj,bagCap:p.bagCap,play:p.play,pity:p.pity,gathered:p.gathered,sleptDay:p.sleptDay},slots:p.slots,bag:p.bag,base:p.base,flags:p.flags,got:p.got,cont:Qn.filter(e=>!e.dyn).map(e=>e.looted?[1,n(e.respH)]:e.revealed?[2,e.items]:0),corpses:Qn.filter(e=>e.dyn&&e.kind==="corpse").map(e=>({x:e.x,z:e.z,items:e.items||e.fixed,exp:e.expH})),res:An.map(e=>DT(e)?0:[e.st,n(e.respH),n(e.sapH),e.uses,n(e.nextH),e.parentGone?1:0]),snares:Es.map(e=>[n(e.x),n(e.z),e.st,e.n]),p:{x:B.x,z:B.z,yaw:B.yaw}}}function pi(n=!1,e=!1){if(!B||!p.running&&!p.over||p.sleep||p.emerge)return!1;if(!e&&p.running&&NT())return n&&De(C("\u0645\u0627 \u062A\u0642\u062F\u0631 \u062A\u062D\u0641\u0638 \u0648\u0627\u0644\u062E\u0637\u0631 \u0642\u0631\u064A\u0628","You cannot save with danger close"),"bad"),!1;try{return localStorage.setItem(Wp,JSON.stringify(UT())),p.saveT=tt.autosave,n&&(De(C("\u062A\u0645 \u0627\u0644\u062D\u0641\u0638","Game saved"),"rare"),Le.pick()),!0}catch{return n&&De(C("\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062D\u0641\u0638","Could not save"),"bad"),!1}}function V_(){for(let n of[...xt])Ys(n);qs.length=0;for(let n of ru)n.on=!1,n.m.visible=!1;for(let n of ml)n.dead&&(n.dead=!1,n.hp=3,He.add(n.obj));for(let n of[...Qn])n.dyn?fp(n):(n.looted&&Qh(n,!1),n.revealed=!1,n.items=null,n.prog=0,n.noised=!1);for(let n of Va)He.remove(n.g);Va.length=0;for(let n of An)n.respH=0,n.sapH=0,n.uses=n.nd.uses||0,n.nextH=0,n.parentGone=!1,Ri(n,"full");Ur();for(let n of[...Es])Qd(n);mp();for(let n of su)n.age=99}function W_(){let n;try{n=JSON.parse(Xp())}catch{return!1}if(!n||n.v!==3&&n.v!==2)return!1;let e=n.v===2;V_(),Object.assign(p,{hp:100,over:!1,shake:0,jamT:0,healT:0,heat:0,hordeCd:60,hordeT:0,noiseLvl:0,popT:0,search:null,sleep:null,act:null,emerge:null,play:0,pity:0,gathered:0,sleptDay:0},n.s),p.slots=n.slots.map(s=>s&&Pt[s.id]?{...s,max:s.max||Pt[s.id].dur}:null),p.bag=n.bag.filter(s=>En[s.id]),p.base=Object.assign(gp(),n.base),p.flags=n.flags||{},p.got=n.got||{},e&&(p.base.fireB=!0,p.play=(p.totalH||0)*kr/24);for(let s of[...p.bag,...p.base.store])En[s.id].life&&s.ex==null&&(s.ex=p.totalH+En[s.id].life);if(!e)for(let s of n.snares||[])U_(s[0],s[1],s[2],s[3]);let t=Math.max(0,(Date.now()-(n.t||Date.now()))/6e4),i=Math.min(6,t*.2);if(p.awayNote=null,i>=.05&&(fT(i),p.awayNote={min:Math.round(t),h:i}),p.clockH=(p.startH+p.totalH)%24,p.phase=dl(p.clockH),p.day=Math.max(1,Math.floor((p.startH+p.totalH-5+24)/24)),!e&&n.nres===An.length&&n.ncont===Qn.filter(s=>!s.dyn).length){let s=Qn.filter(r=>!r.dyn);(n.cont||[]).forEach((r,a)=>{let o=s[a];!o||!r||(r[0]===1?(Qh(o,!0),o.respH=r[1]):(o.revealed=!0,o.items=r[1]))}),(n.res||[]).forEach((r,a)=>{let o=An[a];!o||!r||(o.respH=r[1],o.sapH=r[2],o.uses=r[3],o.nextH=r[4],o.parentGone=!!r[5],Ri(o,r[0]))}),Ur()}for(let s of n.corpses||[]){let[r,a]=Zh(s.x,s.z,2),o=Ws("corpse",r,a,.5,{dyn:!0,respawn:!1,fixed:s.items});o.expH=s.exp}return p.hp<=0&&(p.hp=50,p.hunger=Math.max(p.hunger,60),p.thirst=Math.max(p.thirst,60),p.energy=Math.max(p.energy,60)),fl(p.clockH),Wn(),As(),Qs(),It(),Bp(),!0}document.addEventListener("visibilitychange",()=>{document.hidden&&pi()});addEventListener("pagehide",()=>pi());function FT(){V_(),B||(B=Mp()),Object.assign(p,{hp:100,hunger:80,thirst:70,energy:90,kills:0,deaths:0,over:!1,shake:0,bag:[],bagCap:tt.bagBase,slots:[null,null,null,null],sel:-1,jamT:0,healT:0,totalH:0,startH:Lr,clockH:Lr,phase:dl(Lr),day:1,heat:0,hordeCd:60,hordeT:0,noiseLvl:0,looted:0,popT:0,search:null,sleep:null,act:null,got:{},flags:{},obj:0,base:gp(),saveT:tt.autosave,play:0,pity:0,gathered:0,sleptDay:0,emerge:null,awayNote:null}),ne("healBar").style.display="none",ne("hordeArrow").style.display="none",ne("search").style.display="none",ne("feed").innerHTML="",fl(p.clockH),Wn(),As(),Qs(),It(),Bp(),Hr(C("\u062E\u0631\u062C\u062A \u0645\u0646 \u0627\u0644\u062E\u064A\u0645\u0629. \u0627\u062C\u0645\u0639 \u0645\u0646 \u062D\u0648\u0644\u0643: \u062D\u0637\u0628\u060C \u062D\u062C\u0627\u0631\u0629\u060C \u0623\u0644\u064A\u0627\u0641","You step out of the tent. Gather wood, stones and fibre around you"),3600)}function ou(n="new"){Rn(),ne("start").classList.add("hidden"),ne("over").classList.add("hidden"),Tn(),n==="continue"&&W_()?(Hr(C(`\u0627\u0644\u064A\u0648\u0645 ${p.day}. \u062E\u0631\u062C\u062A \u0645\u0646 \u0627\u0644\u062E\u064A\u0645\u0629`,`Day ${p.day}. You step out of the tent`),2400),p.awayNote&&De(C(`\u063A\u0628\u062A ${p.awayNote.min} \u062F\u0642\u064A\u0642\u0629. \u0645\u0631\u0651\u062A ${p.awayNote.h.toFixed(1)} \u0633\u0627\u0639\u0629 \u0641\u064A \u0627\u0644\u0639\u0627\u0644\u0645`,`You were away ${p.awayNote.min} min. ${p.awayNote.h.toFixed(1)} h passed in the world`))):(G_(),FT()),p.running=!0,p.paused=!1,Or()}function Bh(n){gn.shadowMap.enabled!==n&&(gn.shadowMap.enabled=n,fi.castShadow=n,He.traverse(e=>{e.material&&(e.material.needsUpdate=!0)}))}function X_(){let n=kt.quality,e=window.devicePixelRatio||1;n==="low"?(ws=1,Bh(!1)):n==="high"?(ws=Math.min(e,2),Bh(!mn.has("noshadow"))):(ws=mn.has("pr")?parseFloat(mn.get("pr")):Math.min(e,Zs?2:1.5),Bh(!mn.has("noshadow")),kh=0),gn.setPixelRatio(ws),yl()}function qp(n){Ai&&(Ai.gain.value=kt.vol),document.body.classList.toggle("lefty",!!kt.lefty),ne("fps").style.display=kt.fps||mn.has("debug")?"block":"none",n==="quality"&&X_(),kt.lang!==Yt&&(Yt=kt.lang==="en"?"en":"ar",Or(),ut.fn&&Ip()),n_()}function $_(){let n=(i,s)=>`<div class="seg">${s.map(([r,a])=>`<button class="${String(kt[i])===String(r)?"on":""}" data-s="${i}" data-v="${r}">${a}</button>`).join("")}</div>`,e=(i,s,r,a)=>`<input type="range" min="${s}" max="${r}" step="${a}" value="${kt[i]}" data-r="${i}">`,t=[[!0,C("\u062A\u0634\u063A\u064A\u0644","On")],[!1,C("\u0625\u064A\u0642\u0627\u0641","Off")]];ne("setCard").innerHTML=`<h2>${C("\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A","Settings")}</h2>
    <div class="set"><span>${C("\u0627\u0644\u0644\u063A\u0629","Language")}</span>${n("lang",[["ar","\u0627\u0644\u0639\u0631\u0628\u064A\u0629"],["en","English"]])}</div>
    <div class="set"><span>${C("\u0642\u0631\u0628 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627","Camera zoom")}</span>${e("zoom",.7,1.5,.05)}</div>
    <div class="set"><span>${C("\u0632\u0627\u0648\u064A\u0629 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627","Camera tilt")}</span>${e("pitch",36,64,1)}</div>
    <div class="set"><span>${C("\u0627\u0644\u0635\u0648\u062A","Volume")}</span>${e("vol",0,1,.05)}</div>
    <div class="set"><span>${C("\u0645\u0633\u0627\u0639\u062F \u0627\u0644\u062A\u0635\u0648\u064A\u0628","Aim assist")}</span>${n("aim",t)}</div>
    <div class="set"><span>${C("\u0648\u0636\u0639 \u0627\u0644\u064A\u062F \u0627\u0644\u064A\u0633\u0631\u0649","Left-handed layout")}</span>${n("lefty",t)}</div>
    <div class="set"><span>${C("\u0627\u0644\u062C\u0648\u062F\u0629","Quality")}</span>${n("quality",[["auto",C("\u062A\u0644\u0642\u0627\u0626\u064A","Auto")],["low",C("\u0645\u0646\u062E\u0641\u0636\u0629","Low")],["high",C("\u0639\u0627\u0644\u064A\u0629","High")]])}</div>
    <div class="set"><span>${C("\u0627\u0644\u0645\u0647\u0627\u0645 \u0627\u0644\u0645\u0633\u0627\u0639\u062F\u0629","Goal hints")}</span>${n("hints",t)}</div>
    <div class="set"><span>${C("\u0639\u0631\u0636 \u0627\u0644\u0623\u062F\u0627\u0621 (FPS)","Show FPS")}</span>${n("fps",t)}</div>
    <div class="cardfoot" style="flex-wrap:wrap"><button class="cbtn" data-x="custom">${C("\u062A\u062E\u0635\u064A\u0635 \u0627\u0644\u0634\u062E\u0635\u064A\u0629","Customize character")}</button>${p.running?`<button class="cbtn" data-x="save">${C("\u0627\u062D\u0641\u0638 \u0627\u0644\u0622\u0646","Save now")}</button>`:""}<button class="cbtn" data-x="reset">${C("\u0645\u0633\u062D \u0627\u0644\u062A\u0642\u062F\u0645","Erase progress")}</button><button class="cbtn go" data-x="close">${C("\u0631\u062C\u0648\u0639","Back")}</button></div>`}function Yp(){p.sleep||(Tn(),p.paused=!0,$_(),ne("settings").classList.add("show"))}function Yh(){ne("settings").classList.remove("show"),p.custom||(p.paused=!1)}var Id=0;ne("setCard").addEventListener("click",n=>{let e=n.target.closest("button");if(!e)return;if(Rn(),e.dataset.s){let i=e.dataset.v;i=i==="true"?!0:i==="false"?!1:i,kt[e.dataset.s]=i,qp(e.dataset.s==="quality"?"quality":""),$_();return}let t=e.dataset.x;t==="close"?Yh():t==="save"?pi(!0):t==="custom"?q_():t==="reset"&&(p.t-Id<3?(G_(),Id=0,Yh(),p.running?ou("new"):(ne("btnContinue").style.display="none",Or())):(Id=p.t,e.textContent=C("\u0627\u0636\u063A\u0637 \u0645\u0631\u0629 \u062B\u0627\u0646\u064A\u0629 \u0644\u0644\u062A\u0623\u0643\u064A\u062F","Tap again to confirm")))});ne("setCard").addEventListener("input",n=>{let e=n.target.dataset.r;e&&(kt[e]=parseFloat(n.target.value),qp())});ne("settings").addEventListener("pointerdown",n=>{n.target===ne("settings")&&Yh()});var OT={skin:"#d6a784",jacket:"#587a3a",pants:"#2b2d31"};function Ld(n,e){return e.map((t,i)=>`<span class="sw ${_t[n]===i?"on":""}" style="background:${t||OT[n]}" data-k="${n}" data-v="${i}"></span>`).join("")}function ll(){ne("custom").innerHTML=`<div class="swrow"><span>${C("\u0627\u0644\u0627\u0633\u0645","Name")}</span><input type="text" maxlength="14" value="${_t.name.replace(/"/g,"")}" data-name placeholder="${C("\u0627\u0633\u0645 \u0627\u0644\u0646\u0627\u062C\u064A","Survivor name")}"></div>
    <div class="swrow"><span>${C("\u0627\u0644\u0628\u0634\u0631\u0629","Skin")}</span>${Ld("skin",_p)}</div>
    <div class="swrow"><span>${C("\u0627\u0644\u062C\u0627\u0643\u064A\u062A","Jacket")}</span>${Ld("jacket",xp)}</div>
    <div class="swrow"><span>${C("\u0627\u0644\u0628\u0646\u0637\u0627\u0644","Pants")}</span>${Ld("pants",vp)}</div>
    <div class="swrow"><span>${C("\u0627\u0644\u0631\u0623\u0633","Head")}</span>${gw.map(n=>`<button class="hbtn ${_t.head===n?"on":""}" data-h="${n}">${xw[n][Yt==="ar"?0:1]}</button>`).join("")}</div>
    <div class="swrow"><span>${C("\u0627\u0644\u0633\u062A\u0631\u0629","Vest")}</span><button class="hbtn ${_t.vest?"on":""}" data-vest>${_t.vest?C("\u0645\u0641\u0639\u0651\u0644\u0629","On"):C("\u0628\u062F\u0648\u0646","Off")}</button></div>
    <div class="swrow" style="justify-content:space-between"><button class="hbtn" data-reset>${C("\u0627\u0644\u0623\u0635\u0644\u064A","Default")}</button><button class="hbtn on" data-done style="padding:8px 26px">${C("\u062A\u0645","Done")}</button></div>`}var Nd=null,Ha=null;function BT(){if(Nd)return Nd;let n={x:0,z:30,d:-1};for(let e=-40;e<=40;e+=4)for(let t=-40;t<=40;t+=4){if(Math.hypot(e,t)>28||Math.hypot(e,t)<12)continue;let i=99;Jh(e,t,12,s=>{i=Math.min(i,Math.hypot(s.x-e,s.z-t)-s.r)}),i>n.d&&(n={x:e,z:t,d:i})}return Nd=n}function q_(){if(p.custom=!0,p.paused=!0,ne("settings").classList.remove("show"),ne("start").classList.add("hidden"),document.body.classList.add("customizing"),B){Ha={x:B.x,z:B.z,yaw:B.yaw};let n=BT();B.x=n.x,B.z=n.z,B.yaw=0,bs.set(n.x,.9,n.z),jt.position.set(n.x+.4,1.25,n.z+5.5)}ll(),ne("custom").classList.add("show")}function Y_(){B&&Ha&&(B.x=Ha.x,B.z=Ha.z,B.yaw=Ha.yaw,Ha=null,B.obj.position.set(B.x,0,B.z),B.obj.rotation.y=B.yaw,B.blob.position.x=B.x,B.blob.position.z=B.z,bs.set(B.x,.8,B.z)),p.custom=!1,ne("custom").classList.remove("show"),document.body.classList.remove("customizing"),Ga(),p.running||ne("start").classList.remove("hidden"),p.paused=!1}ne("custom").addEventListener("click",n=>{let e=n.target;if(Rn(),e.dataset.k)_t[e.dataset.k]=+e.dataset.v,Ih(),Ga(),ll();else if(e.dataset.h)_t.head=e.dataset.h,Ih(),Ga(),ll();else if("vest"in e.dataset)_t.vest=!_t.vest,Ih(),Ga(),ll();else if("reset"in e.dataset){let t=_t.name;Object.assign(_t,x_,{name:t}),Ih(),Ga(),ll()}else"done"in e.dataset&&Y_()});ne("custom").addEventListener("input",n=>{"name"in n.target.dataset&&(_t.name=n.target.value.slice(0,14),Ga())});function Dd(n,e,t,i,s,r=!0){let a=e-n.x,o=t-n.z,l=Math.hypot(a,o)||1,c=n.state==="chase"?Math.sin(n.wob)*.25:0,h=a/l,u=o/l;n.x+=(h-u*c)*i*s,n.z+=(u+h*c)*i*s,r&&(n.yaw+=hl(n.yaw,Math.atan2(a,o))*Math.min(1,s*6));{let f=n.cur&&n.skinned?n.cur:n.acts.Walk;f&&(f.timeScale=n.def.anim*Qt(i/n.def.speed,.35,1.25))}return l}function kT(n,e){let t=B,i=t.x-n.x,s=t.z-n.z,r=Math.hypot(i,s)||1;if(n.flashT>0){n.flashT-=e;let o=Math.max(0,n.flashT/.1);Zd(n,.7*o,.08*o,.05*o),n.fl=!0}else n.fl&&(Zd(n,0,0,0),n.fl=!1);if(n.wob+=e*1.7,n.stateT+=e,n.state==="rising"){n.riseT+=e;let o=Qt(n.riseT/1.5,0,1);n.obj.position.y=-2.2*(1-o)*(1-o),n.obj.rotation.x=(1-o)*-.5,!n.burst2&&n.riseT>.7&&(n.burst2=!0,di(n.x,.3,n.z,10,5916208,3,3),Le.rise(n.x,n.z)),o>=1&&(n.obj.position.y=0,n.obj.rotation.x=0,n.blob.visible=!0,r<30&&Math.random()<.5?(Ti(n,"chase"),wp(n)):Ti(n,"wander"));return}if(n.state==="dead"){n.deadT+=e,n.skinned&&n.acts.Death||(n.obj.rotation.x=-Math.min(1.5,n.deadT*5.5)),n.deadT>3&&(n.obj.position.y=-Math.min(.5,(n.deadT-3)*.2));return}if(n.state!=="chase"&&n.state!=="attack"&&p.running&&!p.over){let o=Xs.dark>.6,l=n.def.sight*(o?.72:1)+(p.torch&&Xs.dark>.4?4:0);if(r<l)if(r<2.6)Xh(n);else{let c=Math.sin(n.yaw),h=Math.cos(n.yaw);(c*i+h*s)/r>-.34&&Xh(n)}}let a=n.r+t.r+.35;switch(n.state){case"idle":if(n.stateT>2.5+n.wob%2){let o=Math.random()*6.28,l=3+Math.random()*6;[n.tx,n.tz]=Zh(n.x+Math.cos(o)*l,n.z+Math.sin(o)*l,1),Ti(n,"wander")}break;case"wander":(Dd(n,n.tx,n.tz,n.def.wander,e)<.8||n.stateT>9)&&Ti(n,"idle");break;case"investigate":(Dd(n,n.tx,n.tz,n.def.speed*.75,e)<1.2||n.stateT>12)&&Ti(n,"idle");break;case"chase":if(r<a){Ti(n,"attack");break}Dd(n,t.x,t.z,n.def.speed*(n.horde?1.06:1),e),r>30&&!n.horde?(n.lostT+=e,n.lostT>5&&(n.lostT=0,n.tx=t.x,n.tz=t.z,Ti(n,"investigate"))):n.lostT=0;break;case"attack":if(n.yaw+=hl(n.yaw,Math.atan2(i,s))*Math.min(1,e*9),r>a+.6){Ti(n,"chase");break}n.atkT+=e,n.atkT>.42&&(n.atkT=-.5,p.running&&$h(n.def.dmg));break}}function Ud(n){let e=B;for(let t of xt)kT(t,n);for(let t=0;t<xt.length;t++){let i=xt[t];if(i.state==="dead"||i.state==="rising")continue;for(let l=t+1;l<xt.length;l++){let c=xt[l];if(c.state==="dead"||c.state==="rising")continue;let h=c.x-i.x,u=c.z-i.z,f=(i.r+c.r)*.9,d=h*h+u*u;if(d<f*f&&d>1e-6){let g=Math.sqrt(d),v=(f-g)/g*.5;i.x-=h*v,i.z-=u*v,c.x+=h*v,c.z+=u*v}}let s=i.x-e.x,r=i.z-e.z,a=i.r+e.r-.05,o=s*s+r*r;if(o<a*a&&o>1e-6){let l=Math.sqrt(o),c=(a-l)/l;i.x+=s*c,i.z+=r*c}op(i,i.r)}for(let t of xt)t.obj.position.x=t.x,t.obj.position.z=t.z,t.blob.position.x=t.x,t.blob.position.z=t.z,t.obj.rotation.y=t.yaw,(t.state!=="dead"||t.skinned&&t.deadT<2.5)&&Math.abs(t.x-e.x)<42&&Math.abs(t.z-e.z)<42&&t.mixer.update(n);for(let t=qs.length-1;t>=0;t--)qs[t].deadT>8&&(Ys(qs[t]),qs.splice(t,1))}function Or(){document.documentElement.lang=Yt,document.documentElement.dir=Yt==="ar"?"rtl":"ltr";let n=vn();ne("tHp").textContent=n.hp,ne("tDay").textContent=n.day,ne("tNoise").textContent=n.noise,ne("tHunger").textContent=n.hunger,ne("tThirst").textContent=n.thirst,ne("tEnergy").textContent=n.energy,ne("objT").textContent=n.obj,ne("tSub").textContent=n.sub,ne("tHow").textContent=Zs?n.howTouch:n.howDesk,ne("btnMenu").textContent=n.menu,document.querySelectorAll(".menuLink").forEach(t=>{t.textContent="\u2190 "+n.menu}),ne("btnTorch").textContent=n.torch+": "+(p.torch?"\u2713":"\u2717"),ne("btnTorch").classList.toggle("on",p.torch);let e=$p();ne("btnContinue").textContent=n.cont+(e?`  \xB7  ${C("\u064A\u0648\u0645","Day")} ${zT()}`:""),ne("btnContinue").style.display=e&&!p.running?"":"none",ne("btnStart").textContent=Dr?e?n.start:n.startFirst:n.loading,ne("btnCustom").textContent=n.custom,ne("btnSettings").textContent=n.settings,ne("btnAgain").textContent=n.again,ne("tOver").textContent=n.over,p.phase&&(ne("phase").textContent=n.phase[p.phase]),p.running&&It(),kt.lang=Yt,n_();try{localStorage.setItem("gw3dLang",Yt)}catch{}}function zT(){try{let n=JSON.parse(Xp());return Math.max(1,Math.floor((n.s.startH+n.s.totalH-5+24)/24))}catch{return 1}}function HT(n){Gp(n*24/kr)}function Z_(){p.torch=!p.torch,Le.click(),Or()}var Xa=()=>p.running&&!p.over&&!p.sleep&&!p.custom&&!p.paused&&!p.emerge;addEventListener("keydown",n=>{if(!(n.target&&n.target.tagName==="INPUT")){if($i.add(n.code),n.code==="Escape"){ne("settings").classList.contains("show")?Yh():p.custom?Y_():ut.fn?Tn():p.running&&Yp();return}if(n.code==="Space"&&(Xa()&&!ut.fn&&(Ce.firing=!0),n.preventDefault()),!!Xa())if(Rn(),n.code==="KeyE")ut.fn?Tn():Fp();else if(n.code==="KeyB")ut.fn===vl?Tn():ut.fn||E_();else if(n.code==="KeyC")ut.fn?Tn():jn(Fr);else{if(ut.fn)return;if(n.code.startsWith("Digit")){let e=parseInt(n.code.slice(5),10);e>=1&&e<=4&&Kd(e-1)}else if(n.code==="KeyH")b_();else if(n.code==="KeyF")Z_();else if(n.code==="KeyQ")for(let e=1;e<=4;e++){let t=(p.sel+e+4)%4;if(p.slots[t]){Kd(t);break}}}}});addEventListener("keyup",n=>{$i.delete(n.code),n.code==="Space"&&(Ce.firing=!1)});var Qg=new Oo,e_=new Ve,GT=new qn(new F(0,1,0),-.9);function K_(n){if(!(n.pointerType==="touch"||!B||ut.fn)&&(e_.set(n.clientX/innerWidth*2-1,-(n.clientY/innerHeight)*2+1),Qg.setFromCamera(e_,jt),Qg.ray.intersectPlane(GT,Yi))){let e=Yi.x-B.x,t=Yi.z-B.z,i=Math.hypot(e,t);i>.3&&(Ce.ax=e/i,Ce.az=t/i,Ce.manualAimT=.3,Ce.aimAt=p.t)}}np.addEventListener("pointermove",K_);np.addEventListener("pointerdown",n=>{n.pointerType!=="touch"&&(Rn(),!(!Xa()||ut.fn)&&(K_(n),Ce.firing=!0))});addEventListener("pointerup",n=>{n.pointerType!=="touch"&&(Ce.firing=!1)});addEventListener("contextmenu",n=>{n.target&&n.target.tagName==="INPUT"||n.preventDefault()});function J_(n,e,t,i){let s=ne(n),r=ne(e),a=r.firstElementChild,o=null,l=0,c=0,h=56;s.addEventListener("pointerdown",f=>{o===null&&(o=f.pointerId,s.setPointerCapture(o),l=f.clientX,c=f.clientY,Rn(),r.style.display="block",r.style.left=l+"px",r.style.top=c+"px",a.style.transform="translate(0,0)",t(0,0))}),s.addEventListener("pointermove",f=>{if(f.pointerId!==o)return;let d=f.clientX-l,g=f.clientY-c,v=Math.hypot(d,g);v>h&&(d=d/v*h,g=g/v*h),a.style.transform=`translate(${d}px,${g}px)`,t(d/h,g/h)});let u=f=>{f.pointerId===o&&(o=null,r.style.display="none",i())};s.addEventListener("pointerup",u),s.addEventListener("pointercancel",u)}J_("zoneL","stickL",(n,e)=>{Ce.mx=n,Ce.mz=e},()=>{Ce.mx=0,Ce.mz=0});J_("zoneR","stickR",(n,e)=>{let t=Math.hypot(n,e);t>.28?(Ce.ax=n/t,Ce.az=e/t,Ce.firing=!ut.fn,Ce.manualAimT=.35,Ce.assist=!0,Ce.aimAt=p.t):Ce.firing=!1},()=>{Ce.firing=!1});var t_=-99;function Gr(n,e){let t=!1;n.addEventListener("pointerdown",i=>{t=!0,i.stopPropagation()}),n.addEventListener("pointerleave",()=>{t=!1}),n.addEventListener("pointerup",i=>{t&&(t=!1,i.stopPropagation(),i.preventDefault(),n.disabled||e(i))}),n.addEventListener("click",i=>{i.detail===0&&!n.disabled&&e(i)})}Gr(ne("btnStart"),()=>{if(Dr){if($p()&&p.t-t_>4){t_=p.t,ne("btnStart").textContent=C("\u0627\u0636\u063A\u0637 \u0645\u0631\u0629 \u062B\u0627\u0646\u064A\u0629: \u064A\u0645\u0633\u062D \u062A\u0642\u062F\u0645\u0643 \u0627\u0644\u0645\u062D\u0641\u0648\u0638","Tap again: this erases your saved game"),setTimeout(Or,4200);return}ou("new")}});Gr(ne("btnContinue"),()=>{Dr&&ou("continue")});Gr(ne("btnAgain"),()=>{O_()});Gr(ne("btnCustom"),()=>{Rn(),Dr&&q_()});Gr(ne("btnSettings"),()=>{Rn(),Yp()});Gr(ne("btnGear"),()=>{Rn(),p.running&&Yp()});Gr(ne("btnTorch"),Z_);ne("chipBag").addEventListener("pointerdown",n=>{n.stopPropagation(),Rn(),Xa()&&(ut.fn===vl?Tn():E_())});ne("chipCraft").addEventListener("pointerdown",n=>{n.stopPropagation(),Rn(),Xa()&&(ut.fn===Fr?Tn():jn(Fr))});ne("chipMed").addEventListener("pointerdown",n=>{n.stopPropagation(),Rn(),Xa()&&b_()});ne("act").addEventListener("pointerdown",n=>{n.stopPropagation(),n.preventDefault(),Rn(),Fp()});/\/3d\/(index\.html)?$/.test(location.pathname)&&(ne("btnMenu").style.display="",document.querySelectorAll(".menuLink").forEach(n=>{n.style.display=""}));document.addEventListener("gesturestart",n=>n.preventDefault());document.addEventListener("touchmove",n=>{n.target.closest&&n.target.closest(".card, #custom, input, button, a, .overlay")||n.preventDefault()},{passive:!1});function yl(){gn.setSize(innerWidth,innerHeight,!1),jt.aspect=innerWidth/innerHeight,jt.updateProjectionMatrix()}addEventListener("resize",yl);addEventListener("orientationchange",yl);yl();var VT=new Bo,Nh=0,Fd=0,j_=0,kh=0;function Q_(){requestAnimationFrame(Q_);let n=Math.min(VT.getDelta(),.05);if(p.t+=n,w1(p.running&&!p.paused?n:0),p.running&&B&&!p.paused)if(p.sleep)mT(n),Ud(n*.2);else{let e=n*24/kr;p.play+=n,HT(n),p.emerge?uT(n):RT(n),hT(n),cT(),D_(n),pp(),fw(n),mw(n),V1(),zp(n,e),kp(n,e),Ud(n),Ww(n),ST(n),wT(n),rT(n),dT(),gT(),eT(),p.saveT-=n,p.saveT<=0&&pi()}else B&&!p.paused?(B.mixer.update(n),Ud(n)):B&&p.custom&&(cl(B,"Idle",1),bp(B,n),B.mixer.update(n),B.yaw+=n*.55,B.obj.position.set(B.x,0,B.z),B.obj.rotation.y=B.yaw,B.blob.position.x=B.x,B.blob.position.z=B.z);if(p.hurtT>0&&(p.hurtT-=n,p.hurtT<=0&&(ne("hurt").style.opacity="0")),Ow(n),kw(n),Cw(n),Fw(n),B?(CT(n),PT(n),LT(n)):(jt.position.set(0,18,14),jt.lookAt(0,0,0)),gn.render(He,jt),Nh+=n,Fd++,Nh>=2){let e=Fd/Nh;Nh=0,Fd=0,j_=e,ne("fps").style.display==="block"&&(ne("fps").textContent=`${e.toFixed(0)} fps \xB7 calls ${gn.info.render.calls} \xB7 tris ${(gn.info.render.triangles/1e3).toFixed(0)}k \xB7 z ${xt.length}`),p.running&&!p.paused&&e<34&&kh<2&&kt.quality==="auto"&&(kh++,kh===1?(ws=Math.max(1,ws*.75),gn.setPixelRatio(ws),yl()):Bh(!1))}}mn.has("debug")&&(ne("fps").style.display="block");window.__gw={S:p,zombies:xt,containers:Qn,BASE:Te,RES:An,SNARES:Es,YARDS:eu,SET:kt,audio:()=>({st:Ke&&Ke.state,ids:Object.keys(Zi).length,dec:Object.values(Zi).reduce((n,e)=>n+e.filter(Boolean).length,0),loops:Object.keys(Bd)}),look:_t,P:ut,CFG:tt,get player(){return B},input:Ce,camera:jt,renderer:gn,scene:He,WDEF:Pt,spawn:(n=5,e="walker",t="chase",i=9)=>{for(let s=0;s<n;s++){let r=Math.random()*6.28,a=i+Math.random()*3;{let[o,l]=Zh(B.x+Math.cos(r)*a,B.z+Math.sin(r)*a,1);tu(e,o,l,t)}}},setHour:n=>{p.startH=n,p.totalH=0,p.clockH=n,p.phase=dl(n),fl(n)},tp:(n,e)=>{B.x=n,B.z=e},give:(n,e=1)=>xl(n,e),item:(n,e=1)=>Ts(n,e),horde:()=>k_(),noise:n=>Js(B.x,B.z,n),act:()=>Fp(),save:()=>pi(!0),load:()=>W_(),die:()=>Hp(),respawn:()=>O_(),open:n=>jn(n.startsWith("site:")?()=>za(n.slice(5)):{bag:vl,craft:Fr,tent:Up,fire:Dp}[n]),advance:n=>{Gp(n),p.play+=n*kr/24,zp(.1,n),kp(.1,n),pp()},stats:()=>({fps:j_,calls:gn.info.render.calls,tris:gn.info.render.triangles,zombies:xt.length,hp:p.hp,day:p.day,hour:p.clockH,kills:p.kills,heat:p.heat})};(async function(){Or(),ne("btnStart").disabled=!0;try{await L1(),pw(),Qw(),Wn(),X_(),B=Mp(),B.x=0,B.z=4,fl(Lr),As(),Qs(),It(),p.running=!1,Dr=!0,ne("btnStart").disabled=!1,Or(),qp(),mn.has("autostart")&&ou(mn.has("continue")&&$p()?"continue":"new")}catch(e){console.error(e),ne("btnStart").textContent="Error: "+(e&&e.message||e)}Q_()})();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

three/examples/jsm/libs/fflate.module.js:
  (*!
  fflate - fast JavaScript compression/decompression
  <https://101arrowz.github.io/fflate>
  Licensed under MIT. https://github.com/101arrowz/fflate/blob/master/LICENSE
  version 0.8.3
  *)
*/
