"""Build the self-contained viewer. Python 3.9+, standard library only."""
from pathlib import Path
from argparse import ArgumentParser
from base64 import b64encode
import json,re
from urllib.parse import urlsplit

def uri(p):
    kind={'.png':'image/png','.webp':'image/webp','.pdf':'application/pdf','.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','.zip':'application/zip'}[p.suffix.lower()]
    return 'data:'+kind+';base64,'+b64encode(p.read_bytes()).decode('ascii')

def board_images(d):
    # WebGL cannot upload textures from local file URLs in Chromium.
    return 'window.boardURL="'+uri(d/'top.png')+'";window.boardBackURL="'+uri(d/'bottom.png')+'";'

def build(d,output,home=''):
    if home and urlsplit(home).scheme not in ('http','https'):
        raise ValueError('请填写以 http 或 https 开头的发布网址')
    def read(n):return (d/n).read_text('utf-8')
    text=read('index.html')
    text=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+read(m[1])+'</style>',text)
    def js(m):
        if m[1]=='board-images.js':return '<script>'+board_images(d)+'</script>'
        return '<script>\n'+read(m[1]).replace('</script','<\\/script')+'\n</script>'
    text=re.sub(r'<script src="([^"]+)"></script>',js,text)
    text=text.replace('window.boardURL="top.png";window.boardBackURL="bottom.png"','window.boardURL="'+uri(d/'top.png')+'";window.boardBackURL="'+uri(d/'bottom.png')+'"')
    assets={'XQDocs':{p.stem:uri(p) for p in sorted((d/'files').glob('*')) if p.is_file() and p.suffix in ('.pdf','.png','.zip','.xlsx')},
            'previewImages':{p.stem:uri(p) for p in d.glob('*.webp')},'offlineHome':home}
    data=json.dumps(assets,separators=(',',':')).replace('<',r'\u003c')
    text=text.replace('</head>','<script>Object.assign(window,'+data+')</script>\n</head>')
    permissions='\n\n'.join(read(p.name) for p in sorted(d.glob('*.LICENSE.txt')))
    text=text.replace('</body>','<!--\n'+permissions.replace('-->','-- >')+'\n--></body>')
    assert '<script src=' not in text and '<link rel="stylesheet"' not in text
    output.write_text(text,encoding='utf8')
    print(output,output.stat().st_size)
if __name__=='__main__':
    a=ArgumentParser(description='把 Ywent2 网站连同资料下载打包成单文件')
    a.add_argument('--home',default='',help='离线版二维码对应的站点首页，建议以斜杠结尾')
    a.add_argument('--src',type=Path,default=Path(__file__).resolve().parent)
    a.add_argument('--output',type=Path,default=Path('Ywent2_离线版.html'))
    args=a.parse_args()
    build(args.src,args.output,args.home)

