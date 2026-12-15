"""Excerpt timing and mix checks. Python 3.9+, NumPy, FFmpeg, ffprobe."""
import argparse, json, math, subprocess as sp
from fractions import Fraction
from pathlib import Path
import numpy as np

RATE = 16000

def capture(*cmd):
    return sp.check_output(list(map(str,cmd)))

def pcm(path, start, length):
    raw = capture('ffmpeg','-v','error','-xerror','-ss',start,'-i',path,
                  '-t',length,'-map','0:a:0','-ar',RATE,'-ac',1,'-f','f32le','-')
    return np.frombuffer(raw,dtype='<f4')

def probe(path):
    info=json.loads(capture('ffprobe','-v','error','-show_streams','-of','json',path))
    return next(s for s in info['streams'] if s['codec_type']=='video' and not s['disposition']['attached_pic'])

def attacks(x):
    # Positive changes of the short-time spectrum. These are candidates, not a beat grid.
    if len(x)<800: return []
    frames=np.lib.stride_tricks.sliding_window_view(x,512)[::80]
    spec=np.abs(np.fft.rfft(frames*np.hanning(512),axis=1))
    flux=np.maximum(0,np.diff(np.log1p(spec),axis=0)).sum(axis=1)
    peaks=[]
    threshold=max(np.percentile(flux,75),1e-4)
    for i in np.argsort(-flux):
        if flux[i]<=threshold: break
        if all(abs(i-j)>=16 for j in peaks): peaks.append(int(i))
    return [round((i*80+296)/RATE,4) for i in sorted(peaks)]

def check_audio(x,y,fps):
    # Compare decoded samples in several separated windows. Quiet windows carry no sync evidence.
    report=[]
    width=min(int(.64*RATE),len(x),len(y))
    for i in np.unique(np.linspace(0,min(len(x),len(y))-width,7,dtype=int)):
        a,b=x[i:i+width],y[i:i+width]
        if np.std(a)<1e-5:
            if np.std(b)>1e-3: raise ValueError('Unexpected non-silent audio')
            continue
        cross=np.fft.rfft(b,2*width)*np.fft.rfft(a,2*width).conj()
        lag=int(np.argmax(np.fft.irfft(cross,2*width)))
        if lag>width: lag-=2*width
        similarity=float(np.dot(a,b)/max(1e-12,np.linalg.norm(a)*np.linalg.norm(b)))
        report.append(dict(t=round(i/RATE,3),lag_ms=round(lag*1000/RATE,3),similarity=round(similarity,5)))
    return report, bool(report) and all(abs(r['lag_ms'])<500/fps and r['similarity']>.90 for r in report)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('audio',type=Path)
    p.add_argument('--start',default='0')
    p.add_argument('--end',required=True)
    p.add_argument('--fps',default='30')
    p.add_argument('--cues',type=Path,help='JSON array of [absolute seconds, shot name]')
    p.add_argument('--video',type=Path,help='Check a finished excerpt, starting at local time zero')
    p.add_argument('--mix',type=Path,help='Picture track beginning at excerpt start')
    p.add_argument('--out',type=Path)
    a=p.parse_args()
    start,end,fps=map(Fraction,(a.start,a.end,a.fps))
    if not 0<=start<end or fps<=0: p.error('Require 0 <= start < end and fps > 0')
    if bool(a.mix)!=bool(a.out) or (a.mix and a.video): p.error('Use --mix and --out together, or --video')
    n=math.ceil((end-start)*fps)
    sec=float(end-start)
    source=pcm(a.audio,float(start),sec)
    if len(source)<max(1,(sec-.01)*RATE): p.error('Source is shorter than requested range')
    plan=dict(start=float(start),end=float(end),fps=str(fps),frames=n)
    cues=[]
    if a.cues:
        prev=-1
        for t,title in json.loads(a.cues.read_text(encoding='utf-8')):
            t=Fraction(str(t))
            if not start<=t<end: continue
            f=math.floor((t-start)*fps+Fraction(1,2))
            if f<=prev or f>=n: p.error('Shot boundary overlaps or falls outside excerpt: '+title)
            cues.append(dict(time=float(t),frame=f,shot=title))
            prev=f
        if not cues or cues[0]['frame']!=0: p.error('Include the active shot at excerpt start')
        for i,row in enumerate(cues):
            row['hold_frames']=(cues[i+1]['frame'] if i+1<len(cues) else n)-row['frame']
    plan['shots']=cues
    if a.mix:
        v=probe(a.mix)
        if Fraction(v['r_frame_rate'])!=fps or int(v.get('nb_frames') or n)<n:
            p.error('Check picture frame rate and length before muxing')
        # Input video already begins on the requested shot. Seek only the song.
        sp.run(['ffmpeg','-v','error','-n','-xerror','-i',str(a.mix),'-ss',str(float(start)),
                '-t',str(sec),'-i',str(a.audio),'-map','0:v:0','-map','1:a:0','-map_metadata','-1',
                '-vf',f'trim=end_frame={n},setpts=N/(({fps})*TB)','-r',str(fps),'-c:v','libx264',
                '-pix_fmt','yuv420p','-crf','16','-c:a','aac','-b:a','224k','-movflags','+faststart',str(a.out)],check=True)
        a.video=a.out
    ok=True
    if a.video:
        v=probe(a.video)
        y=pcm(a.video,0,sec+.2)
        report,ok=check_audio(source,y,float(fps))
        plan.update(size=[v['width'],v['height']],actual_frames=int(v['nb_frames']),
                    audio_windows=report,decoded_audio_seconds=round(len(y)/RATE,4))
        ok=ok and int(v['nb_frames'])==n and Fraction(v['r_frame_rate'])==fps and abs(len(y)/RATE-sec)<.04
        plan['technical_check']=bool(ok)
    else:
        plan['attack_candidates_seconds_from_start']=attacks(source)
    print(json.dumps(plan,ensure_ascii=False,indent=2))
    if not ok: raise SystemExit('Check frame count, rate, audio length or alignment. Silence alone is inconclusive.')

if __name__=='__main__': main()
