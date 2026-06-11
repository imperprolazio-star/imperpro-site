"""
Script di download immagini per ImperPro - Sito Impermeabilizzazioni Lazio
Scarica immagini reali da Unsplash e usa picsum come fallback.
"""
import requests
import os

ASSETS_DIR = os.path.dirname(os.path.abspath(__file__))
PICSUM_BASE = "https://picsum.photos/seed/{seed}/1024/768"

# Mappa: nome_file -> url_primario
# URL scelti semanticamente per il contesto impermeabilizzazioni
images = {
    # Prodotti
    # resina liquida su terrazzo, finitura grigia
    "prod-sikalastic612.jpg": "https://images.unsplash.com/photo-1591645321243-3adc1e75cfdc?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # manto bianco riflettente su tetto piano
    "prod-sikalastic520.jpg": "https://images.unsplash.com/photo-1640476750068-72c645e653cd?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # maltatura cementizia (construction/concrete)
    "prod-sikalastic1k.jpg": "https://images.unsplash.com/photo-1583517190311-846a7653d8be?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # pasta bituminosa nera su balcone
    "prod-unolastic.jpg": "https://images.unsplash.com/photo-1550309445-f37cdbe890fb?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # membrana poliuretanica su copertura esposta
    "prod-purlastic.jpg": "https://images.unsplash.com/photo-1579116316943-8c5b40fa63f0?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # sistema bicomponente resinoso con tessuto
    "prod-betonguaina.jpg": "https://images.unsplash.com/photo-1550339370-370b872c5c2a?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # malta osmotica su pareti interrate
    "prod-osmocem.jpg": "https://images.unsplash.com/photo-1573345173719-5fbd4783d3c8?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # rivestimento bituminoso scuro su fondazioni
    "prod-unobit.jpg": "https://images.unsplash.com/photo-1504307651254-35680f356dfd?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # poliurea a spruzzo su tetto industriale
    "prod-poliurea.jpg": "https://images.unsplash.com/photo-1637035640168-ff7dad2852f8?fm=jpg&q=80&w=1200&auto=format&fit=crop",

    # Progetti portfolio
    # terrazzo moderno con resina grigia (residenziale)
    "proj-terrazzo-resina.jpg": "https://images.unsplash.com/photo-1524549207884-e7d1130ae2f3?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # copertura capannone industriale
    "proj-capannone.jpg": "https://images.unsplash.com/photo-1484265500982-34aebf76c655?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # cantina o locale interrato (risanamento/controspinta)
    "proj-cantina.jpg": "https://images.unsplash.com/photo-1616577711667-3da65b20c36a?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # fondazioni in calcestruzzo armato
    "proj-fondazioni.jpg": "https://images.unsplash.com/photo-1565626424178-c699f6601afd?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # balconi di un palazzo condominiale
    "proj-balconi-cond.jpg": "https://images.unsplash.com/photo-1469022563428-aa04fef9f5a2?fm=jpg&q=80&w=1200&auto=format&fit=crop",
    # tetto piano industriale con trattamento bianco/grigio
    "proj-tetto-poliurea.jpg": "https://images.unsplash.com/photo-1686858230933-430406195ea9?fm=jpg&q=80&w=1200&auto=format&fit=crop",
}

# Seed picsum per fallback (101..115 in ordine)
picsum_seeds = list(range(101, 116))

def download_image(name, url, seed):
    filepath = os.path.join(ASSETS_DIR, name)
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
    }
    used_fallback = False
    source_url = url

    try:
        resp = requests.get(url, headers=headers, timeout=30, allow_redirects=True)
        resp.raise_for_status()
        data = resp.content
        if len(data) < 20 * 1024:
            raise ValueError(f"File troppo piccolo: {len(data)} bytes")
    except Exception as e:
        print(f"  [WARN] URL primario fallito per {name}: {e}")
        fallback_url = PICSUM_BASE.format(seed=seed)
        source_url = fallback_url
        used_fallback = True
        try:
            resp = requests.get(fallback_url, headers=headers, timeout=30, allow_redirects=True)
            resp.raise_for_status()
            data = resp.content
        except Exception as e2:
            print(f"  [ERROR] Anche fallback picsum fallito per {name}: {e2}")
            return False, None, True

    with open(filepath, "wb") as f:
        f.write(data)

    size_kb = len(data) / 1024
    return True, source_url, used_fallback, size_kb

print("=" * 60)
print("Download immagini ImperPro")
print("=" * 60)

successes = []
fallbacks = []
errors = []

for idx, (name, url) in enumerate(images.items()):
    seed = picsum_seeds[idx]
    print(f"\n[{idx+1}/{len(images)}] {name}")
    result = download_image(name, url, seed)
    if result[0]:
        _, source_url, used_fallback, size_kb = result
        if used_fallback:
            fallbacks.append((name, source_url, size_kb))
            print(f"  [FALLBACK] Picsum -> {source_url} ({size_kb:.1f} KB)")
        else:
            successes.append((name, source_url, size_kb))
            print(f"  [OK] {source_url[:80]}... ({size_kb:.1f} KB)")
    else:
        errors.append(name)
        print(f"  [FAIL] Impossibile scaricare {name}")

print("\n" + "=" * 60)
print("RIEPILOGO")
print("=" * 60)
print(f"\nSuccessi ({len(successes)}):")
for name, url, kb in successes:
    print(f"  OK  {name} ({kb:.1f} KB)")
    print(f"      {url[:90]}")

print(f"\nFallback picsum ({len(fallbacks)}):")
for name, url, kb in fallbacks:
    print(f"  FB  {name} ({kb:.1f} KB)")
    print(f"      {url}")

if errors:
    print(f"\nErrori ({len(errors)}):")
    for name in errors:
        print(f"  ERR {name}")

print(f"\nTotale: {len(successes)} successi, {len(fallbacks)} fallback, {len(errors)} errori")
print("Download completato.")
