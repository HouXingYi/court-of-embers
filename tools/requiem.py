"""Requiem for the Ember Court · Threshold

The standalone soundtrack carries just the score. Render the same master
without compression with --wav, optionally for a separate film mix.
"""
from pathlib import Path
import argparse, math, subprocess, concurrent.futures, time, warnings
import urllib.request, urllib.parse
import numpy as np
import imageio_ffmpeg

# VSCO 2 Community Edition. Most sections label concert MIDI 60 as C3.
REV = '440300901dfe9275fd84e0b7763af1f8443ae62e'
URL = 'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/' + REV + '/'
bank = {}

def samples(name, template, notes):
    bank[name] = {int(pair.split(':')[0]): template.replace('@', pair.split(':')[1])+'.wav'
                  for pair in notes.split()}

samples('cello','Strings/Cello Section/susvib/susvib_@_v3_1','36:C1 40:E1 43:G1 47:B1 50:D2 53:F2 57:A2 60:C3')
samples('violins','Strings/Violin Section/susVib/VlnEns_susVib_@_v2','59:B2 62:D3 66:F#3 69:A3 72:C4 76:E4 79:G4')
samples('viola','Strings/Viola Section/susvib/ViolaEns_susvib_@_v2_1','48:C2 52:E2 55:G2 59:B2 62:D3 65:F3')
samples('bass','Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_@_v3_rr1','31:G0 34:A#0 38:D1')
samples('horn','Brass/F Horn/sus/MOHorn_sus_@_v2_1','46:A#1 50:D2 53:F2 57:A2 60:C3')
samples('trombone','Brass/Tenor Trombone/sus/tenortbn_sus_@_v2_1','41:F1 46:A#1 50:D2 53:F2')
samples('tuba','Brass/Tuba/sus/Tuba3_sus_@_v2_rr1_Mid','34:A#0')
samples('spic','Strings/Cello Section/spic/spic_@_v2_RR1','36:C1 40:E1 43:G1 47:B1 50:D2 53:F2')
samples('trem','Strings/Cello Section/trem/trem_@_v2_1','43:G1 50:D2 57:A2')
samples('harp','Strings/Harp/KSHarp_@_mf','50:D2 57:A2 60:C3 64:E3 67:G3 71:B3 74:D4 77:F4 81:A4')
samples('oboe','Woodwinds/Oboe/Vib/Oboe_Vib_@_v1_Main','58:A#2 62:D3 65:F3 70:A#3')
samples('flute','Woodwinds/Flute/expvib/LDFlute_expvib_@_v1_1','64:E3 69:A3 72:C4 76:E4 81:A4')
samples('timp','Percussion/Timpani/Timpani@_Hit_v3_rr1_Sum','1:1 2:2 3:3')
samples('drum','VSCO 1 Percussion/drums/bass/bdrum_@','2:f_1 3:fff_1 4:muted_mp_1')
samples('gong','VSCO 1 Percussion/varMetal/Gong/gong_hit_@','1:mp 2:f')
samples('cym','VSCO 1 Percussion/varMetal/Cymbals/susp/susp_hit_softmall_@','0:mp 2:roll2_cresc')

samples('chime','Percussion/TB_hit_@_v4_rr1','60:C4 67:G4 72:C5')

# Quieter cello desks and the pilgrim's solo violin.
# The solo violin files use scientific pitch notation (A4 = 440).
samples('fiddle','Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_@_p','60:C4 64:E4 67:G4 69:A4 72:C5 76:E5')
samples('dolce','Strings/Cello Section/susvib/susvib_@_v1_1','43:G1 47:B1 50:D2 53:F2 57:A2')
samples('pizz','Strings/Cello Section/pizzT/pizzT_@_v1_RR1','36:C1 40:E1 43:G1 47:B1 53:F2')
samples('roll','Percussion/Timpani/Rolls/Timpani@_Roll_v3_rr1_Sum','1:1')
samples('crown','Brass/F Horn/sus/MOHorn_sus_@_v3_1','50:D2 53:F2 57:A2 60:C3')

def valid_wav(header, length):
    return (header[:4] == b'RIFF' and header[8:12] == b'WAVE' and length > 1000
            and int.from_bytes(header[4:8], 'little') + 8 <= length)

def fetch(item):
    inst, note, path = item
    out = cache / (inst + str(note) + '.wav')
    if out.exists():
        with out.open('rb') as stream:
            if valid_wav(stream.read(12), out.stat().st_size):
                return
    for attempt in range(4):
        try:
            with urllib.request.urlopen(URL+urllib.parse.quote(path),timeout=60) as source:
                data=source.read()
            if not valid_wav(data, len(data)):
                raise IOError('Invalid or incomplete WAV')
            temporary=out.with_suffix('.part')
            temporary.write_bytes(data)
            temporary.replace(out)
            print(out.name,len(data),flush=True)
            return
        except OSError as exc:
            print(out.name,exc,flush=True)
            time.sleep(2)
    raise IOError(path)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--cache', type=Path, default=Path('work')/'vsco')
    parser.add_argument('--fetch-only', action='store_true')
    parser.add_argument('--output',type=Path,default=Path(__file__).resolve().parents[1]/'media'/'requiem.mp3')
    parser.add_argument('--wav',type=Path,help='Optional 48 kHz floating-point stereo WAV')
    args=parser.parse_args()
    cache=args.cache
    cache.mkdir(exist_ok=True,parents=True)
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        list(pool.map(fetch, [(i,n,s) for i,d in bank.items() for n,s in d.items()]))
    if args.fetch_only: raise SystemExit


from scipy import signal
from scipy.io import wavfile
from functools import lru_cache
from math import pi

SR=44100
N=192*SR
TAU=2*pi
rng=np.random.default_rng(1423)
jitter=rng.uniform
palette={'chime':-.29,'fiddle':-.17,'dolce':.17,'pizz':.34,'roll':.21,'crown':-.28,
         'bass':.16,'cello':.32,'viola':-.16,'violins':-.38,'trem':.29,
         'oboe':.16,'horn':-.31,'trombone':.29,'tuba':.18,'flute':-.15,
         'spic':.33,'drum':-.08,'harp':-.52,'timp':.13,'cym':.43,'gong':-.42}

def freq(pitch):
    return 440*2**((pitch-69)/12)

def hp(s,hz):
    return signal.sosfilt(signal.butter(2,hz,'highpass',fs=SR,output='sos'),s,axis=0).astype('f')

def lp(s,hz):
    return signal.sosfilt(signal.butter(2,hz,fs=SR,output='sos'),s,axis=0).astype('f')

def rms(x):
    return np.sqrt(np.mean(x*x))

