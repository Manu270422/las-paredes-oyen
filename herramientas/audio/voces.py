# Genera las voces limpias con Kokoro (Apache 2.0). voces.py modelos guion.json extra.json salida [ids...]
# Cada personaje: una mezcla de timbres, un tamaño de tracto vocal (r: remuestreo que sube o baja tono Y formantes a la
# vez, sin artefactos) y un ritmo. El motor pone después la cinta, el teléfono o la pared: aquí sale todo limpio.
import sys,json,os,re,numpy as np,soundfile as sf,soxr
sys.stdout.reconfigure(encoding='utf8')
from kokoro_onnx import Kokoro
import onnxruntime as ort
so=ort.SessionOptions(); so.intra_op_num_threads=8
M=sys.argv[1]
k=Kokoro.from_session(ort.InferenceSession(M+'/kokoro-v1.0.onnx',so,providers=['CPUExecutionProvider']),M+'/voices-v1.0.bin')
P={
 'narrador':({'em_alex':.65,'am_onyx':.20,'bm_george':.15},.93,.86),
 'gustavo':({'em_santa':.70,'bm_lewis':.30},1.0,.92),
 'hernando':({'em_alex':.60,'im_nicola':.40},1.0,.96),
 'aurelio':({'em_santa':.65,'bm_george':.35},.87,.86),
 'locutor':({'em_alex':.55,'pm_alex':.45},1.06,1.10),
 'rosalba':({'ef_dora':.60,'af_nicole':.40},.93,.86),
 'ines':({'ef_dora':.60,'bf_emma':.40},.88,.80),
 'luzdary':({'ef_dora':.60,'if_sara':.40},1.03,.94),
 'andres':({'ef_dora':.70,'af_sky':.30},1.33,.95),
 'desconocido':({'em_alex':.45,'bm_daniel':.30,'im_nicola':.25},.96,1.0),
 'doctora':({'ef_dora':.55,'pf_dora':.45},.98,1.0),
}
def estilo(m): return sum(k.voices[n]*w for n,w in m.items()).astype('float32')
FUE=24000;SR=44100
def recorta(x,u=.004):
    e=np.sqrt(np.convolve(x*x,np.ones(240)/240,'same'));i=np.where(e>u)[0]
    if len(i)==0:return x
    a=max(0,i[0]-480);b=min(len(x),i[-1]+1200);y=x[a:b].copy()
    y[:120]*=np.linspace(0,1,120);y[-600:]*=np.linspace(1,0,600);return y
def di(texto,voz,r=None,v=None):
    m,r0,v0=P[voz];r=r or r0;v=v or v0
    a,_=k.create(texto,voice=estilo(m),speed=float(np.clip(v/r,.5,2)),lang='es-419',trim=False)
    a=recorta(a)
    return soxr.resample(a,FUE*r,SR,'VHQ')
def sil(s): return np.zeros(int(SR*s),'float32')
def lufs(x):
    from scipy.signal import lfilter
    # K simplificado (BS.1770 a 44,1 kHz)
    b=[1.5308412300503478,-2.6509799951547297,1.169079079921587];a=[1,-1.6636551132560204,0.7125954280732254]
    y=lfilter(b,a,x);y=lfilter([1,-2,1],[1,-1.9891696736297957,0.9891990357870394],y)
    n=int(.4*SR);h=n//4
    e=np.array([np.mean(y[i:i+n]**2) for i in range(0,max(1,len(y)-n),h)])+1e-12
    L=-.691+10*np.log10(e);g=e[L>-70]
    if len(g)==0:return -70
    t=-.691+10*np.log10(g.mean())-10;g=e[L>max(-70,t)]
    return -.691+10*np.log10(g.mean())
def acaba(x,obj=-18.):
    from scipy.signal import butter,sosfiltfilt
    x=sosfiltfilt(butter(2,70,'hp',fs=SR,output='sos'),x)
    x=x*10**((obj-lufs(x))/20)
    p=np.abs(x).max();t=10**(-3/20)
    if p>t: x=np.where(np.abs(x)>t*.7,np.sign(x)*(t*.7+(t*.3)*np.tanh((np.abs(x)-t*.7)/(t*.3))),x)
    return np.concatenate([sil(.1),x,sil(.2)]).astype('float32')
if __name__=='__main__':
    lineas={l['id']:l for l in json.load(open(sys.argv[2],encoding='utf8'))['lineas']}
    for l in json.load(open(sys.argv[3],encoding='utf8')): lineas.setdefault(l['id'],{}).update(l)
    os.makedirs(sys.argv[4],exist_ok=True);sel=sys.argv[5:]
    for i,l in lineas.items():
        if sel and i not in sel: continue
        partes=l.get('partes') or [[l['es'].replace('…','').replace('...',' ').strip(),0]]
        y=[]
        for q in partes:
            o=q[2] if len(q)>2 else {}
            z=di(q[0],o.get('voz',l['voz']),o.get('r'),o.get('v'))*o.get('g',1)
            y+=[z,sil(q[1])]
        x=acaba(np.concatenate(y[:-1] if partes[-1][1]==0 else y),l.get('lufs',-18.))
        sf.write(f"{sys.argv[4]}/{i}.wav",x,SR,subtype='PCM_16')
        print(i,round(len(x)/SR,2),round(20*np.log10(np.abs(x).max()),1),round(lufs(x),1),flush=True)
