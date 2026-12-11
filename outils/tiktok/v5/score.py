# Score de fluidité : sur les passages où l'image bouge (médiane locale > 0.8),
# compte les images figées (diff < 15 % de la médiane locale) et les sauts (> 1.8x).
import numpy as np,sys
def score(d):
    hold=jump=mov=0
    for i in range(len(d)):
        m=np.median(d[max(0,i-7):i+8])
        if m>0.8:
            mov+=1
            if d[i]<0.15*m: hold+=1
            elif d[i]>1.8*m: jump+=1
    return mov,hold,jump
for f in sys.argv[1:]:
    mov,h,j=score(np.load(f)); print(f'{f}: images en mouvement {mov}, figées {h}, sauts {j}')
