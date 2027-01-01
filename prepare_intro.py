"""Prepare 50 fps color and matte video streams for the portfolio's WebM encoder."""
import cv2 as cv, numpy as np, pathlib
cv.setNumThreads(4)
out=pathlib.Path('.intro-cache')
out.mkdir(exist_ok=True)
cap=cv.VideoCapture('public/intro.mp4')
h,w=1024,768
dis=cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_FAST)
dis.setFinestScale(0)
flow=np.fromfile('src/registration.bin',np.uint8).reshape(300,40,40,2)
ref=cv.imread('src/reference.png',0)[:320,336:656].astype('float32')
detail=ref-cv.GaussianBlur(ref,(11,11),2.15)
yy,xx=np.mgrid[:h,:w].astype('float32')
grid=np.dstack((xx,yy))
face=grid[:320,:320].copy()
def prepare(i):
 ok,bgr=cap.read()
 assert ok
 frame=bgr[:h,128:896].copy()
 # Remove the moving lettering before interpolation. Only touch bright
 # strokes on the dark shirt, retaining the moving fabric and buttons.
 shirt=frame[700:818,246:464]
 strokes=cv.threshold(shirt[:,:,1],71,255,cv.THRESH_BINARY)[1]
 if cv.countNonZero(strokes)>90:
  strokes=cv.dilate(strokes,cv.getStructuringElement(cv.MORPH_ELLIPSE,(7,7)))
  shirt[:]=cv.inpaint(shirt,strokes,4,cv.INPAINT_NS)
 gray=cv.cvtColor(frame,cv.COLOR_BGR2GRAY)
 # Keep the dominant connected silhouette and close codec pinholes.
 m=cv.medianBlur(gray,5)
 m[:205,:172]=0
 m[:205,572:]=0
 mask=cv.threshold(m,12,255,cv.THRESH_BINARY)[1]
 mask=cv.morphologyEx(mask,cv.MORPH_OPEN,cv.getStructuringElement(cv.MORPH_ELLIPSE,(5,5)))
 mask=cv.morphologyEx(mask,cv.MORPH_CLOSE,cv.getStructuringElement(cv.MORPH_ELLIPSE,(9,9)))
 contours,_=cv.findContours(mask,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)
 mask.fill(0)
 cv.drawContours(mask,[max(contours,key=cv.contourArea)],0,255,-1)
 mask=cv.GaussianBlur(cv.erode(mask,np.ones((2,2),np.uint8)),(7,7),1.15)
 # Restore local contrast in luminance, avoiding color halos.
 delta=cv.addWeighted(gray,.53,cv.GaussianBlur(gray,(9,9),1.65),-.53,0,dtype=cv.CV_32F)
 delta=np.clip(delta,-11,11)
 roi=gray[:320,208:528].astype('float32')
 coords=face+cv.resize((flow[i].astype('float32')-128)*.25,(320,320))
 x,y=coords[:,:,0],coords[:,:,1]
 weight=np.clip(4*(1-((x-155)/117)**2-((y-150)/137)**2),0,1)
 weight*=np.clip((np.abs(x-151)/46)**2+((y-218)/28)**2-.45,0,1)
 weight*=np.clip(((np.abs(x-151)-32)/26)**2+((y-155)/15)**2-.45,0,1)
 weight*=np.clip(1-abs(roi-cv.remap(ref,coords,None,cv.INTER_LINEAR))/35,0,1)
 texture=cv.remap(detail,coords,None,cv.INTER_CUBIC)
 local=roi-cv.GaussianBlur(roi,(11,11),2.15)
 delta[:320,208:528]+=weight*np.clip(texture-.65*local,-18,18)*1.12
 frame=np.clip(frame.astype('float32')+delta[:,:,None],0,255).astype('uint8')
 return cv.merge((*cv.split(frame),mask)),cv.resize(gray,(w//2,h//2),interpolation=cv.INTER_AREA)
def middle(a,b):
 # Warp both neighboring frames to their midpoint, including their mattes.
 f=dis.calc(a[1],b[1],None)
 d=cv.resize(f,(w,h),interpolation=cv.INTER_LINEAR)
 return cv.addWeighted(cv.remap(a[0],grid-d,None,cv.INTER_LINEAR),.5,cv.remap(b[0],grid+d,None,cv.INTER_LINEAR),.5,0)
def save(f,img):
 f.write(cv.cvtColor(img,cv.COLOR_BGRA2YUV_I420).tobytes())
 f.write(img[:,:,3].tobytes())
a=prepare(0)
for i in range(300):
 if i%10==0:f=(out/f'{i//10}.tmp').open('wb')
 b=prepare(i+1) if i<299 else a
 save(f,a[0])
 save(f,middle(a,b))
 a=b
 if i%10==9:
  f.close()
  pathlib.Path(f.name).replace(out/f'{i//10}.bin')
  if i%50==49:print(i+1,flush=True)

