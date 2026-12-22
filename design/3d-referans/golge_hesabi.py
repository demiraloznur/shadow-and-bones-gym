"""
Deneme: her köşenin ne kadar açıkta olduğunu (0 kapalı, 1 açık) iki kez hesaplar:
birleşik dumbbell içinde ve parça tek başınayken. Siteye dahil değildir, yöntem referansıdır.
Çalıştırma: blender --background --python design/3d-referans/golge_hesabi.py -- <dumbbell.glb> <cikti.json>
"""
import base64, json, math, struct, sys, time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
GLB,OUT=sys.argv[sys.argv.index('--')+1:]
b=open(GLB,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0)
    dt={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]; k={'SCALAR':1,'VEC3':3,'VEC2':2}[a['type']]
    return np.frombuffer(B,dt,a['count']*k,o).reshape(-1,k)
parts=[]
for x in j['nodes']:
    t=np.array(x.get('translation',[0,0,0]))
    parts.append((x['name'],t,[(acc(p['attributes']['POSITION']),acc(p['attributes']['NORMAL']),acc(p['indices']).reshape(-1,3)) for p in j['meshes'][x['mesh']]['primitives']]))
def tree(ps):
    V=[];F=[];o=0
    for _,t,pr in ps:
        for v,_,f in pr: V.append(v+t);F.append(f+o);o+=len(v)
    return BVHTree.FromPolygons(np.vstack(V).tolist(),np.vstack(F).tolist())
N=48; g=(1+5**.5)/2
D=[]
for i in range(N):
    z=math.sqrt(1-(i+.5)/N); r=math.sqrt(1-z*z); a=2*math.pi*i/g; D.append((r*math.cos(a),r*math.sin(a),z))
def ao(T,v,n):
    q=Vector((0,0,1)).rotation_difference(Vector(n)); o=Vector(v)+Vector(n)*.0004; h=0
    for d in D:
        if T.ray_cast(o,q@Vector(d),.35)[0] is None: h+=1
    return h/N
full=tree(parts); out={}; t0=time.time()
for p in parts:
    own=tree([p]); arr=[]
    for v,nn,_ in p[2]:
        cache={}
        u=np.empty((len(v),2),'<f4')
        for i,(a,c) in enumerate(zip(v,nn)):
            key=(*np.round(a,5),*np.round(c,2))
            if key not in cache: cache[key]=(ao(full,a+p[1],c),ao(own,a+p[1],c))
            u[i]=cache[key]
        arr.append(base64.b64encode(u.tobytes()).decode())
    out[p[0]]=arr
json.dump(out,open(OUT,'w')); print('ao',time.time()-t0)
