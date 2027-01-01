import cv2 as cv, numpy as np, pathlib
cv.setNumThreads(3)
cap=cv.VideoCapture('public/intro.mp4')
rows=[]
for i in range(300):
    _,bgr=cap.read()
    g=cv.cvtColor(bgr[:704],cv.COLOR_BGR2GRAY)
    g[:190,:300]=0
    g[:190,700:]=0
    m=(g>13).astype(np.uint8)
    m=cv.morphologyEx(m,cv.MORPH_OPEN,cv.getStructuringElement(cv.MORPH_ELLIPSE,(7,7)))
    contours,_=cv.findContours(m,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)
    m.fill(0)
    cv.drawContours(m,[max(contours,key=cv.contourArea)],0,1,-1)
    left=m.argmax(axis=1)
    right=1023-m[:,::-1].argmax(axis=1)
    top=np.nonzero(left)[0][0]
    left[:top]=left[top]
    right[:top]=right[top]
    edges=np.stack((left,right),axis=1).astype(np.float32)
    edges=cv.GaussianBlur(edges,(1,7),1.3)
    edges[:top]=(490,490)
    rows.append(edges)
coords=np.rint(np.array(rows)*8).astype('<u2')
pathlib.Path('src/outline.bin').write_bytes(coords.tobytes())
print(coords[0,::60]/8)
