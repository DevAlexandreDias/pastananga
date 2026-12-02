import sys
from PIL import Image
arqs=sys.argv[2:]; ims=[Image.open(a) for a in arqs]
col=int(sys.argv[1]); w=max(i.width for i in ims); h=max(i.height for i in ims)
linhas=(len(ims)+col-1)//col
c=Image.new('RGB',(col*w+(col-1)*12,linhas*h+(linhas-1)*12),'#ff00ff')
for k,i in enumerate(ims): c.paste(i,((k%col)*(w+12),(k//col)*(h+12)))
c.save('e2e/screens/grade.png'); print(c.size)
