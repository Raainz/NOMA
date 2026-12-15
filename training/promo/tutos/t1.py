import sys, os, json, subprocess, numpy as np, soundfile as sf
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(HERE,'..','reels')); import audio
W='/tmp/claude-0/s/135158390980/scratchpad/t1'; os.makedirs(W,exist_ok=True)
OUT=os.path.abspath(os.path.join(HERE,'..','out','tutos')); os.makedirs(OUT,exist_ok=True)
VO={'hook':"Un plan de course en deux minutes. Gratuit.",'s1':"Choisis ton objectif.",'s2':"Ton niveau, sans te juger.",'s3':"Ton rythme actuel.",'s4':"Une date de course, si tu en as une.",'s5':"Tes allures : tu peux passer.",'s6':"Ta santé d'abord, puis génère ton plan.",'res':"Ton plan, semaine par semaine, et en calendrier.",'end':"Plan indicatif, pas un avis médical. Lien en bio."}
clips={k:audio.say(v) for k,v in VO.items()}; sr=clips['hook'][1]
json.dump({k:len(a)/sr for k,(a,_) in clips.items()},open(f'{W}/dur.json','w'))
subprocess.run(['node',os.path.join(HERE,'t1.js'),f'{W}/dur.json',f'{W}/video.mp4',f'{W}/times.json'],check=True)
T=json.load(open(f'{W}/times.json')); total=T['total']
voice=np.zeros(int((total+1)*sr),dtype=np.float32)
for k,(a,_) in clips.items(): i=int((T[k]+0.15)*sr); voice[i:i+len(a)]+=a
voice/=np.abs(voice).max()*1.05; sf.write(f'{W}/voice.wav',voice,sr)
m,msr=audio.music(total+2,3); sf.write(f'{W}/music.wav',m,msr)
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{W}/video.mp4','-i',f'{W}/voice.wav','-i',f'{W}/music.wav','-filter_complex',
 f'[1:a]loudnorm=I=-16:TP=-1.5,asplit=2[v][vs];[2:a]volume=0.55[m];[m][vs]sidechaincompress=threshold=0.03:ratio=8:attack=30:release=500[md];[v][md]amix=inputs=2:duration=first:normalize=0,afade=t=out:st={total-1.5:.2f}:d=1.4,apad,alimiter=limit=0.89[a]',
 '-map','0:v','-map','[a]','-t',f'{total:.2f}','-c:v','copy','-c:a','aac','-b:a','160k',f'{OUT}/T1-generer-mon-plan.mp4'],check=True)
print('ok',round(total,1))
