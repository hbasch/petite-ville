import numpy as np,sys
# images répétées : diff < 0.15 alors que la précédente ou la suivante bouge (> 0.3), même dans un mouvement lent
for f in sys.argv[1:]:
    d=np.load(f); h=[i+1 for i in range(1,len(d)-1) if d[i]<0.15 and min(d[i-1],d[i+1])>0.3 and d[i]<0.25*min(d[i-1],d[i+1])]
    print(f.split('/')[-1], 'images répétées :',len(h), [round(x/30,2) for x in h])
