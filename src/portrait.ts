import contour from './outline.bin?url&inline'
import field from './registration.bin?url&inline'
import reference from './reference.png?inline'

const vertex = `#version 300 es
out vec2 uv;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=vec2(p.x,1.-p.y);
 gl_Position=vec4(p*2.-1.,0.,1.);
}`
const fragment = `#version 300 es
precision highp float;
uniform sampler2D footage,photo,flow,bounds;
uniform float frame;
in vec2 uv;
out vec4 finalColor;
const vec2 size=vec2(1024.,1536.);
float luminance(vec3 c){return dot(c,vec3(.26,.64,.10));}
vec3 sampleAt(vec2 pos){return texture(footage,pos/size).rgb;}
float solid(vec2 pos){return smoothstep(.018,.068,luminance(sampleAt(pos)));}
float detail(vec2 p){return luminance(texture(photo,p/size).rgb);}
void main(){
 vec2 p=uv*vec2(704.,1024.)+vec2(160.,0.);
 if(p.y<205. && (p.x<300. || p.x>700.)){finalColor=vec4(0);return;}
 // Video uploads can yield black frames on hardware decoders.
 if(luminance(sampleAt(vec2(484.,123.)))+luminance(sampleAt(vec2(465.,183.)))<.12){
    vec4 stillFrame=texture(photo,p/size);
    finalColor=vec4(stillFrame.rgb*stillFrame.a,stillFrame.a);
    return;
 }
 vec3 col=sampleAt(p);
 float base=luminance(col);
 
 // Erode the compression fringe and feather the new silhouette.
 vec2 x=vec2(2.,0.),y=x.yx;
 float edges=solid(p-x)+solid(p+x)+solid(p-y)+solid(p+y);
 float a=smoothstep(2.45,4.05,edges)*smoothstep(.014,.064,base);
 
 // A tracked contour keeps dark details in the collar, beard and shirt opaque.
 vec4 code=texture(bounds,vec2(min(p.y,703.5)/704.,(frame+.5)/300.));
 vec2 limits=(code.xz+code.yw*256.)*255./8.;
 float dl=p.x-limits.x,dr=limits.y-p.x;
 float dist=min(dl,dr);
 float outline=smoothstep(.3,3.6,dist)*smoothstep(3.,12.,limits.y-limits.x);
 float useOutline=(1.-smoothstep(665.,701.,p.y))*smoothstep(26.,46.,p.y);
 if(p.y>578. && abs(p.x-510.)>125.)outline*=smoothstep(.003,.036,base);
 a=mix(a,outline,useOutline);
 if(a<.002){finalColor=vec4(0);return;}
 if(p.y>675. && p.y<853. && p.x>341. && p.x<620.){
    vec2 d=abs(p-vec2(482.,765.));
    float fabric=(1.-smoothstep(106.,137.,d.x))*(1.-smoothstep(51.,82.,d.y));
    col=mix(col,texture(photo,p/size).rgb,fabric);
 }
 if(p.y<320. && abs(p.x-496.)<160.){
    // Register fine detail to the actual frame. Suppress transfer at moving lips and eyelids.
    vec2 cell=clamp((p-vec2(336.,0.))/8.,vec2(.5),vec2(39.5));
    vec2 at=vec2(mod(frame,20.),floor(frame/20.))*40.+cell;
    vec2 q=p+(texture(flow,at/vec2(800.,600.)).rg*255.-128.)*.25;
    float ref=detail(q);
    float fine=ref-.25*(detail(q+x)+detail(q-x)+detail(q+y)+detail(q-y));
    float confidence=1.-smoothstep(.045,.17,abs(base-ref));
    float mouth=1.-smoothstep(.78,1.16,length((q-vec2(487.,218.))/vec2(42.,24.)));
    float eye=1.-smoothstep(.55,1.2,length(vec2(abs(q.x-486.)-31.,q.y-155.)/vec2(22.,11.)));
    float face=1.-smoothstep(.84,1.05,length((q-vec2(492.,147.))/vec2(104.,128.)));
    float micro=base-.25*(luminance(sampleAt(p+x))+luminance(sampleAt(p-x))+luminance(sampleAt(p+y))+luminance(sampleAt(p-y)));
    col+=face*(clamp(.75*micro,-.055,.055)+clamp(fine,-.085,.085)*confidence*(1.-mouth)*(1.-.65*eye)*.88);
 }
 // Crimson backlight from the type, cooler fill on the opposite shoulder.
 float left=1.-solid(p-x*5.);
 float right=1.-solid(p+x*6.);
 float top=1.-solid(p-y*4.);
 float rim=(left+right+top)*.16+(4.-edges)*.26;
 left=mix(left,exp(-max(0.,dl)/15.),useOutline);
 right=mix(right,exp(-max(0.,dr)/19.),useOutline);
 rim=mix(rim,exp(-max(0.,dist)/6.)*.59,useOutline);
 float skin=smoothstep(.10,.26,base);
 col=mix(col,col*vec3(1.03,.99,1.04),.85);
 col+=vec3(.23,.024,.048)*rim*(1.-skin*.55);
 col+=vec3(.065,.008,.024)*left*(1.-skin)+vec3(.018,.023,.06)*right*(1.-skin);
 finalColor=vec4(col*a,a);
}`

export async function portrait(canvas:HTMLCanvasElement){
 const still=new Image()
 still.src=reference
 const [data,outline]=await Promise.all([fetch(field).then(r=>r.arrayBuffer()),fetch(contour).then(r=>r.arrayBuffer()),still.decode()])
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,preserveDrawingBuffer:true})
 if(!gl)throw new Error('WebGL 2 unavailable')
 const program=gl.createProgram()
 for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(kind)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const textures=['footage','photo','flow','bounds'].map((key,i)=>{
   const t=gl.createTexture()
   gl.activeTexture(gl.TEXTURE0+i)
   gl.bindTexture(gl.TEXTURE_2D,t)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.uniform1i(gl.getUniformLocation(program,key),i)
   return t
 })
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,704,300,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(outline))
 gl.activeTexture(gl.TEXTURE2)
 const packed=new Uint8Array(data),atlas=new Uint8Array(packed.length)
 for(let i=0;i<300;i++)for(let y=0;y<40;y++){
   const at=(i*40+y)*80
   atlas.set(packed.subarray(at,at+80),((Math.floor(i/20)*40+y)*20+i%20)*80)
 }
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,800,600,0,gl.RG,gl.UNSIGNED_BYTE,atlas)
 gl.activeTexture(gl.TEXTURE1)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,still)
 gl.activeTexture(gl.TEXTURE0)
 const index=gl.getUniformLocation(program,'frame')
 return {
  paint(v:HTMLVideoElement,time:number){
   if(gl.isContextLost()||v.seeking||!v.videoWidth||v.ended)return false
   gl.activeTexture(gl.TEXTURE0)
   gl.bindTexture(gl.TEXTURE_2D,textures[0])
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v)
   gl.uniform1f(index,Math.min(299,Math.round(time*25)))
   gl.drawArrays(gl.TRIANGLES,0,3)
   return gl.getError()===gl.NO_ERROR
  },
  dispose(){textures.forEach(t=>gl.deleteTexture(t));gl.deleteProgram(program)}
 }
}


