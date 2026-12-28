# Refaz as imagens app-* do PDF quando as páginas de exemplo mudarem de visual. Usa Playwright e Pillow; rodar com o repositório em /home/claude/reservas.
import subprocess,time,sys,os
from playwright.sync_api import sync_playwright as P
from PIL import Image
os.chdir('/home/claude/reservas'); OUT='assets/kit-pdf/'
s=subprocess.Popen(['python3','-m','http.server','8794'],stdout=-3,stderr=-3);time.sleep(1)
HIDE=".app-card,.app-off{display:none!important}"
CFG={'africa-do-sul':('exemplo-ana-pedro','2026-08-29T12:00:00',{
  'hospedagem':'#hotels .hotel >> nth=0','voos':'#voos .gcard >> nth=1','roteiro':'#roteiro .chapter >> nth=0','extra':'#documentos'}),
 'maldivas':('exemplo-maldivas','2027-02-20T12:00:00',{
  'hospedagem':'#hotels .hotel >> nth=0','voos':'#voos .cards','roteiro':'#roteiro .chapter >> nth=0','extra':'#traslados .cards'})}
# Só nas imagens: a viagem de exemplo passa de 15-24/10/2026 para 28/12/2026-06/01/2027 (nome do ícone: África 26|27)
DATAS='''()=>{const M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],S=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const n=d=>new Date(2026,9,+d+74),p=x=>String(x).padStart(2,'0');
document.querySelectorAll('.gcard .date').forEach(e=>{const m=e.firstChild.data.match(/(\\d+) out/);if(m){const d=n(m[1]);e.firstChild.data=d.getDate()+' '+M[d.getMonth()];e.querySelector('small').textContent=S[d.getDay()]}});
const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const t=w.currentNode;if(t.parentNode.tagName=='SCRIPT')continue;
t.data=t.data.replace('15 a 24 de outubro de 2026','28 de dezembro a 6 de janeiro').replace(/^(\\d+) out$/,(_,d)=>n(d).getDate()+' '+M[n(d).getMonth()]).replace(/(\\d\\d)\\/10/g,(_,d)=>p(n(d).getDate())+'/'+p(n(d).getMonth()+1))}}'''.replace('\\\\','\\')
try:
  with P() as p:
    b=p.chromium.launch()
    for k,(d,now,sel) in CFG.items():
        for w,h,sc in((390,844,3),(300,1500,4)):
            c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=sc,service_workers='block');g=c.new_page();g.clock.set_fixed_time(now)
            g.goto(f'http://localhost:8794/{d}/');g.add_style_tag(content=HIDE);g.evaluate("()=>{for(const q of ['#voos','#roteiro','#documentos']){const r=document.querySelector(q);if(!r)continue;const w=document.createTreeWalker(r,4);while(w.nextNode())w.currentNode.data=w.currentNode.data.replaceAll('Hoedspruit','Kruger')}}");k=='africa-do-sul' and g.evaluate(DATAS);g.evaluate('document.fonts.ready');g.wait_for_timeout(500)
            if w==390: g.screenshot(path=f'/tmp/{k}-tela.png');Image.open(f'/tmp/{k}-tela.png').convert('RGB').save(OUT+f'app-{k}-tela.jpg',quality=88);continue
            for n,q in sel.items():
                g.locator(q).screenshot(path=f'/tmp/{k}-{n}.png');print(k,n,Image.open(f'/tmp/{k}-{n}.png').size)
finally: s.kill()
W=1040;f=W/290
CUT={'africa-do-sul':{'hospedagem':(0,427),'voos':(0,247),'roteiro':(0,372),'extra':(99,319)},
     'maldivas':{'hospedagem':(0,369),'voos':(0,225),'roteiro':(0,372),'extra':(0,237)}}
for k,v in CUT.items():
    for n,(a,b) in v.items():
        i=Image.open(f'/tmp/{k}-{n}.png').convert('RGB').crop((0,round(a*f),W,round(b*f)));i.resize((780,round(i.height*.75)),Image.LANCZOS).save(OUT+f'app-{k}-{n}.jpg',quality=88)
Image.open('assets/app/icone-maskable-512.png').save(OUT+'app-icone.png')
