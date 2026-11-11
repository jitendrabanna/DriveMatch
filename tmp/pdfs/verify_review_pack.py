from pathlib import Path
import re, json
import pdfplumber
from PIL import Image, ImageOps, ImageDraw
root=Path('D:/DriveMatch'); out=root/'output/pdf'; tmp=root/'tmp/pdfs'
files=sorted(out.glob('DriveMatch*20261105.pdf'))
issues=[]; summaries=[]
for f in files:
 with pdfplumber.open(f) as pdf:
  text='\n'.join(p.extract_text() or '' for p in pdf.pages)
  for n,page in enumerate(pdf.pages,1):
   for c in page.chars:
    if c['x0']<36 or c['x1']>page.width-35 or c['top']<15 or c['bottom']>page.height-18:
     issues.append({'file':f.name,'page':n,'kind':'outside_margin','text':c['text'],'bbox':[c['x0'],c['top'],c['x1'],c['bottom']]})
  if 'Test_Guide' in f.name:
   for n in range(1,41):
    if 'UAT'+str(n).zfill(2) not in text:issues.append({'kind':'missing_UAT','id':n})
   for n in range(1,41):
    if 'T'+str(n).zfill(2) not in text:issues.append({'kind':'missing_source_test','id':n})
  if any(x in text for x in ['Inoficia@123','Demo-7602','Demo-0e2b']):issues.append({'file':f.name,'kind':'credential_leak'})
  (tmp/(f.stem+'.txt')).write_text(text,encoding='utf-8')
  summaries.append({'file':f.name,'pages':len(pdf.pages),'chars':len(text)})
 images=sorted((tmp/'render').glob(f.stem+'-*.png'))
 for batch in range(0,len(images),6):
  sheet=Image.new('RGB',(996,952),'#dbe3eb'); draw=ImageDraw.Draw(sheet)
  for i,image in enumerate(images[batch:batch+6]):
   im=Image.open(image).convert('RGB'); im.thumbnail((316,447))
   x=(i%3)*332+8;y=(i//3)*476+21;sheet.paste(im,(x,y));draw.text((x,y-16),image.stem.split('-')[-1],fill='#163453')
  sheet.save(tmp/f'contact-{f.stem}-{batch//6+1}.png')
result={'pdfs':summaries,'issues':issues}
(out/'pdf-validation.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps(result,indent=2))
