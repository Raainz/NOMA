import os, numpy as np, sherpa_onnx
MODEL=os.environ.get('TTS_DIR','/tmp/claude-0/s/135158390980/scratchpad/tts/vits-piper-fr_FR-siwis-medium')
_t=None
def say(txt,speed=0.95):
    global _t
    if _t is None:
        c=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{MODEL}/fr_FR-siwis-medium.onnx",tokens=f"{MODEL}/tokens.txt",data_dir=f"{MODEL}/espeak-ng-data"),num_threads=4))
        _t=sherpa_onnx.OfflineTts(c)
    a=_t.generate(txt,sid=0,speed=speed); return np.array(a.samples,dtype=np.float32),a.sample_rate
def music(seconds,shift=0,sr=44100):
    n=int(seconds*sr); t=np.arange(n)/sr; out=np.zeros(n)
    f=lambda m:440*2**((m-69+shift)/12)
    chords=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,66]]
    for ci in range(int(seconds/8)+2):
        s=ci*8; ch=chords[ci%4]
        for m in ch:
            for det in (-.4,.4):
                fr=f(m-12)+det; seg=(t>=s)&(t<s+8.5); tt=t[seg]-s
                env=np.minimum(1,tt/2.0)*np.minimum(1,(8.5-tt)/2.0)
                out[seg]+=env*(np.sin(2*np.pi*fr*tt)+.25*np.sin(4*np.pi*fr*tt))*0.05
        for j in range(16):
            ts=s+j*.5; seg=(t>=ts)&(t<ts+1.6); tt=t[seg]-ts; m=ch[(j*3)%4]+12
            out[seg]+=np.exp(-tt*3.2)*np.sin(2*np.pi*f(m)*tt)*0.045*(0.6+0.4*np.sin(j))
    out/=max(1e-6,np.abs(out).max()); return (out*0.9).astype(np.float32),sr
