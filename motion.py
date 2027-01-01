"""Track face texture registration for the 25 fps portfolio intro."""
import numpy as np, cv2 as cv, base64, pathlib
cv.setNumThreads(3)
cap=cv.VideoCapture('public/intro.mp4')
ref=cv.imread('public/stand.png',cv.IMREAD_GRAYSCALE)[:320,336:656].copy()
dis=cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_MEDIUM)
dis.setFinestScale(0)
frames=[]
for i in range(300):
    ok,frame=cap.read()
    gray=cv.cvtColor(frame[:320,336:656],cv.COLOR_BGR2GRAY)
    offsets=dis.calc(gray,ref.copy(),None)
    frames.append(cv.resize(offsets,(40,40),interpolation=cv.INTER_AREA))
d=np.array(frames)
print(np.percentile(d,[0,1,50,99,100]))
# Small temporal filter in nearly stationary areas
smooth=d.copy()
smooth[1:-1]+=.18*np.clip(d[:-2]+d[2:]-2*d[1:-1],-1,1)
packed=np.clip(np.rint(smooth*4+128),0,255).astype('uint8')
pathlib.Path('src/registration.bin').write_bytes(packed.tobytes())

