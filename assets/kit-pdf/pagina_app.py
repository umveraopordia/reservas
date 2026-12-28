"""Páginas "O app da sua viagem" do orçamento em PDF · Um Verão por Dia (28/12/2026, pedido da Nat).
Substituem a antiga "A página da sua viagem". Usadas pelos geradores de África do Sul, Maldivas e Maldivas com classes.
Cópia oficial: repositório umveraopordia/reservas, assets/kit-pdf/ (este arquivo e as imagens app-*).
Colocar este arquivo ao lado do gerador e as imagens app-* dentro de img/.
paginas_app("africa-do-sul" ou "maldivas", solo=False) devolve [(id, html), (id, html)]: a 1ª página mostra o app; a 2ª, os detalhes.
Só imagens de exemplo: sem botão e sem link para o app (Nat, 28/12/2026)."""
import os
NOME = {"africa-do-sul": "África 26|27", "maldivas": "Maldivas 27"}   # nome embaixo do ícone (Nat, 28/12/2026)
NOTA = '<div style="position:absolute;right:44px;bottom:30px;font-size:22px;opacity:.8;z-index:6">Imagens de uma viagem de exemplo.</div>'
EXTRA = {"africa-do-sul": "Vouchers e bilhetes", "maldivas": "Traslados"}

def paginas_app(destino, solo=False):
    faltam = [a for a in ["app-icone.png"] + [f"app-{destino}-{n}.jpg" for n in ("tela", "voos", "hospedagem", "roteiro", "extra")]
              if not os.path.exists(os.path.join("img", a))]
    if faltam: print("⚠️  FALTAM em img/ (repositório reservas, assets/kit-pdf/):", ", ".join(faltam))
    ponto = lambda t, x: (f'<div style="margin-top:32px"><div class="serif" style="font-size:42px;color:var(--amarelo);line-height:1.05">{t}</div>'
                          f'<div style="font-size:26px;line-height:1.34;margin-top:6px">{x}</div></div>')
    p1 = ('<div class="z" style="padding:56px 48px 0"><div class="eyb">Depois da reserva</div>'
          '<h2 class="title" style="font-size:74px;margin:8px 150px 0 0;white-space:nowrap">O app da sua viagem</h2>'
          f'<div style="font-size:28px;line-height:1.36;margin:16px 110px 0 0">{"Você recebe" if solo else "Vocês recebem"} um app só da viagem, com tudo organizado no celular.</div>'
          '<div style="display:flex;gap:38px;margin-top:28px;align-items:flex-start">'
          '<div style="flex:none;width:344px;background:#121412;border:2px solid #6b716c;border-radius:50px;padding:12px">'
          f'<img src="img/app-{destino}-tela.jpg" style="display:block;width:100%;border-radius:38px"></div>'
          '<div style="flex:1;padding-top:6px"><div style="display:flex;align-items:center;gap:18px">'
          f'<div style="flex:none;width:136px;text-align:center"><img src="img/app-icone.png" style="width:112px;height:112px;border-radius:26px;display:block;margin:0 auto"><div style="font-size:23px;font-weight:500;line-height:1.2;margin-top:8px;white-space:nowrap">{NOME[destino]}</div></div>'
          '<div style="font-size:27px;font-weight:600;line-height:1.25">Um ícone na tela do celular</div></div>'
          + ponto("Tudo à mão", "Voos, hotéis, traslados, roteiro dia a dia e vouchers.")
          + ponto("Até sem internet", "Depois de aberto uma vez, dá para consultar a viagem sem sinal.")
          + ponto("Sempre atualizado", "Se um horário muda, a gente atualiza o app.")
          + '</div></div>'
          '</div>' + NOTA)
    foto = lambda n, t: (f'<div style="margin-bottom:16px"><div style="font-size:27px;font-weight:700;margin-bottom:9px">{t}</div>'
                         f'<div style="background:#363C38;border:2px solid #6b716c;border-radius:20px;padding:11px"><img src="img/app-{destino}-{n}.jpg" style="display:block;width:100%;border-radius:10px"></div></div>')
    p2 = ('<div class="z" style="padding:50px 44px 0"><div class="eyb">Por dentro do app</div>'
          '<h2 class="title" style="font-size:70px;margin:8px 150px 16px 0;white-space:nowrap">Cada detalhe à mão</h2>'
          '<div style="display:flex;gap:26px;align-items:flex-start"><div style="flex:1;min-width:0">'
          + foto("voos", "Voos") + foto("roteiro", "Roteiro dia a dia") + '</div><div style="flex:1;min-width:0">'
          + foto("hospedagem", "Hospedagens") + foto("extra", EXTRA[destino]) + '</div></div></div>'
          + NOTA)
    return [("reserva", p1), ("app-detalhes", p2)]
