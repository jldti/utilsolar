# Gera a narração da leitura guiada (voz neural pt-BR) a partir de perguntas.js.
# Uso: python -I -X utf8 gerar-audio.py <pasta-do-site> [voz]
# Saída: <site>/audio/*.mp3 + <site>/audio/manifest.json
import asyncio, json, re, subprocess, sys, pathlib
import edge_tts

SITE = pathlib.Path(sys.argv[1])
VOZ = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] else 'pt-BR-ThalitaMultilingualNeural'
OUT = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else SITE / 'audio'
OUT.mkdir(exist_ok=True)

js = (SITE / 'perguntas.js').read_text(encoding='utf-8')
B = json.loads(subprocess.check_output(
    ['node', '-e', 'global.window={};eval(require("fs").readFileSync(0,"utf8"));process.stdout.write(JSON.stringify(window.BRIEFING))'],
    input=js.encode('utf-8')).decode('utf-8'))

tag = lambda t: re.sub(r'<[^>]+>', '', t or '')
ord_ = ['primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta', 'sétima']

def lista(o):
    o = [x.replace('R$ ', '').replace(' a ', ' a ') for x in o]
    return o[0] if len(o) == 1 else ', '.join(o[:-1]) + ' ou ' + o[-1]

def dinheiro(t):
    # "R$ 61 a R$ 80" -> "61 a 80 reais" falado naturalmente
    t = re.sub(r'R\$ ?([\d.]+) a R\$ ?([\d.]+)', r'de \1 a \2 reais', t)
    t = re.sub(r'(Até|Acima de) R\$ ?([\d.]+)', r'\1 \2 reais', t)
    t = re.sub(r'R\$ ?([\d.]+)', r'\1 reais', t)
    return t

def fala_campo(f):
    p = [f['l'].rstrip('?.') + ('?' if f['l'].strip().endswith('?') else '.')]
    if f.get('req'): p.append('Essa é obrigatória.')
    if f.get('h') and not f['h'].startswith('Pode marcar mais de um'): p.append(f['h'].replace('Ex.:', 'Por exemplo:').replace('“', '').replace('”', ''))
    o = f.get('o')
    if o:
        o = [dinheiro(x) for x in o]
        if f['k'] == 'multi':
            p.append('Pode marcar quantas quiser: ' + (', '.join(o[:-1]) + ' e ' + o[-1] if len(o) > 1 else o[0]) + '.')
        elif len(o) == 1:
            p.append('Para seguir, toque em ' + o[0] + '.')
        else:
            p.append('As opções são: ' + ', '.join(o[:-1]) + ', ou ' + o[-1] + '.')
    else:
        p.append('É só tocar no campo e escrever.' if f['k'] != 'area' else 'Escreva com as suas palavras, do jeito que preferir.')
    return ' '.join(p)

etapas = [e for e in B['etapas'] if e.get('f')]
intro = B['intro']
roteiro = {
    'intro': f"Olá! Que bom ter você aqui. Eu vou ler este questionário com você. {intro['titulo']}. {intro['texto']} "
             f"São {len(etapas)} etapas curtas, leva uns doze minutos, e quase tudo é só tocar na opção. "
             "As respostas ficam salvas sozinhas neste aparelho. Vamos começar?",
}
for i, e in enumerate(etapas):
    fim = ' Esta é a última etapa.' if i == len(etapas) - 1 else ''
    roteiro[f'etapa-{i}'] = f"Etapa {i + 1}: {e['t']}. {tag(e['why'])}{fim}"
    for f in e['f']:
        roteiro['q-' + f['id']] = fala_campo(f)
roteiro['revisao'] = ('Pronto, chegamos à revisão. Confira as suas respostas com calma. Se quiser mudar alguma coisa, '
                      'toque em Editar, ao lado do bloco. Quando estiver tudo certo, toque no botão de enviar no fim da página.')
roteiro['enviado'] = 'Recebemos as suas respostas. Muito obrigado! A equipe Charge Plus vai analisar tudo e falar com você em breve.'

async def gerar():
    man = {}
    for k, t in roteiro.items():
        dst = OUT / f'{k}.mp3'
        await edge_tts.Communicate(t, VOZ, rate='-4%').save(str(dst))
        man[k] = {'src': f'audio/{k}.mp3', 'texto': t}
        print('ok', k, len(t))
    (OUT / 'manifest.json').write_text(json.dumps(man, ensure_ascii=False, indent=1), encoding='utf-8', newline='')

asyncio.run(gerar())
