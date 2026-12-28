from teaching import *
def batch(a,b):
 data=read('source/advanced.json')
 y=data[a:b]; keys=[r['id']for r in y if Path('takes',r['id']+'.wav').exists()]
 process(keys,'ad'+str(a))
 f=loadif('manual.json')
 specs=loadif('adv-recipe.json')
 for k in keys:specs[k]=f.get(k,best(k)[0])
 write('adv-recipe.json',specs)
if __name__=='__main__':batch(*map(int,sys.argv[1:]))
