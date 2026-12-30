"""Find phrases where the optional local ASR audit and the actual edit may disagree.
No remote service or data export. Use --clips to hear context. Do not edit from scores alone.
"""
from pathlib import Path
import re,json,wave,subprocess,os,argparse
os.chdir(Path(__file__).resolve().parents[1])
R=16000
def read(file):return json.loads(Path(file).read_text())
def differences(id):
 data=read(f'work/asr/mixed/{id}.json')
 for row in data['rows']:
  for i,j,k,m,a,b,x,y in row['diff']:
   stamps=row['ts']
   time=stamps[min(k,len(stamps)-1)]if stamps else row['t']
   end=stamps[m]if m<len(stamps)else row['end']
   priority='零一二三四五六七八九十百千万亿两几大小至少多减加乘除价负值分秒时天年日月对错仍否要不没别无超能总预等完先后才再仅只高低最量增率须必未可已甲乙丙第约名米元美角吨斤份工费权利责度及和或前每条本身与损益收罚倍子成差过早晚借并顺逆优劣数风险通路均次单'
   flag=2 if any(ch.isdigit()or ch in priority for ch in a+b) else 1
   if max(j-i,m-k)>1:flag=2
   if a+b=='儿' or (len(a)==len(b)==1 and x==y):flag=0
   yield dict(cut=row['idx'],section=row['c'],start=round(max(row['t']-.16,time-1.47),3),end=round(min(row['end']+.13,max(end+.93,time+1.5)),3),time=time,
     flag=flag,original=a,asr=b,before=row['target'][max(0,i-5):i],after=row['target'][j:j+5])
def inspect(id,args):
 pairs=list(differences(id));timer=0;spans=[]
 for j,p in enumerate(pairs):
  if p['flag']<args.level or (args.idx and j not in args.idx) or (args.cut and p['cut']not in args.cut):continue
  x,y=p['start'],p['end']
  if spans and spans[-1][1]>x:
   x=spans[-1][1]
   if x<y:
    spans[-1][1]=y;timer+=y-x
  else:
   spans.append([x,y]);timer+=(y-x)+.24
  print(f"{id[2:]} {j:02} {'·*!'[p['flag']]} {p['cut']} {p['time']:.1f} {p['before']}[{p['original']}→{p['asr']}]{p['after']}")
 if args.clips and spans:
  print(round(timer,2),'s')
  Path('work/listen').mkdir(exist_ok=True,parents=True)
  with wave.open('work/listen/'+id+'.wav','wb')as out:
   out.setparams((1,2,R,0,'NONE','not compressed'))
   for x,y in spans:
    out.writeframes(subprocess.check_output(['ffmpeg','-v','error','-nostdin','-threads','1','-filter_threads','1','-ss',str(x),'-i',f'public/mix/{id}.m4a','-t',str(y-x),'-ar',str(R),'-ac','1','-f','s16le','pipe:1']))
    out.writeframes(b'\0'*(2*round(R*.24)))
if __name__=='__main__':
 p=argparse.ArgumentParser()
 p.add_argument('ids',nargs='+')
 p.add_argument('--level',type=int,default=0)
 p.add_argument('--clips',action='store_true')
 p.add_argument('--idx',type=int,nargs='+')
 p.add_argument('--cut',type=int,nargs='+')
 args=p.parse_args()
 for id in args.ids:inspect(id if not id.isdigit() else f'Ch{int(id):02}',args)
