# Refine the video matte using luminance in the cached I420 frames.
import cv2 as cv, numpy as np, pathlib
cv.setNumThreads(4)
for i in range(30):
 path=pathlib.Path('.intro-cache')/f'{i}.bin'
 buf=np.fromfile(path,np.uint8).reshape(20,-1)
 n=768*1024
 for f in buf:
  y=f[:n].reshape(1024,768)
  a=f[-n:].reshape(1024,768)
  m=cv.threshold(a,155,255,cv.THRESH_BINARY)[1]
  # Preserve air between arms and body, discarding isolated dark specks.
  gap=cv.threshold(cv.medianBlur(y,5),26,255,cv.THRESH_BINARY)[1]
  gap=cv.morphologyEx(gap,cv.MORPH_CLOSE,cv.getStructuringElement(cv.MORPH_ELLIPSE,(11,11)))
  m[570:] &= gap[570:]
  m=cv.GaussianBlur(m,(13,13),2.7)
  m=cv.threshold(m,178,255,cv.THRESH_BINARY)[1]
  # Pull the matte inward along the compression fringe on the arms.
  m[560:]=cv.erode(m[560:],cv.getStructuringElement(cv.MORPH_ELLIPSE,(5,5)))
  a[:]=cv.GaussianBlur(m,(9,9),1.65)
 buf.tofile(path)

