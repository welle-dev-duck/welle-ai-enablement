"""Bundle the static Welle site into a single offline file."""
from pathlib import Path
import base64, json, re
root=Path(__file__).resolve().parent
def read(name):return (root/name).read_text(encoding="utf-8-sig")
def uri(name):
    f=root/name
    typ={'.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf'}[f.suffix]
    return "data:"+typ+";base64,"+base64.b64encode(f.read_bytes()).decode()
def dump(value):return json.dumps(value,ensure_ascii=False).replace('</','<\\/')
pages={}
for name in ['index','engineering','management','executive','automatizalas']:
    html=read(name+'.html')
    title=re.search('<title>(.*?)</title>',html)[1]
    content=html.split('<body class="')[1].split('</body>')[0]
    for asset in ('assets/Engineering-skills.zip',):
        content=content.replace(asset,'data:application/zip;base64,'+base64.b64encode((root/asset).read_bytes()).decode())
    cls,content=content.split('">',1)
    content=re.sub(r'\b(index|engineering|management|executive|automatizalas)\.html',r'?oldal=\1',content)
    pages[name]=[title,cls,content]
css=re.sub(r'assets/\w+.ttf',lambda m:uri(m[0]),read("style.css"))
assets={m:uri(m) for m in set(re.findall(r'assets/\w+\.(?:svg|webp)',str(pages)))}
licenses='\n'.join(read('assets/'+k+'-OFL.txt').replace('--','—') for k in ['albert','instrument'])
result=f"""<!doctype html>
<html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Welle</title><link rel="icon" href="{uri('assets/welle.svg')}"><style>{css}</style><!--{licenses}--></head>
<body><script>
(()=>{{
const pages={dump(pages)}, assets={dump(assets)};
const route=new URLSearchParams(location.search).get('oldal');
const [title,cls,content]=Object.hasOwn(pages,route)?pages[route]:pages.index;
document.title=title;
document.body.className=cls;
document.body.insertAdjacentHTML('afterbegin',content.replace(/assets\\/\\w+\\.(?:webp|svg)/g,src=>assets[src]));
}})();
</script><script>{read('page.js')}</script></body></html>"""
(root/'Welle.html').write_text(result,encoding="utf-8")
