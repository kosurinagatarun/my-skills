import sys, glob, os, re, subprocess, shutil
from PIL import Image, ImageDraw, ImageFont
build='/root/askvi-private/marketing/videos/reel-deadlines/build'
F='/root/.claude/skills/askvi-video-v3/engine/assets/fonts/DMSans-%d.ttf'
frames=[(2.4,"Hook","Title and captions pop in"),(4.98,"The cost","Zoom in, shake on 'fines'"),(7.8,"Missed deadline","Big words above the model"),
 (8.17,"Ribbon transition","Your ribbon sweeps across"),(12.2,"What to renew","3 cards fly in"),(14.15,"Tax and VAT","2 more cards fly in"),
 (16.3,"So much to track","Words above the model"),(21.9,"Many providers","Badge pops"),
 (22.75,"iPhone reveal: back","Close on the cameras, pulls out"),(23.1,"iPhone reveal: turn","It rotates, side edge shows"),
 (24.24,"iPhone reveal: screen","Lands facing you"),(25.55,"3 iPhones arrive","Spinning up one by one"),
 (29.3,"One place","3 iPhones turn gently"),(35.0,"Free","FREE pops, flash"),
 (35.87,"iPhone flies in","Back first, then flips to screen"),(37.45,"Typing","Details type in as it tilts"),
 (37.64,"Spin to next screen","Screen changes mid-spin"),(38.7,"Documents","Tap Upload, bar fills, scroll"),
 (39.72,"Expiry dates","Dates light up and scroll"),(40.5,"Spin to reminders","Full turn"),
 (42.9,"Reminders","Switch on, email alert drops"),(47.3,"Books: accounting","iPhone swings and scrolls"),
 (49.2,"Books: payroll","Swings again to payroll"),(53.1,"Grow","Words above the model"),(58.6,"End card","Logo, button, askvi.ae")]
ix=build+'/index.html'; page=open(ix).read()
if 'stills-only' not in page: open(ix,'w').write(page.replace('</head>','<style id="stills-only">.cap, .cap * { filter: none !important; }</style></head>'))
shutil.rmtree(build+'/.hyperframes/artifacts/snapshots', ignore_errors=True)
subprocess.run(['nice','-n','10','timeout','560','npx','hyperframes@0.10.30','snapshot','--at',','.join(str(f[0]) for f in frames)],cwd=build,check=True,capture_output=True)
shots=sorted(glob.glob(build+'/.hyperframes/artifacts/snapshots/*/frame-*.png'), key=lambda p:int(re.search(r'frame-(\d+)',p).group(1)))
W,H,CAP,G,TOP=360,640,92,18,96
pages=3
for page in range(pages):
    count=min(10,len(frames)-page*10); nrows=(count+4)//5
    sheet=Image.new('RGB',(5*W+6*G, TOP+nrows*(H+CAP+G)+G),'#FFFFFF'); d=ImageDraw.Draw(sheet)
    d.text((G,24),f"AskVi reel · Missed a deadline? · Final storyboard {page+1} of {pages}",font=ImageFont.truetype(F%700,38),fill='#0F172A')
    for i in range(count):
        n=page*10+i; t,name,move=frames[n]
        x=G+(i%5)*(W+G); y=TOP+(i//5)*(H+CAP+G)
        sheet.paste(Image.open(shots[n]).convert('RGB').resize((W,H),Image.LANCZOS),(x,y))
        d.rectangle([x,y,x+W-1,y+H-1],outline='#CBD5E1',width=2)
        d.text((x,y+H+10),f"{n+1}. {name}  ·  0:{int(t):02d}",font=ImageFont.truetype(F%700,25),fill='#2563EB')
        d.text((x,y+H+48),move,font=ImageFont.truetype(F%500,22),fill='#475569')
    sheet.save(f'/root/askvi-private/marketing/videos/reel-deadlines/storyboard-{page+1}.jpg',quality=90)
print(len(shots), len(frames))
