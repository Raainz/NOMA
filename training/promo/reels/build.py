"""Usage: python3 build.py [id-prefix ...]  -> promo/out/guides/<id>.mp4 (voix off + musique, 1080x1920)"""
import sys, os, json, hashlib, subprocess, numpy as np, soundfile as sf, sherpa_onnx
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.abspath(os.path.join(HERE,'..','out','guides')); W=os.environ.get('WORK','/tmp/claude-0/s/135158390980/scratchpad/reels-work')
MODEL=os.environ.get('TTS_DIR','/tmp/claude-0/s/135158390980/scratchpad/tts/vits-piper-fr_FR-siwis-medium')
os.makedirs(OUT,exist_ok=True); os.makedirs(W,exist_ok=True)
cfg=sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{MODEL}/fr_FR-siwis-medium.onnx",tokens=f"{MODEL}/tokens.txt",data_dir=f"{MODEL}/espeak-ng-data"),num_threads=4))
tts=sherpa_onnx.OfflineTts(cfg)
def say(txt):
    a=tts.generate(txt,sid=0,speed=0.95); return np.array(a.samples,dtype=np.float32),a.sample_rate
def music(seconds,shift,sr=44100):
    n=int(seconds*sr); t=np.arange(n)/sr; out=np.zeros(n)
    f=lambda m:440*2**((m-69+shift)/12)
    chords=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,66]]  # Am7 Fmaj7 Cmaj G
    for ci in range(int(seconds/8)+2):
        s=ci*8; ch=chords[ci%4]
        for k,m in enumerate(ch):
            for det in (-.4,.4):
                fr=f(m-12)+det; seg=(t>=s)&(t<s+8.5); tt=t[seg]-s
                env=np.minimum(1,tt/2.0)*np.minimum(1,(8.5-tt)/2.0)
                out[seg]+=env*(np.sin(2*np.pi*fr*tt+t[seg]*0)+.25*np.sin(4*np.pi*fr*tt))*0.05
        for j in range(16):  # arpège doux
            ts=s+j*.5; seg=(t>=ts)&(t<ts+1.6); tt=t[seg]-ts; m=ch[(j*3)%4]+12
            out[seg]+=np.exp(-tt*3.2)*np.sin(2*np.pi*f(m)*tt)*0.045*(0.6+0.4*np.sin(j))
    out/=max(1e-6,np.abs(out).max()); return (out*0.9).astype(np.float32),sr
reels=json.load(open(os.path.join(HERE,'reels.json')))
sel=sys.argv[1:]
for ri,r in enumerate(reels):
    if sel and not any(r['id'].startswith(s) for s in sel): continue
    rid=r['id']; print('==',rid,flush=True)
    sr=22050; vo=[]; scenes=[]; t=0.0
    for s in r['scenes']+[{'outro':1,'vo':f"Le guide complet est dans WikiRun. Lien en bio."}]:
        a,sr=say(s['vo']); d=0.45+len(a)/sr+0.75; d=max(d,3.6)
        scenes.append({**s,'start':t,'dur':d,'voAt':t+0.45}); vo.append((t+0.45,a)); t+=d
    total=t+0.3
    voice=np.zeros(int(total*sr)+sr,dtype=np.float32)
    for at,a in vo: i=int(at*sr); voice[i:i+len(a)]+=a
    voice/=max(1e-6,np.abs(voice).max())*1.05
    sf.write(f'{W}/{rid}.voice.wav',voice,sr)
    m,msr=music(total+2,[0,2,-2,3][ri%4]); sf.write(f'{W}/{rid}.music.wav',m,msr)
    tl={'name':r['name'],'sub':r['sub'],'warn':r['warn'],'total':total,'scenes':scenes}
    json.dump(tl,open(f'{W}/{rid}.json','w'),ensure_ascii=False)
    webm=f'{W}/{rid}.webm'
    if os.path.exists(webm): os.remove(webm)
    subprocess.run(['node',os.path.join(HERE,'record.js'),f'{W}/{rid}.json',webm],check=True)
    off=float(open(webm+'.offset').read())+0.05
    fo=total-1.5
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{off:.2f}','-i',webm,'-i',f'{W}/{rid}.voice.wav','-i',f'{W}/{rid}.music.wav','-filter_complex',
      f'[1:a]loudnorm=I=-16:TP=-1.5,asplit=2[v][vs];[2:a]volume=0.55[m];[m][vs]sidechaincompress=threshold=0.03:ratio=8:attack=30:release=500[md];[v][md]amix=inputs=2:duration=first:normalize=0,afade=t=out:st={fo:.2f}:d=1.4,apad,alimiter=limit=0.89[a]',
      '-map','0:v','-map','[a]','-t',f'{total:.2f}','-c:v','libx264','-pix_fmt','yuv420p','-r','30','-crf','20','-c:a','aac','-b:a','160k',f'{OUT}/{rid}.mp4'],check=True)
    print('ok',rid,round(total,1),'s',flush=True)