@lru_cache(None)
def get_sample(inst,key):
    with warnings.catch_warnings():
        warnings.filterwarnings('ignore',message='Chunk \\(non-data\\) not understood, skipping it.')
        rate,s=wavfile.read(cache / (inst+str(key)+'.wav'))
    if rate!=SR: s=signal.resample_poly(s.astype('f'),SR,rate,axis=0)
    x=s.astype('f')
    if x.ndim==1: x=np.repeat(x[:,None],2,axis=1)
    x=hp(x,25 if inst in ('bass','tuba','drum') else 41)
    if inst in ('chime','spic','pizz','harp','drum','gong','timp','cym'):
        x=x[max(0,np.argmax(np.abs(x[:,0])>.016*np.max(np.abs(x[:,0])))-550):]
    elif inst=='trem': x=x[3800:]
    else:
        x=x[max(0,np.argmax(np.abs(x[:,0])>.035*np.max(np.abs(x[:,0])))-990):]
    cutoff={'chime':4950,'fiddle':7150,'crown':4100,'dolce':6280,'violins':8050,'oboe':5000,'tuba':2900,'horn':4200,'trombone':3800,
            'bass':2350,'viola':6450,'trem':4000,'cello':6150}.get(inst,13500)
    x=lp(x,cutoff)
    # Centre the fundamentals on the widely spaced bass microphones.
    if inst in ('bass','tuba'):
        x=.39*x+.61*x[:,1,None]
    window=SR//7
    power=np.sqrt(np.mean(x[:len(x)//window*window].reshape(-1,window,2)**2,axis=(1,2)))
    level=.65*np.max(power)+.35*np.percentile(power,75)
    return x/level

def layer(start,arr,pan,gain,depth):
    i=round(start*SR)
    lo=max(i,0)
    hi=min(i+len(arr),N)
    if hi<=lo:
        return
    v=arr[lo-i:hi-i]
    if v.ndim==1:
        v=v[:,None]
    v=v*np.array([math.sqrt(1-pan),math.sqrt(1+pan)],'f')*gain
    dry[lo:hi]+=v
    hall[lo:hi]+=v*depth

def play(inst,t,n,d,a,pan=None,attack=None,rel=None,shift=0,depth=.72,arc=0,slur=False,bend=0):
    if a<=.001: return
    struck=inst in ('chime','harp','pizz','spic','drum','timp','cym','gong')
    if inst=='harp': n+=12 # this harp is labelled one octave above concert pitch
    key=min(bank[inst],key=lambda v:abs(v-n))
    s=get_sample(inst,key)
    attack=attack if attack is not None else (.0035 if struck else min(.135,d*.17))
    rel=rel if rel is not None else (.28 if struck else min(.39,d*.20))
    pre=.008 if struck else min(.104,attack*.63)
    # With a slur, take a little from inside the sustained portion of the
    # recording, then dovetail into it without a new breath or bow attack.
    if slur and not struck:
        pre=min(.065,d*.18)
        attack=min(.112,d*.33)
        s=s[int(jitter(.47,1.16)*SR):]
    duration=d+pre+rel
    step=2**((n-key+shift+jitter(-.03,.03))/12)
    length=min(int((len(s)-1)/step),round(duration*SR))
    # A small, independent delay per desk. The sustained notes keep the
    # players' original vibrato and the spatial spread of the stereo pair.
    idx=np.arange(length)*step
    if slur and bend:
        idx+=step*(bend/12)*math.log(2)*(.034*SR)*(1-np.exp(-idx/(.034*SR)))
        idx=np.minimum(idx,len(s)-1.001)
    left=idx.astype('i')
    interp=(idx-left)[:,None].astype('f')
    x=s[left]*(1-interp)+s[left+1]*interp
    tline=np.arange(length,dtype='f')/SR
    envelope=np.minimum(1,tline/attack)*np.minimum(1,(tline[-1]-tline)/rel)
    if not struck:
        envelope*=.77+.23*np.sin(np.minimum(1,tline/duration)*pi)
        envelope*=1+arc*(tline/duration-.48)
        envelope*=1+.045*np.sin(5.4*tline+jitter(0,TAU))
    x*=envelope[:,None]
    p=palette[inst] if pan is None else pan
    layer(t-pre+jitter(-.012,.018),x,p+jitter(-.048,.048),a*jitter(.95,1.05),depth)

def bell(t,n,volume,pan=-.31,strike=0):
    # A paired bronze bell with mistuned partials, hum, tierce and quint.
    sec=np.arange(13*SR)/SR
    out=np.zeros(len(sec))
    for r,a,tau in ((.5,.32,4.3),(1,.42,3.18),(1.192,.31,2.9),(1.496,.14,1.95),
                    (2,.20,2.24),(2.51,.131,1.2),(2.67,.07,.48),(3.02,.05,1.07),
                    (3.63,.073,1.01),(4.02,.061,.73),(5.4,.065,.66),(7.91,.048,.39),
                    (9.77,.044,.31),(12.11,.029,.17),(16.18,.019,.105)):
        f=freq(n)*r
        out+=a*(np.sin(TAU*f*sec)+.62*np.sin(TAU*(f+.53*math.sqrt(r))*sec))*np.exp(-sec/tau)
    out*=np.minimum(1,sec/.008)*np.minimum(1,(13-sec)/.85)
    layer(t,out,pan,volume,1.49)
    # Acoustic tubular bell supplies the clapper and inharmonic upper modes.
    if strike:
        play('chime',t+.012,n,4.8,strike,pan=pan,attack=.009,rel=1.85,depth=1.52)

# A choral vowel ensemble. Different formants and drifting phonation per singer,
# with OO changing to AH on the high altar steps.
@lru_cache(None)
def cantor(n,voice):
    r=np.random.default_rng(n*91+voice)
    f=freq(n)*2**(r.normal(0,.086)/12)
    size=4096
    k=np.arange(1,1+int(7100/f))
    def table(formants):
        spec=np.zeros(size//2+1,dtype=complex)
        weight=.19/k**1.4
        for formant,amp,bw in formants:
            center=formant*r.uniform(.92,1.08)*(1.1 if n>63 else 1)
            weight+=amp*np.exp(-((k*f-center)/bw)**2)/k**.54
        spec[k]=weight*np.exp(1j*r.normal(.1,.31,len(k)))
        w=np.fft.irfft(spec,size)
        return w/rms(w)
    dark=table([(390,1,102),(770,.67,116),(2400,.106,185),(3130,.048,232)])
    open_=table([(694,1,147),(1110,.65,159),(2640,.164,213),(3200,.076,218)])
    sec=np.arange(SR*6)/SR
    wiggle=.0046*np.sin(TAU*r.uniform(4.5,5.8)*sec+np.sin(3.1*sec))
    wiggle+=.0029*np.sin(TAU*r.uniform(.4,.92)*sec)+.0024*np.cos(5.7*sec)
    phase=np.cumsum(size*f/SR*(1+wiggle-.011*np.exp(-sec/.12)))+r.uniform(0,size)
    i=phase.astype('i')
    q=phase-i
    def read(w):
        return (w[i%size]*(1-q)+w[(i+1)%size]*q).astype('f')
    breath=lp(hp(r.standard_normal(len(sec)),790),3400)*.063
    return read(dark)+breath,read(open_)+breath

def choir(t,pitches,d,amp,open_vowel,pan=0):
    for rank,n in enumerate(pitches):
        for i in range(5):
            a,b=cantor(n,i)
            sec=np.arange(int(SR*(d+.52)))/SR
            k=len(sec)
            w=np.maximum(0,np.sin(pi*sec/(d+.52)))**.75
            morph=np.clip(open_vowel*w*(1+.149*np.cos(2.8*sec+i*.39)),0,1)
            v=(a[:k]*(1-morph)+b[:k]*morph)*w
            layer(t+jitter(-.20,.028),v,pan+jitter(-.56,.56),amp*(1-.073*rank)/2.35,1.05)



# Score notation. Middle C is C4. A colon adds a duration and optionally
# a dynamic multiplier. One quarter note is one second, including pickups.
def pitch(name):
    if isinstance(name, int):
        return name
    step={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[name[0]]
    return 12*(int(name[-1])+1)+step+name.count('#')-name.count('b')

def events(t,phrase):
    for word in phrase.split():
        fields=word.split(':')
        n=None if fields[0]=='-' else pitch(fields[0])
        length=float(fields[1]) if len(fields)>1 else 1.
        vel=float(fields[2]) if len(fields)>2 else 1.
        yield t,n,length,vel
        t+=length

def line(inst,t,phrase,level,transpose=0,pan=None,depth=.76,loose=.015):
    # Connected phrases, short appoggiaturas and phrase-end breaths.
    last=None
    notes=list(events(t,phrase))
    for i,(on,n,d,v) in enumerate(notes):
        if n is not None:
            n+=transpose
            connected=last is not None
            final=i==len(notes)-1 or notes[i+1][1] is None
            slide=np.clip((last-n)*.061,-.29,.29) if connected else 0
            if inst not in ('fiddle','dolce','cello','violins','viola'):
                slide*=.45
            amp=v*level*(1 if d>.54 else .85 if d>.3 else .72)
            if inst in ('dolce','fiddle','flute','violins') and not connected:
                amp*=1.17
            release=min(.37,.26*d+.056) if final else min(.16,.22*d+.03)
            play(inst,on+jitter(-loose,loose),n,d*(.946 if final else .974),
                 amp,pan=pan,depth=depth,rel=release,slur=connected,bend=slide,
                 arc=(-.67 if final else jitter(-.34,.51)))
            last=n
        else:
            last=None

def cantus(t,phrase,amp,vowel=.75,pan=0):
    for on,n,d,v in events(t,phrase):
        if n is not None:
            choir(on,[n],d*.912,v*amp,vowel,pan)

def body(t,root,d,v,brass=0):
    # A thread of fundamental tone supported by bowed bass and sometimes tuba.
    n=pitch(root)
    play('bass',t,n,d,v,depth=.46,attack=min(.174,d*.18),rel=min(.62,.33*d))
    if brass:
        play('tuba',t+.022,n,d*.86,brass*v,depth=.64,attack=.19,rel=.32)

def swell(inst,t,n,d,v,pan=None,arc=1.,depth=.99):
    play(inst,t,pitch(n),d,v,pan=pan,attack=min(.83,.35*d),rel=.42,arc=arc,depth=depth)

def ripple(t,notes,speed,amp,span=2.1,pan=-.44):
    for i,name in enumerate(notes.split()):
        if name!='-':
            weight=(1,.68,.81,.67,.76,.60)[i%6]
            play('harp',t+i*speed,pitch(name),span,weight*amp,
                 pan=pan+jitter(-.09,.09),depth=.95,rel=.54)

def broken(t,phrase,amp,inst='pizz',pan=None):
    for on,n,d,v in events(t,phrase):
        if n is not None:
            play(inst,on,n,min(.91,d*.87),amp*v,rel=.31,depth=.69,pan=pan)

def timp(t,name,volume):
    f=freq(pitch(name))
    k=1 if f<106 else 2 if f<134 else 3
    fundamental=[0,89.75,122.25,142.5][k]
    shift=12*math.log2(f/fundamental)
    play('timp',t,k,1.42,volume,shift=shift,depth=.72,pan=.18,rel=1.15)

def hit(t,root,v,room=0):
    n=pitch(root)
    play('drum',t,3 if v>=.95 else 2,2.66,v,depth=.68,rel=1.48)
    timp(t+.026,n+12,.79*v)
    if room:
        play('gong',t,2 if v>1 else 1,7.4,.185*room,rel=1.94,depth=1.2,shift=-3)
        play('cym',t-.058,0,5.1,.157*room,depth=1.05,shift=-3.5,rel=1.36)
        sec=np.arange(3*SR)/SR
        wave=np.sin(TAU*(sec*freq(n)+1.52*(1-np.exp(-sec*30))))
        layer(t,wave*np.minimum(1,sec*63)*np.exp(-sec*1.84),0,.83*v,.32)

def rise(end,name,d,v,cym=0):
    play('roll',end-d,1,d,.63*v,attack=d*.75,arc=1.63,rel=.13,depth=.83,
         shift=12*math.log2(freq(pitch(name))/90.75))
    if cym:
        play('cym',end-4.83,2,5.06,cym*.168,depth=1.16,rel=1.25)

# I. The last pilgrim · 0–16. A bare pair of notes is enough for the
# first footsteps. The oboe enters on the cut to the helmet.
def ashes():
    bell(.26,50,.79,.28,.141)
    body(.28,'D2',3.09,.32)
    ripple(.73,'D3 A3 E4',.133,.164,3.1)
    line('dolce',1.53,'D3:1.77 A3:1.12:1.1 G3:.52 F3:1.84:.91 E3:.44 D3:1.29:.78',.78,pan=.06,depth=.61)
    swell('viola',4.87,'A3',2.55,.237,-.46,arc=-.46)
    broken(5.05,'Bb2:1.55:.85 F3:.9:.56',.34)
    ripple(7.84,'G2 D3 A3 Bb3',.097,.263,2.42)
    body(8.06,'G1',2.73,.33)
    line('oboe',8.35,'A4:.73 G4:1.69 F4:.38 E4:.47 D4:1.47:.84',.354,pan=-.18,depth=.887)
    line('dolce',9.84,'D3:1.13 Bb2:1.04 A2:2.53:.88',.46,depth=.86)
    bell(11.96,45,.50,-.42)
    swell('trem',12,'A2',3.62,.255)
    swell('viola',12.36,'E4',2.26,.265,-.4)
    cantus(12.45,'A3:2.74',.33,.16)
    line('horn',13.14,'D3:1.22 C#3:.85 A2:.58',.454,pan=.29,depth=1.09)
    rise(15.85,'A2',2.73,.84,.86)
    ripple(15.52,'A2 E3 A3 E4',.105,.19)

# II. The curtain of light · 16–32. The fifth opens in horns. Upper
# strings carry the descent, and the bass moves against them.
def fortress():
    subject='D3:1.48 A3:1.47 G3:.57 F3:1.92 D3:1.31 C3:.48'
    line('crown',16,subject,.681,pan=-.32,depth=.95)
    line('horn',16.048,subject,.412,pan=.31)
    line('violins',16.04,subject,.64,12,depth=.85)
    line('cello',16,'D2:2.46 A2:1.34 Bb2:1.47 F3:1.39 G3:.51 F3:.56',.518)
    line('viola',16.19,'A3:1.34 D4:1.47 C4:.59 Bb3:1.84 A3:.9 F3:.68',.357)
    body(16,'D1',3.68,.835,.72)
    body(20,'Bb1',2.42,.65,.52)
    body(22.48,'A1',1.26,.53)
    swell('trombone',16,'A2',2.86,.412,.4,arc=-.61)
    cantus(16,'A3:1.48 D4:2.47 F4:1.66 D4:1.37',.37,.67,-.21)
    cantus(17.47,'F3:2.56 Bb2:1.83 A2:1.4',.42,.49,.22)
    bell(16.04,50,.984,-.31,.246)
    hit(16,'D1',.997,.91)
    timp(18.47,'A2',.39)
    hit(20,'Bb1',.65)
    # The initial D minor turns toward the relative major, then darkens.
    line('violins',23.42,'C4:.57 D4:1.62 F4:.32 G4:.53 A4:.5 C5:1.74 Bb4:.74 A4:.5 G4:1.04 E4:1.45:.83',.657)
    line('flute',26.87,'C5:1.52 Bb4:.78 A4:.56 G4:.97',.309,depth=.93)
    line('horn',24,'Bb2:1.5 C3:.55 D3:1.91 C3:1.72 G2:1.64',.467)
    line('cello',24.09,'G2:1.21 D3:.66 F3:1.27 E3:.71 F3:1.42 E3:.84 C3:1.41',.536)
    line('viola',24.44,'Bb3:1.72 A3:1.1 D4:.75 C4:1.55 B3:.61 C4:1.08',.30,pan=.34)
    body(24,'G1',3.7,.734,.41)
    body(28,'F1',1.46,.65,.39)
    body(29.48,'E1',2.1,.54)
    ripple(23.84,'G2 D3 Bb3 D4 G4',.072,.242)
    ripple(27.67,'F2 C3 F3 A3 C4',.083,.18)
    hit(24,'G1',.76)
    timp(25.42,'D3',.254)
    timp(27.46,'C3',.35)
    timp(28,'F2',.417)
    swell('trem',30.44,'A2',1.49,.286)


# III. Arches · 32–40. The rising fifth is inverted above cello
# spiccato. Each pair of arches is crossed a little more quickly.
def arches():
    hit(32,'D1',.826,.40)
    body(32,'D1',2.38,.625)
    body(34.94,'C2',.82,.37)
    body(36,'Bb1',1.42,.624)
    body(37.47,'G1',1.28,.555)
    body(39,'A1',.81,.61)
    broken(32,'D2:1 A2:.49:.56 D3:.52:.64 A2:1:.72 C3:.95:.73',.327,'spic')
    broken(36,'Bb2:.48 F3:.51:.49 D3:.52:.64 G2:.71:.89 D3:.31:.66 G2:.49:.58 A2:.48 C#3:.48:.75',.364,'spic')
    swell('trem',32.18,'D3',3.21,.214,.38,.22)
    line('viola',32.21,'A3:.85 D4:1.35 C4:.54 A3:.58 G3:.62 F3:1.64 D3:.72 E3:.74 A3:.82',.447)
    line('violins',32.92,'A4:1.01 D4:1.06 E4:.54 F4:1.39',.512)
    line('horn',35.78,'D3:1.34 G3:.78 F3:.68 E3:.66 C#3:.71',.518,pan=.17,depth=.89)
    ripple(34.58,'A4 E4 C4 G3',.33,.172)
    ripple(38.38,'D3 G3 Bb3 C#4 E4 A4',.268,.167)
    timp(36,'Bb2',.46)
    timp(39,'A2',.47)
    swell('trem',37.52,'E3',2.29,.237)

# IV. Over the lip · 40–48. A harp cascade in triplets follows the camera
# under falling water. The high strings bow off at 45.77 s. Only their
# reflections and low plucked notes remain in the cloud of spray.
def cataract():
    hit(40,'D1',.766,.44)
    body(40,'D1',2.85,.623)
    body(43.06,'C2',.65,.418)
    body(44.01,'Bb1',1.44,.536)
    ripple(40,'D5 A4 F4 E4 D4 A3 F3 - A3 C4 E4 G4',1/3,.283,1.74,-.36)
    ripple(43.98,'D5 A4 F4 D4 Bb3 G3 A3 D4 - A3 D3',.228,.251,.98,.39)
    line('cello',39.95,'D3:.86 A2:1.81 D3:.47 E3:.75 F3:1.07 D3:.68',.534,depth=.81)
    line('violins',39.92,'A4:.48 D5:1.76 E5:.43 C5:.81 D5:.97:.91 A4:.64:.73 G4:.38:.68 F4:.38:.52',.498)
    line('flute',41.28,'A4:.71 D5:.74 C5:.24 A4:.69 G4:.34 F4:1.38:.77',.326,depth=1.21)
    swell('viola',42.72,'F4',1.81,.309,.40,.26)
    cantus(43.96,'D4:1.48',.255,.32)
    swell('trem',44.41,'Bb2',1.11,.179,arc=-.53)
    play('cym',41.66,2,4.17,.076,depth=1.06,rel=1.20)
    # Let the water carry the cut. A lone pizzicato is the pickup to the boat.
    broken(47.56,'C3:.41:.7',.271)

# V. The pilgrim fleet · 48–64. A rocking six against four, with the
# second triplet often left open. Oboe to violin, violin to oboe.
def flotilla():
    for t,root,chord in [
        (48,'F2','C3 F3 A3 C4 A3 -'),
        (50,'E2','C3 G3 C4 E4 - G3'),
        (52,'D2','A2 D3 F3 A3 - F3'),
        (54,'A2','E3 G3 C4 - E4 -'),
        (56,'Bb2','F3 A3 D4 - F4 -'),
        (58,'G2','D3 G3 Bb3 D4 - Bb3'),
        (60,'A2','E3 A3 D4 - E4 A3'),
        (62,'A2','C#3 E3 A3 - C#4 -')]:
        broken(t,root+':.83',.379)
        ripple(t+.044,chord,1/3,.164,1.32)
    body(48,'F1',1.45,.344)
    body(52,'D2',1.57,.282)
    body(56,'Bb1',1.75,.373)
    body(58,'G1',1.76,.317)
    body(60,'A1',2.37,.33)
    line('oboe',48.18,'C4:.52 F4:.60 A4:1.06 G4:.65 E4:.61 F4:1.61 D4:.65 C4:.24',.376,pan=.14,depth=.86)
    line('dolce',49.92,'C3:1.44 A2:.54 D3:1.46 F3:.54 E3:1.51',.383,pan=.39)
    line('fiddle',53.27,'F4:.64 A4:.97 C5:.71 D5:1.59 C5:.19 A4:.36 G4:1.05 Bb4:.61 A4:.63 F4:.33 E4:.91 D4:1.10',.529,depth=.68)
    line('viola',55.83,'D4:1.74 C4:.44 Bb3:1.52 A3:1.38',.237,pan=.33)
    line('oboe',59.46,'D4:.61 F4:1.31 E4:.63 C#4:.85 A3:.56',.32,pan=.23,depth=1.12)
    ripple(62.58,'A3 E4 C#5',.34,.126,2.73,.32)

# VI. Orrery · 64–80. A high, slightly inharmonic bell marks only the
# hidden gears. Harp harmonics and a flute turn in opposite directions.
def orrery():
    bell(64.04,74,.328,.49,.054)
    bell(68.97,69,.222,-.48,.049)
    bell(74.42,65,.272,.28,.047)
    play('gong',64,1,7.1,.088,rel=1.5,shift=3.1,depth=1.5)
    ripple(64.12,'D4 A4 E5 - F5 E5',.477,.224,2.64,-.35)
    ripple(66.93,'D5 - A4 D4 - B3',.423,.171,2.33,.41)
    ripple(69.44,'B3 G4 D5 - E5 -',.414,.172,2.08,-.46)
    ripple(72.01,'Bb3 F4 C5 D5 - A4',.488,.196,2.61,.26)
    ripple(75.32,'F4 C5 - A4 F4 C4',.39,.16,2.14,-.43)
    ripple(78.06,'E4 - D4 A3',.48,.163,2.48,.28)
    line('flute',65.18,'E5:1.46 D5:.44 A4:1.57 B4:.42 D5:.76 E5:.62 G5:.26 F5:.19 E5:.61 D5:1.17',.456,pan=.19,depth=1.28)
    # Dorian B natural cools to B-flat as the pendulum returns.
    line('fiddle',68.04,'B3:1.42 D4:1.21 G4:1.49 F4:1.57',.281,depth=1.14)
    swell('viola',66.38,'A3',1.55,.208,.32,-.22)
    cantus(68.22,'G3:2.32 D4:1.45',.237,.14)
    body(72,'Bb1',2.72,.382)
    line('fiddle',72.19,'F5:1.43 E5:.40 D5:.76 A4:1.14 C5:.78 A4:.65 F4:1.31 E4:.56 D4:.86',.373,depth=1.15)
    line('dolce',73.42,'F3:.83 D3:1.77 C3:1.33 E3:.43 G3:1.79',.389,pan=.24)
    body(76,'C2',3.18,.363)
    swell('horn',77.16,'C3',2.64,.306,.34,.26)
    cantus(76.21,'G3:1.89 C4:1.37',.260,.37,-.28)
    timp(79.43,'C3',.217)


# VII. Stone bells · 80–96. Distant calls across the aqueduct. Bells and
# horns begin alone. Lower choir, cellos and a high answer enter in pairs.
def belfry():
    bell(80,53,1.08,-.39,.32)
    bell(84.08,48,.697,.49,.232)
    bell(87.97,51,.898,-.33,.217)
    bell(91.95,45,.637,.34,.18)
    hit(80,'F1',.608)
    body(80,'F1',2.63,.438)
    ripple(80.24,'C3 F3 A3 C4',.179,.213,2.25)
    line('horn',80.56,'F3:1.13 C4:1.72 A3:.74',.579,pan=-.51,depth=1.32)
    line('horn',83.33,'G3:.61 C3:1.22 G3:1.35 Eb3:1.29',.472,pan=.56,depth=1.44)
    cantus(83.83,'C3:1.76 G3:2.09',.393,.41,.17)
    cantus(85.01,'Eb4:1.77 D4:1.19',.285,.45,-.27)
    body(84,'C2',2.68,.527)
    swell('trombone',86.45,'G2',1.28,.274,.4,.4)
    line('cello',85.83,'G2:1.24 D3:.87 Eb3:1.96 Bb2:.88 C3:.62 D3:.46',.507)
    hit(88,'Eb1',.733,.39)
    body(88,'Eb1',2.7,.74,.39)
    body(90.75,'G1',1.12,.47)
    line('violins',88.12,'Bb4:1.52 A4:.47 G4:.97 F4:.46 Eb4:.54 D4:1.42 E4:.52 G4:.54 E4:.63',.566)
    line('viola',87.95,'G3:1.28 Bb3:.78 C4:.91 Bb3:.93 A3:1.67 C#4:1.91',.371)
    cantus(88.11,'G3:2.45 Bb3:1.23 A3:2.18',.413,.65,.22)
    cantus(88.57,'Eb4:1.44 D4:.98 C4:.71 D4:1.83 C#4:1.23',.342,.53,-.24)
    cantus(91.64,'E3:1.28 G3:1.24 E3:.67',.435,.71,.12)
    body(91.97,'A1',3.22,.71,.51)
    swell('crown',92.02,'D3',1.29,.423,-.4,.36)
    line('trombone',93.34,'C#3:1.58 E3:.55',.444)
    broken(92.05,'A2:.87 A2:.46:.66 E3:.48:.67 G3:.89:.86 C#3:.48:.76 E3:.52',.312,'spic')
    swell('trem',92.23,'A2',3.18,.37)
    hit(92,'A1',.666)
    timp(93.42,'A2',.346)
    timp(93.83,'A2',.256)
    rise(95.62,'A2',1.85,.89,.61)
    ripple(95.33,'A2 E3 A3 C#4 E4 A4',.117,.214)

# VIII. Beneath the black sun · 96–112. Rising steps in the bass while
# violins reach down from the high D. The second phrase opens into F major.
def skylines():
    hit(96,'D1',1.061,.98)
    hit(100,'F1',.678)
    hit(104,'Bb1',.823,.47)
    hit(108,'C2',.755)
    for t,n,d,v in [(96,'D1',2.67,.83),(99,'E1',.87,.56),(100,'F1',2.74,.707),
                    (103,'A1',.91,.55),(104,'Bb1',2.28,.747),(106.5,'G1',1.34,.71),
                    (108,'C2',2.38,.656),(110.54,'A1',1.16,.53)]:
        body(t,n,d,v,.56)
    alto='D3:1.09 F3:.49 A3:1.32 G3:.62 E3:.43 F3:1.07 G3:.48 C4:1.53 A3:.67'
    line('crown',96,alto,.63,pan=-.43)
    line('cello',96.04,alto,.478,pan=.33)
    line('trombone',96.022,'A2:1.39 D3:1.23 C3:.49 G2:.76 A2:1.42 F3:1.52 C3:.64',.369,depth=.93)
    line('violins',96,'D5:1.48 A4:1.09 F4:.38 G4:.73 E4:.28 F4:1.41 C5:1.61 A4:.83',.65)
    line('viola',96.35,'A3:1.11 F4:.89 E4:.68 C4:.86 A3:1.62 C4:1.34 F4:.66',.344)
    cantus(96.04,'D4:1.48 F4:1.38 E4:.93 F4:1.49 A4:1.41',.386,.69,.18)
    cantus(96.19,'A3:1.19 D4:1.45 C4:.64 G3:.54 A3:2.32 C4:.82',.359,.68,-.20)
    # A second subject, answered in the final view at twice this weight.
    line('violins',103.73,'A4:.29 Bb4:1.37 D5:.58 F5:1.04 E5:.47 D5:.5 C5:1.56 A4:.41 G4:.57 E4:.51 F4:.88',.641)
    line('flute',105.36,'D5:.61 F5:1.05 E5:.46 D5:.49 C5:1.28',.361,pan=.23,depth=.92)
    line('horn',104.09,'F3:1.37 A3:.55 Bb3:1.58 G3:.38 C3:1.51 E3:.93 F3:1.19',.484)
    line('trombone',104,'Bb2:2.09 D3:1.35 G2:1.68',.387)
    line('cello',104,'Bb2:.73 F3:.85 D3:.47 C3:.39 G2:.92 D3:.58 C3:1.34 G2:.57 A2:.62 D3:1.03',.448)
    cantus(104,'D4:1.28 F4:1.12 G4:1.02 E4:.55 G4:1.59 E4:1.17',.332,.78,-.25)
    cantus(104.46,'F3:1.57 Bb3:1.87 C4:1.29 A3:.93',.38,.61,.25)
    ripple(103.71,'Bb2 F3 A3 D4 F4',.088,.241)
    ripple(108,'C3 G3 C4 E4 G4',.154,.162)
    for t,n,v in [(97.51,'D2',.39),(98.65,'A2',.28),(99.21,'E2',.21),
                  (101.52,'F2',.38),(103,'A2',.348),(105.52,'Bb2',.43),
                  (106.46,'G2',.45),(107.31,'G2',.264),(110.51,'A2',.398)]:
        timp(t,n,v)

# IX. Ravens · 112–128. Four notes tumble in canon from one desk to the
# next. Every second entrance is a fourth lower. The final descent is alone.
def ravens():
    hit(112,'G1',.805,.43)
    body(112,'G1',3.68,.623,.35)
    body(116,'Eb1',3.39,.705,.4)
    body(120,'Bb1',1.82,.533)
    body(122,'A1',2.56,.487)
    line('violins',112,'D5:.76 Bb4:.25 A4:.53 G4:.46 D4:1.31 -:.67 Bb4:.73 G4:.28 F4:.47 Eb4:.52 Bb3:1.06',.607)
    line('viola',113.02,'G4:.77 D4:.25 C4:.48 Bb3:.50 G3:1.13 -:.87 Eb4:.77 Bb3:.25 A3:.48 G3:.50 Eb3:1.31',.421,pan=.03)
    line('cello',114.08,'D3:.71 Bb2:.27 A2:.47 G2:.52 Eb2:1.32 -:.68 Bb2:.76 G2:.27 F2:.47 Eb2:.5 Bb2:1.21',.573)
    line('oboe',115.73,'Bb4:.24 G4:.68 Eb4:.28 D4:.53 Bb3:.51 G4:1.39 F4:.66',.288,pan=.47,depth=1.19)
    for i,(root,fifth) in enumerate([('G2','D3'),('Eb2','Bb2')]):
        p=f'{root}:.73 {fifth}:.25:.59 {root}:.94:.82 {root}:.49 {fifth}:.51:.66 {root}:.67'
        broken(112+4*i,p,.322,'spic')
    swell('trem',112,'D3',2.84,.207)
    swell('trombone',115.85,'Eb2',2.86,.279)
    hit(116,'Eb1',.686)
    timp(117.85,'Bb2',.318)
    timp(119.03,'Eb2',.22)
    ripple(120.03,'Bb2 F3 D4 A4',.157,.216)
    ripple(122.1,'A2 E3 C#4 E4',.168,.186)
    line('fiddle',119.88,'F5:.72 D5:.26 C5:.5 Bb4:.5 A4:1.28 G4:.51 E4:.68 C#4:1.08',.498,depth=.89)
    line('dolce',121.61,'F3:.47 E3:1.41 D3:.62 C#3:1.41 A2:1.24:.72',.447,depth=1.09)
    swell('viola',123.57,'A3',1.79,.218,.25,-.88)


# X. Oath · 128–144. Leave a whole breath on the returning footsteps.
# The violin can only finish the last three notes of the opening. The
# other face of the same scene answers with the missing fifth, low down.
def vigil():
    line('fiddle',129.01,'A4:1.89 G4:.63 F4:2.28 E4:.49 D4:1.36:.74',.536,pan=-.055,depth=.683)
    ripple(131.38,'Bb2 F3 A3',.146,.141,3.09)
    ripple(135.85,'D3 A3 E4',.137,.178,2.28,.21)
    line('dolce',136.11,'D3:1.63 A3:1.78 Bb3:.52 A3:1.41 F3:.9 E3:.35 D3:1.01',.694,depth=.692)
    swell('fiddle',137.05,'A4',2.74,.268,-.48,-.5,1.22)
    body(139.55,'G1',1.99,.31)
    body(141.93,'A1',1.71,.378)
    cantus(140.39,'G3:1.45 E3:1.21 A3:.82',.249,.18,-.27)
    swell('viola',141.67,'C#4',1.95,.212,.28)
    bell(142.60,45,.441,-.42)

# XI. Glass · 144–160. A small, unaccompanied choir begins the procession.
# Three vocal lines enter separately. The two galleries answer in opposite
# directions over a soft, plucked bass.
def glass():
    cantus(143.89,'D3:1.83 A3:1.52 G3:.62 F3:1.77 E3:.47 D3:1.38',.483,.46,.19)
    cantus(145.35,'D4:1.36 E4:.67 F4:2.37 G4:1.18 A4:1.04',.424,.53,-.26)
    cantus(146.21,'A2:1.52 Bb2:2.37 C3:1.43',.517,.54,.27)
    cantus(147.61,'Bb3:1.32 A3:.77 G3:1.16 E3:.81',.304,.42,-.09)
    bell(144.01,62,.646,.37,.102)
    ripple(147.92,'Bb2 F3 D4 A4',.158,.182,2.61)
    broken(148,'Bb2:2 C3:1.5',.29)
    body(149.92,'C2',1.85,.37)
    swell('violins',149.96,'E4',1.92,.228,-.31)
    # The one open major chord in the nave. The high answer withdraws
    # through E flat before the last, darker processional.
    cantus(151.78,'A3:1.41 C4:.64 F4:1.51 Eb4:.72 D4:1.23 C4:.49 Bb3:.97 A3:1.09',.414,.83,-.19)
    cantus(152.01,'F3:1.22 A3:.68 Bb3:1.41 C4:.61 Bb3:1.74 G3:1.44',.462,.72,.29)
    cantus(151.95,'F2:1.59 Bb2:1.98 Eb3:1.28 D3:.84 C3:1.74',.461,.63,-.21)
    cantus(153.55,'D4:1.15 G4:.77 F4:1.89 Eb4:.79 D4:1.02 C4:.69',.349,.74,.26)
    body(152,'F1',1.54,.54)
    body(153.56,'Bb1',1.72,.504)
    body(155.46,'Eb1',2.07,.626)
    body(157.75,'C2',1.73,.529)
    line('dolce',152.04,'F3:1.33 D3:1.67 Eb3:1.31 Bb2:.78 G2:.68 C3:1.74',.452,pan=.35)
    line('fiddle',153.48,'D5:1.42 C5:.53 Bb4:1.98 G4:.31 F4:.74 Eb4:1.06',.434,depth=1.14)
    line('horn',155.41,'Eb3:1.06 D3:.66 C3:.97 G2:1.26',.398,pan=-.38,depth=1.25)
    rise(159.82,'D2',2.85,.68,.46)

# XII. To the gate · 160–176. Increase the number of bow changes and split
# the pulse between cellos and drums, then cut everything for a breath.
def gates():
    hit(160,'G1',.852,.63)
    hit(164,'Bb1',.787)
    hit(168,'Eb1',.973,.61)
    hit(172,'A1',.343)
    bell(160.08,43,.842,-.37)
    for t,n,d,v in [(160,'G1',2.75,.7),(163,'A1',.82,.55),(164,'Bb1',1.9,.708),
                    (166,'C2',1.78,.66),(168,'Eb1',1.94,.732),(170.55,'G1',1.11,.339),
                    (172,'A1',2.66,.549)]:
        body(t,n,d,v,.56)
    broken(160,'G2:1.47 D3:.52:.8 G2:.95 A2:.96:.74',.372,'spic')
    broken(164,'Bb2:.77 F3:.26:.48 Bb2:.58 D3:.44:.68 C3:.76 G3:.24:.61 C3:.56 G2:.44:.69',.358,'spic')
    broken(168,'Eb2:.52 Bb2:.47:.54 G3:.52:.73 Bb2:.47:.52 Eb2:.48:.56 G2:.52:.48 G3:.47:.49 D3:.48:.34',.369,'spic')
    broken(172,'A2:.48 E3:.27:.74 A2:.28:.68 D3:.46 A2:.24:.63 E3:.26:.55 A2:.45 C#3:.23:.78 E3:.23:.63',.177,'spic')
    line('horn',160,'G2:1.47 D3:1.47 F3:.59 E3:.44 F3:1.49 Bb3:.49 G3:1.37 E3:.57',.634,pan=-.35)
    line('cello',160.07,'D3:1.44 G3:1.55 F3:.52 E3:.47 D3:1.46 Bb2:.49 C3:1.49 E3:.46',.613)
    line('viola',160.54,'Bb3:1.48 A3:1.11 C4:.77 D4:1.01 G4:.65 F4:.48 E4:1.71',.37)
    line('violins',162.97,'E4:.5 F4:.49 D4:1.1 F4:.46 Bb4:.44 G4:1.32 C5:.69',.578)
    line('trombone',163.96,'Bb2:1.53 D3:.5 E3:1.59 C3:.49',.379,pan=.46)
    cantus(160,'D4:1.49 Bb3:1.32 C4:.82 D4:1.87 C4:1.31 G3:.78',.37,.76,-.26)
    cantus(163.95,'F3:1.54 Bb3:.51 G3:1.42 C4:.57',.39,.71,.26)
    # Ease off over the two final steps. The bass and choir withdraw
    # first, letting the violin line carry the lifting of the lamp.
    statement='Bb3:1.29 G3:.62:.72 F3:.47:.48 Eb3:.58:.40 D3:.98:.43 E3:1.47:.49 G3:.47:.79 A3:.89'
    line('crown',168,statement,.656)
    line('cello',168.04,statement,.549,pan=.44)
    line('violins',168,'Bb4:.55 Eb5:1.61:.89 D5:.52:.64 Bb4:.55:.48 G4:.74:.51 A4:1.14:.56 D5:.52:.70 E5:.53:.91 C#5:.69',.676,depth=.86)
    line('viola',168.37,'G3:1.25 Eb4:1.09:.57 D4:.47:.39 Bb3:.72:.33 E4:1.54:.49 G4:.54:.72 E4:.73',.434)
    line('trombone',168,'Eb3:1.46 Bb2:.92:.48 G2:1.08:.25 A2:1.14:.28 D3:.66:.51 C#3:.91:.92',.467,pan=.22)
    cantus(168,'G4:1.26 F4:.58:.74 Eb4:.55:.44 D4:1.32:.33 E4:1.53:.39 G4:.5:.86 E4:.78',.434,.83,-.21)
    cantus(168.07,'Bb3:1.77:.92 Eb4:.54:.51 G3:1.59:.31 A3:1.34:.34 D4:.48:.79 C#4:.75',.46,.78,.24)
    swell('trem',166.44,'G3',1.42,.253)
    swell('trem',169.14,'Bb2',1.84,.196,arc=-.81)
    swell('trem',172.04,'A2',2.59,.264)
    for t,n,v in [(161.46,'D3',.294),(162.59,'G2',.338),(163.03,'A2',.387),
                  (165.48,'F2',.37),(166,'C3',.655),(166.74,'G2',.25),(167.34,'C3',.37),
                  (169,'Bb2',.44),(169.49,'Eb2',.301),(170.42,'G2',.129),(171.07,'G2',.088),
                  (171.61,'D3',.108),(173,'A2',.164),(174.06,'A2',.54)]:
        timp(t,n,v)
    rise(174.58,'A2',1.71,.786,.59)
    play('drum',174.13,4,.41,.584,depth=.52,shift=-3)

# XIII. The horizon · 176–192. The first phrase finally completes.
# Choir sings through the break between the two subjects. The final
# chord loses the third, and the last note we hear is the violin's D.
def returning():
    hit(176,'D1',1.28,1.43)
    bell(176.036,50,1.23,.36,.304)
    first='D3:1.54 A3:1.42 G3:.58 F3:1.34 E3:.51 F3:.53 G3:1.22 A3:.84'
    line('crown',176,first,.807,pan=-.31)
    line('horn',176.025,first,.499,pan=.41,depth=.93)
    line('cello',176.032,first,.65)
    line('violins',176.076,first,.753,12,pan=-.43)
    line('violins',176.13,'D5:1.51 A5:1.46 G5:.52 F5:1.81 D5:.51 C5:.94 A4:.77',.394,pan=.28,depth=1.11)
    line('trombone',176.03,'D2:1.44 A2:1.39 C3:.74 F3:1.19 D3:1.08 C3:1.17 F3:.81',.494,pan=.24)
    line('viola',176.12,'A3:1.32 D4:1.44 C4:.64 A3:1.18 D4:.63 Bb3:.52 C4:1.29 F4:.72',.422)
    cantus(176,'D4:1.42 F4:1.36 E4:.62 C4:1.23 D4:1.17 E4:1.23 F4:.89',.528,.91,-.3)
    cantus(176.04,'A2:1.51 D3:1.24 C3:.68 A2:1.32 Bb2:1.14 G2:1.34 A2:.76',.542,.89,.23)
    cantus(177.26,'A4:1.54 G4:.63 F4:1.29 Bb4:.92 G4:1.56 A4:.72',.418,.78,.14)
    for t,n,d,v in [(176,'D1',2.71,.994),(178.93,'E1',.53,.63),(179.52,'F1',1.19,.85),
                    (180.81,'Bb1',1.08,.815),(181.89,'C2',1.16,.732),(183.08,'A1',.78,.645),
                    (183.94,'Bb1',1.51,.847),(185.45,'A1',1.26,.716),(186.94,'D1',2.27,.858)]:
        body(t,n,d,v,.63)
    timp(177.47,'D2',.58)
    timp(178.6,'A2',.36)
    hit(179.5,'F1',.792)
    ripple(180.54,'Bb2 F3 A3 D4 F4',.079,.256)
    timp(181.91,'C3',.52)
    rise(183.89,'A2',1.55,.54,.43)
    hit(183.91,'Bb1',.956,.66)
    # The answering arch from above the towers folds downward at the cadence.
    closing='Bb4:.64 D5:.46 F5:.54 E5:.48 D5:.46 C#5:.46 D5:2.12'
    line('violins',183.94,closing,.748,pan=-.36)
    line('flute',183.99,closing,.385,pan=.37,depth=1.18)
    line('fiddle',184.02,closing,.412,pan=.05,depth=.89)
    line('crown',183.93,'Bb3:1.09 A3:.57 E3:.55 C#3:.43 A2:.4 D3:1.68',.652)
    line('cello',183.96,'D3:.96 F3:.56 E3:.57 C#3:.73 D3:1.96',.647)
    line('trombone',184.1,'F3:.93 D3:.58 E3:1.21 A2:1.72',.414)
    line('viola',183.99,'F4:.97 D4:.64 C#4:1.39 D4:1.74',.424)
    cantus(184,'D4:1.36 E4:.99 C#4:.5 D4:1.86',.438,.83,-.29)
    cantus(184.03,'F3:.91 Bb3:.63 A3:1.29 D3:1.75',.491,.78,.26)
    cantus(186.67,'A3:1.76',.376,.42,-.12)
    timp(185.54,'A2',.651)
    hit(186.96,'D1',.963,.574)
    bell(186.99,50,.66,-.32,.201)
    ripple(187.09,'D3 A3 D4 A4',.17,.198,1.75,.19)


def lantern():
    # The lifted lamp (172.6 s) and the answering emblem high on the door.
    # Two notes of harp, then the same fifth at a distance, without a hard
    # clapper attack. Both recede before the downbeat of the long view.
    play('harp',172.42,69,.83,.346,pan=.26,depth=.81,rel=.54)
    play('harp',172.59,76,.63,.383,pan=.24,depth=.94,rel=.63)
    play('chime',174.51,57,.36,.190,pan=-.20,attack=.112,rel=.74,depth=1.12)
    play('harp',174.65,76,.27,.135,pan=.16,attack=.043,rel=.59,depth=1.24)
    play('chime',174.68,69,.21,.211,pan=.13,attack=.108,rel=.767,depth=1.38)


# The nave. Separate early reflections and frequency-dependent decay. Give
# the orchestra a shared space, with more predelay around distant voices.
def chapel(source):
    acoustic=np.random.default_rng(5827)
    sec=np.arange(7*SR)/SR
    wet=np.empty_like(source)
    for i in range(2):
        ir=np.zeros_like(sec)
        for lo,hi,tail,gain in [(108,560,5.98,.61),(560,2450,5.21,.81),(2450,7630,3.65,.64)]:
            noise=lp(hp(acoustic.standard_normal(len(sec)),lo),hi)
            ir+=gain*noise*np.exp(-sec*6.91/tail)
        ir*=np.clip((sec-.042)/.078,0,1)
        ir*=.74/np.linalg.norm(ir)
        for ms,strength in ((27,.137),(51,-.146),(72,.103),(92,.113),(105,-.077)):
            ir[round(SR*(ms+acoustic.uniform(-4,4))*.001)]+=strength
        impulse=ir.astype('f')
        channel=hp(.74*source[:,i]+.26*source[:,1-i],113)
        wet[:,i]=signal.oaconvolve(channel,impulse)[:N]
    return wet

def automate(t,points):
    moments,db=np.asarray(points).T
    return (10**(.05*np.interp(t,moments,db))).astype('f')[:,None]

def master(dry,hall):
    from scipy import ndimage
    wet=chapel(hall)
    main=hp(dry,25)
    main+=wet*.487*rms(main)/rms(wet)
    # Carve out room in the middle register for horns and vowels. Keep
    # low-frequency energy off the sides without rotating the stereo image.
    def eq(x,hz,band):
        sos=signal.butter(2,hz,band,fs=SR,output='sos')
        return signal.sosfiltfilt(sos,x,axis=0).astype('f')
    main+=.073*eq(main,143,'lowpass')
    main-=.101*eq(main,[392,962],'bandpass')
    main+=.108*eq(main,3530,'highpass')
    side=(main[:,0]-main[:,1])*.5
    adjust=.04*side-.91*eq(side,112,'lowpass')
    main[:,0]+=adjust
    main[:,1]-=adjust
    t=np.arange(N,dtype='f')/SR
    # A slow ride across the wide difference between the soloists and tutti.
    # Hold automation during the last release so the tail dies naturally.
    frames=N//441
    power=np.mean(main.reshape(frames,-1,2)**2,axis=(1,2))**.5
    lev=ndimage.gaussian_filter1d(power,59,mode='nearest')
    gain=(.246+lev)**(-.395)
    gain[18890:]=gain[18890]
    main*=np.interp(t,np.arange(frames)*.01+.005,gain)[:,None].astype('f')
    main*=automate(t,[
        (0,-2.0),(8,-1.72),(12,-2),(15,-1.1),(16.2,.51),(23,.17),(28,-.29),
        (31.5,-1),(32,-.06),(36,.22),(40,.22),(42.25,-.71),(44.22,-1.41),
        (45.39,-2.42),(46.8,-2.19),(48,-1.83),
        (56,-.56),(62,-2.42),(64,-3.55),(70,-2.57),(76,-1.32),(80,-1.95),
        (86,-.49),(88,.14),(93,-.49),(95,-.63),(96,.46),(105,.27),(110,-1.12),
        (112,.08),(116,-.36),(120,-1.35),(124,-2.24),(128,-3.16),(133,-1.79),
        (137,-1.57),(144,-2),(152,-.21),(159,.02),(160,.34),(168,.41),
        (169.98,-1.74),(170.88,-1.56),(172,-1.39),(172.83,-1.07),(173.95,.04),(175,-.38),
        (176,.61),(184,.47),(187,.54),(189,-.15),(192,-2.48)])
    main*=.136/rms(main)
    def cosine(x):
        return .5-.5*np.cos(np.clip(x,0,1)*np.pi)
    # Silence at both frame boundaries also works as the breath between loops.
    main*=cosine(t/.092)[:,None]*cosine((191.975-t)/1.64)[:,None]
    peak=np.max(np.abs(main.reshape(frames,-1,2)),axis=(1,2))
    gain=np.minimum(1,.755/(1e-8+ndimage.maximum_filter1d(peak,11,mode='nearest')))
    fast=ndimage.gaussian_filter1d(gain,1.34,mode='nearest',truncate=2.5)
    slow=ndimage.gaussian_filter1d(gain,5.9,mode='nearest')
    ctl=np.minimum(fast,slow)
    main*=np.interp(t,np.arange(frames)*.01+.005,ctl)[:,None].astype('f')
    print('Peak',float(abs(main).max()),'RMS',float(rms(main)),'Minimum gain',float(ctl.min()))
    print('RMS by bar in dBFS',np.round(10*np.log10(1e-15+np.mean(main.reshape(-1,4*SR,2)**2,axis=(1,2))),1))
    return main

if __name__=='__main__':
    dry=np.zeros((N,2),dtype='f')
    hall=np.zeros_like(dry)
    for cue in (ashes,fortress,arches,cataract,flotilla,orrery,belfry,skylines,ravens,vigil,glass,gates,returning,lantern):
        print('Recording',cue.__name__,flush=True)
        cue()
    mix=master(dry,hall)
    args.output.parent.mkdir(exist_ok=True,parents=True)
    convert=[imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-f','f32le','-ar',str(SR),
             '-ac','2','-i','pipe:0','-af','aresample=48000:filter_size=96:cutoff=0.97']
    if args.wav:
        args.wav.parent.mkdir(exist_ok=True,parents=True)
        subprocess.run(convert+['-c:a','pcm_f32le',str(args.wav)],input=mix.tobytes(),check=True)
    codec=['-c:a','libmp3lame','-ar','48000','-b:a','256k','-write_xing','1',
           '-metadata','title=Requiem for the Ember Court · Threshold',str(args.output)]
    subprocess.run(convert+codec,input=mix.tobytes(),check=True)
    print(args.output)

