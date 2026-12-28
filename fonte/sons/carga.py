# Sons da carga de alma: tres versoes sintetizadas do zero (nenhuma amostra). uso: python3 carga.py
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
R=44100; rng=np.random.default_rng(7)
def T(d): return np.arange(int(R*d))/R
def curva(t,pts): return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
def env(t,pts): return np.convolve(np.pad(curva(t,pts),220,mode='edge'),np.hanning(441)/np.hanning(441).sum(),'same')[220:-220]
def osc(f): return np.sin(2*np.pi*np.cumsum(f)/R)
def sopro(t,cent,larg): # ruido com ressonancia que anda: soma de blocos filtrados
    x=rng.standard_normal(len(t)); y=np.zeros(len(t)); B=1024; w=np.hanning(B)
    for i in range(0,len(t)-B,B//4):
        c=cent[i+B//2]; S=np.fft.rfft(x[i:i+B]*w); f=np.fft.rfftfreq(B,1/R); y[i:i+B]+=np.fft.irfft(S*np.exp(-.5*(np.log2((f+1)/c)/larg)**2))*w
    return y/(np.abs(y).max()+1e-9)
def sala(x,dur=.35,mix=.25,br=5000):
    n=int(R*dur); ir=rng.standard_normal((2,n))*np.exp(-np.arange(n)/R*6.5/dur); ir=sosfilt(butter(2,[250,br],'band',fs=R,output='sos'),ir); ir/=np.sqrt((ir**2).sum(1,keepdims=True)); x=np.pad(x,(0,n//2))
    return np.stack([x+mix*fftconvolve(x,ir[k])[:len(x)] for k in (0,1)])
def fecha(y,nome):
    y=np.tanh(y/np.abs(y).max()*1.5); n=int(R*.05); y[:,-n:]*=np.linspace(1,0,n); y[:,:60]*=np.linspace(0,1,60); y*=.7/np.abs(y).max()
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(R),'-ac','2','-i','-','-b:a','160k',nome],input=y.T.astype(np.float32).tobytes())
def bum(t,ini,f0,f1,forca=1,cauda=.16): # grave macio com corpo
    e=np.where(t<ini,0,(1-np.exp(-(t-ini)/.022))*np.exp(-np.maximum(0,t-ini)/cauda)); f=f1+(f0-f1)*np.exp(-np.maximum(0,t-ini)/.05); s=osc(f); return .36*forca*e*(s+.35*np.tanh(2.5*s)+.4*osc(f*2.01)+.18*osc(f*3.02))
# 1. ENERGIA: feixe que vibra, sobe e cai num bum fundo
t=T(.85); trem=.62+.38*np.sin(2*np.pi*np.cumsum(curva(t,[(0,22),(.35,40),(.85,40)]))/R); e=env(t,[(0,0),(.015,1),(.12,.7),(.3,.95),(.42,.25),(.6,0)])
base=curva(t,[(0,420),(.32,760),(.85,700)]); feixe=sum(a*osc(base*k*(1+.004*np.sin(2*np.pi*9*t+k))) for k,a in [(1,.5),(1.5,.35),(2.02,.4),(3.01,.25),(4.53,.12)])
fecha(sala((feixe*.5+.9*sopro(t,curva(t,[(0,1100),(.3,2900),(.45,900),(.85,500)]),.42))*trem*e*.55+bum(t,.31,190,105,1.15,.15),.4,.28),'carga_1_energia.mp3')
# 2. ESPIRITO: sussurro de almas que se juntam, com cristal por cima e bum suave
t=T(1.05); e=env(t,[(0,0),(.1,.6),(.36,1),(.46,.35),(.8,0)]); al=sum(sopro(t,curva(t,[(0,f*.7),(.38,f*1.15),(1.05,f)]),.1)*a for f,a in [(620,1),(1180,.7),(2450,.45)])
cr=sum(np.where(t<d,0,np.exp(-np.maximum(0,t-d)/.16))*np.sin(2*np.pi*f*t)*a for d,f,a in [(.05,1174.7,.3),(.13,1568,.28),(.21,1975.5,.26),(.3,2637,.22),(.3,3951,.1)])
fecha(sala(al*e*.55+cr*.42+bum(t,.37,165,92,.95,.2),.7,.45,7000),'carga_2_espirito.mp3')
# 3. IMPACTO: estalo de energia, lamina que zumbe e pancada pesada
t=T(.8); es=np.exp(-t/.012)*rng.standard_normal(len(t)); es=sosfilt(butter(2,[900,6500],'band',fs=R,output='sos'),es); lam=sum(a*np.sin(2*np.pi*f*t+3.2*np.exp(-t/.2)*np.sin(2*np.pi*f*.503*t))*np.exp(-t/d) for f,a,d in [(587,.5,.3),(1247,.35,.24),(2093,.22,.18),(3322,.1,.12)])
e=env(t,[(0,0),(.05,.5),(.2,1),(.3,.2),(.45,0)]); fecha(sala(es*.8+lam*.42*(.7+.3*np.sin(2*np.pi*31*t))+sopro(t,curva(t,[(0,500),(.22,3400),(.8,800)]),.35)*e*.5+bum(t,.2,240,88,1.45,.17),.3,.22),'carga_3_impacto.mp3')
