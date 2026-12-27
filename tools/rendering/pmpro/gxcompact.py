from manualenglish import *
from rdcompact import compact,check,tag as digest
import shutil,fitz
original=out/(name+'.pdf')
draft=Path('terms')/'major-reading.pdf'
print('Compact print',compact(original,draft),original.stat().st_size,draft.stat().st_size,flush=True)
n=check(original,draft)
assert n==121
maxw=Path('terms')/'precomp.pdf'
shutil.copyfile(original,maxw)
shutil.copyfile(draft,original)
print('Verified',digest(original),n,original.stat().st_size,'bytes')
