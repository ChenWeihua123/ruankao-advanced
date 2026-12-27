from manualfull import *
from rdcompact import compact,check,tag as digest
import shutil,fitz
original=out/(name+'.pdf')
draft=Path('fulltests')/'major-full.pdf'
print('Compact print',compact(original,draft),original.stat().st_size,draft.stat().st_size,flush=True)
n=check(original,draft)
assert n==208
maxw=Path('fulltests')/'precomp.pdf'
shutil.copyfile(original,maxw)
shutil.copyfile(draft,original)
print('Verified',digest(original),n,original.stat().st_size,'bytes')
