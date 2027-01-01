import cv2 as cv, numpy as np
v=cv.VideoCapture("public/intro-smooth.webm")
peak=[]
for i in range(600):
 ok,b=v.read()
 assert ok
 area=b[710:812,254:459,1]
 peak.append((int((area>105).sum()),i,int(area.max())))
print('frames',len(peak),'fps',v.get(5),'peak bright pixel count, frame, intensity',sorted(peak,reverse=True)[:6], 'frames with over 100 bright pixels',sum(t[0]>100 for t in peak))
