# Mais versoes de impacto, sintetizadas do zero. uso: python3 impacto.py
from carga import *
def faixa(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=R,output='sos'),x)
def em(t,ini,d): return np.where(t<ini,0,np.exp(-np.maximum(0,t-ini)/d))
def ruido(t): return rng.standard_normal(len(t))
def estalo(t,ini,a,b,d): x=faixa(ruido(t)*em(t,ini,d),a,b); return x/np.abs(x).max()
def metal(t,ini,f0,d,parc=((1,.5),(1.47,.4),(2.09,.34),(2.76,.26),(3.94,.18),(5.43,.12))): return sum(a*em(t,ini,d/k**.6)*np.sin(2*np.pi*f0*k*(t-ini)) for k,a in parc)
def baque(t,ini,f0,f1,d): # pancada: ataque rapido, corpo que satura
    u=np.maximum(0,t-ini); e=np.where(t<ini,0,(1-np.exp(-u/.004))*np.exp(-u/d)); s=osc(f1+(f0-f1)*np.exp(-u/.035)); return e*(np.tanh(2.2*s)*.7+.35*osc((f1+(f0-f1)*np.exp(-u/.035))*2.01))
# A. MARRETA: seca, pesada e curta
t=T(.6); fecha(sala(estalo(t,.05,700,5200,.014)*.75+baque(t,.055,320,96,.13)*.75+faixa(ruido(t)*em(t,.055,.06),180,900)*.5+sopro(t,curva(t,[(0,900),(.06,2600),(.6,900)]),.4)*env(t,[(0,0),(.045,.5),(.07,0)]),.28,.2),'impacto_a_marreta.mp3')
# B. LAMINA: golpe metalico, com a espada cantando
t=T(1.0); fecha(sala(estalo(t,.03,1800,9000,.01)*.55+metal(t,.03,498,.34)*.42*(1+.25*np.sin(2*np.pi*13*t))+baque(t,.035,260,110,.12)*.5+sopro(t,curva(t,[(0,2200),(.3,4200),(1,2500)]),.3)*env(t,[(0,0),(.05,.3),(.3,.12),(.6,0)]),.55,.34,8000),'impacto_b_lamina.mp3')
# C. RAIO: descarga eletrica que estoura num grave
t=T(.85); g=np.repeat(rng.random(len(t)//300+1)**3,300)[:len(t)]; ch=faixa(ruido(t)*g,1500,8000); ch/=np.abs(ch).max()
z=np.sign(np.sin(2*np.pi*np.cumsum(curva(t,[(0,90),(.16,240),(.85,90)]))/R)); z=faixa(z*(.4+.6*g),400,4200)
fecha(sala((ch*.8+z*.35)*env(t,[(0,.2),(.14,1),(.2,.55),(.5,.12),(.75,0)])+estalo(t,.15,900,7000,.02)*.7+baque(t,.155,290,92,.17)*.8,.4,.28,7000),'impacto_c_raio.mp3')
# D. CARREGA E BATE: puxa o ar, um instante de silencio, pancada grande
t=T(1.15); pux=env(t,[(0,0),(.22,.55),(.3,1),(.315,0)]); f=curva(t,[(0,260),(.3,980),(1.15,980)])
fecha(sala((sopro(t,curva(t,[(0,600),(.3,4600),(1.15,4600)]),.38)*.6+osc(f)*.22+osc(f*1.5)*.14)*pux+estalo(t,.345,600,6500,.02)*.85+baque(t,.35,340,84,.2)*.95+metal(t,.35,392,.22)*.2+faixa(ruido(t)*em(t,.35,.13),150,1100)*.55,.6,.36),'impacto_d_carrega.mp3')
