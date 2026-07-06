import os
import sys
import re
import urllib.parse
import requests
from PIL import Image

# Mappa delle query per ciascuna immagine reale del prodotto
queries = {
    "prod-sikalastic612.jpg": "Sika Sikalastic 612 secchio",
    "prod-sikalastic520.jpg": "Sika Sikalastic 520 Fiber secchio",
    "prod-sikalastic1k.jpg": "Sika Sikalastic 1K sacco",
    "prod-unolastic.jpg": "Index Unolastic secchio",
    "prod-purlastic.jpg": "Index Purlastic Easy secchio",
    "prod-betonguaina.jpg": "Nord Resine Betonguaina secchio",
    "prod-osmocem.jpg": "Nord Resine Osmocem sacco",
    "prod-unobit.jpg": "Polymerbit Unobit secchio",
    "prod-poliurea.jpg": "Polymerbit Poliurea a freddo secchio",
    "prod-selftene.jpg": "Index Selftene rotolo"
}

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36"
}

def cerca_e_scarica_immagine(filename, query):
    print(f"\nCerco immagine reale per: {query}...")
    query_encoded = urllib.parse.quote_plus(query)
    # Utilizziamo Bing Images per la ricerca
    search_url = f"https://www.bing.com/images/search?q={query_encoded}&first=1"
    
    try:
        r = requests.get(search_url, headers=headers, timeout=15)
        r.raise_for_status()
        html = r.text
        
        # Cerchiamo gli URL delle immagini reali nei risultati di Bing
        # Di solito sono inseriti nel parametro murl all'interno del JSON m="..."
        img_urls = re.findall(r'"murl"\s*:\s*"([^"]+)"', html)
        
        if not img_urls:
            # Fallback se non troviamo murl: cerchiamo i tag img con src di tipo http
            img_urls = re.findall(r'src="https?://[^"]+\.(?:jpg|png|jpeg)"', html)
            img_urls = [url.replace('src="', '').replace('"', '') for url in img_urls]
            
        if not img_urls:
            print(f"  [WARN] Nessun URL immagine trovato per '{query}'")
            return False

        # Tenta di scaricare uno degli URL trovati (provando i primi 5 in caso di errore)
        for url in img_urls[:5]:
            try:
                print(f"  Provo a scaricare: {url}")
                img_data = requests.get(url, headers=headers, timeout=10).content
                if len(img_data) < 10 * 1024: # Almeno 10KB
                    print("  [WARN] Immagine troppo piccola, provo la successiva.")
                    continue
                
                # Scrivi il file temporaneo
                assets_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
                if not os.path.exists(assets_dir):
                    os.makedirs(assets_dir)
                filepath = os.path.join(assets_dir, filename)
                
                with open(filepath, "wb") as f:
                    f.write(img_data)
                
                print(f"  [OK] Scaricata immagine reale per {filename} ({len(img_data)/1024:.1f} KB)")
                return True
            except Exception as e:
                print(f"  [WARN] Fallito download da {url}: {e}")
                
    except Exception as e:
        print(f"  [ERRORE] Errore durante la ricerca di '{query}': {e}")
        
    return False

def ottimizza_e_converti():
    print("\nAvvio ottimizzazione e conversione in WebP delle nuove immagini...")
    assets_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
    originals_dir = os.path.join(assets_dir, "originals")
    
    if not os.path.exists(originals_dir):
        os.makedirs(originals_dir)

    for filename in queries.keys():
        filepath = os.path.join(assets_dir, filename)
        if os.path.exists(filepath):
            basename, _ = os.path.splitext(filename)
            webp_filepath = os.path.join(assets_dir, f"{basename}.webp")
            
            try:
                with Image.open(filepath) as img:
                    # Ridimensiona se troppo grande
                    max_width = 1200
                    if img.width > max_width:
                        ratio = max_width / float(img.width)
                        new_height = int(float(img.height) * float(ratio))
                        img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)
                    
                    if img.mode in ('RGBA', 'LA'):
                        background = Image.new("RGB", img.size, (255, 255, 255))
                        background.paste(img, mask=img.split()[3])
                        img = background
                    elif img.mode != 'RGB':
                        img = img.convert('RGB')
                        
                    img.save(webp_filepath, "WEBP", quality=80)
                
                # Backup originale
                dest_original = os.path.join(originals_dir, filename)
                if os.path.exists(dest_original):
                    os.remove(dest_original)
                os.rename(filepath, dest_original)
                print(f"  [WEBP] Convertito {filename} -> {basename}.webp")
            except Exception as e:
                print(f"  [ERRORE] Fallita conversione di {filename}: {e}")

if __name__ == "__main__":
    successi = 0
    for filename, query in queries.items():
        if cerca_e_scarica_immagine(filename, query):
            successi += 1
            
    print(f"\nDownload completato: {successi}/{len(queries)} immagini scaricate.")
    
    if successi > 0:
        ottimizza_e_converti()
