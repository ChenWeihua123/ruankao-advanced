from teaching import *
if __name__=='__main__':
 n=list(map(int,sys.argv[1:]))
 ks=[k for k in keysfor(n) if k.startswith('z2')]
 label='zz'+str(n[0])
 process(ks,label)
 freeze(n)

