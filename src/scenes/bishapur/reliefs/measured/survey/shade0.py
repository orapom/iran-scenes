import numpy as np
def shade(H,cell,l=(-.55,.6,.6)):
    gy,gx=np.gradient(H,cell); k=1/np.sqrt(1+gx*gx+gy*gy); l=np.array(l)/np.linalg.norm(l); return np.clip((-gx*l[0]+gy*l[1]+l[2])*k,0,1)
