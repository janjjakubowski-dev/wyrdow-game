import numpy as np, os
from PIL import Image
def pack(im,path):
    """palette png: smaller and exact"""
    v=(im[...,0].astype(int)<<16)|(im[...,1].astype(int)<<8)|im[...,2]; a=im[...,3]>0; u=np.unique(v[a]); assert len(u)<256
    idx=np.zeros(v.shape,np.uint8); idx[a]=np.searchsorted(u,v[a])+1
    I=Image.fromarray(idx,'P'); I.putpalette([0,0,0]+[c for q in u for c in((q>>16)&255,(q>>8)&255,q&255)]); I.save(path,transparency=0,optimize=True); return os.path.getsize(path)
