import os,subprocess,json,re
os.chdir(os.sys.argv[1]); out={}
for f in sorted(os.listdir('img')):
    if not re.search(r'\.(jpe?g|png|webp|gif)$',f,re.I): continue
    o=subprocess.run(['sips','-g','pixelWidth','-g','pixelHeight','img/'+f],capture_output=True,text=True).stdout
    w=int(re.search(r'pixelWidth: (\d+)',o).group(1)); h=int(re.search(r'pixelHeight: (\d+)',o).group(1))
    out['img/'+f]=round(w/h,3)
open('ratios.js','w').write('// Generado: proporciones ancho/alto de img/ (regenerar al agregar imágenes)\nwindow.RATIOS = '+json.dumps(out)+';\n')
print(len(out))
