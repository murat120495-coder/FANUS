"""Fanus sayfasını bölümlerinden birleştirir, yazı tiplerini gömer ve uygulamanın içine kopyalar.
Kullanım: python3 derle.py  →  ../uygulama/app/fanus.html (tek dosya, çevrimdışı çalışır)"""
from pathlib import Path

kok = Path(__file__).resolve().parent
bolum = kok / 'bolum'
betikler = sorted(bolum.glob('*.js'))
govde = '\n'.join(p.read_text(encoding='utf-8').rstrip('\n') + '\n' for p in betikler)
html = (bolum / 'bas.html').read_text(encoding='utf-8') + "(() => {\n'use strict';\n\n" + govde + "})();\n</script>\n</body>\n</html>\n"
for yer, dosya in [('__FIGTREE_ORTA__', 'orta.b64'), ('__FIGTREE_KALIN__', 'kalin.b64'), ('__FONT_ITALIK__', 'italik.b64')]:
    assert html.count(yer) == 1, yer
    html = html.replace(yer, (kok / 'yazitipi' / dosya).read_text().strip())
hedef = kok.parent / 'uygulama' / 'app' / 'fanus.html'
hedef.parent.mkdir(parents=True, exist_ok=True)
hedef.write_text(html, encoding='utf-8')
print('bölümler:', ', '.join(p.name for p in betikler))
print(hedef, len(html.encode('utf-8')), 'bayt')
