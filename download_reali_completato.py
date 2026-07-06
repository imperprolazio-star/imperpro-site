import os
import requests
from PIL import Image

# Mappa delle immagini dei prodotti con i relativi URL reali verificati
real_image_urls = {
    "prod-sikalastic612.jpg": "https://sika.scene7.com/is/image/sikacs/es-Sikalastic-612-1-1-03043900",
    "prod-sikalastic520.jpg": "https://www.procreasuperfici.it/wp-content/uploads/2023/01/520_1-1.jpg",
    "prod-sikalastic1k.jpg": "https://www.mdoshea.ie/image/cache/catalog/B2485-1-2000x2000.jpg",
    "prod-unolastic.jpg": "https://img.edilportale.com/products/UNOLASTIC-INDEX-7432-relb315b1d6.jpg",
    "prod-purlastic.jpg": "https://montaco.md/wp-content/uploads/2023/03/Index-Purlastic-Flashing.jpg",
    "prod-betonguaina.jpg": "https://nordresine.com/wp-content/plugins/woocommerce-onpage/storage/cache/cc0db939be129b6595acd89370144fe28255f9e0.1200x.png/2025---betonguaina-01.png",
    "prod-osmocem.jpg": "https://img.edilportale.com/products/OSMOCEM-D-INDEX-7440-relc5fa825c345d4e10b1064ff3f33de81c.jpg",
    "prod-unobit.jpg": "https://www.re-struttura.it/wp-content/uploads/2022/02/vodipren-unobit-300x300.jpg",
    "prod-poliurea.jpg": "https://img.edilportale.com/products/prodotti-14138-relb83df3ee124345d3ae7ad7348911eeaa.jpg",
    "prod-selftene.jpg": "https://img.edilportale.com/products/SELFTENE-STRIP-TERRACE-INDEX-7454-rele456cbf26040449ab286bbf4e4b52c00.jpg"
}

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36"
}

def scarica_e_ottimizza():
    assets_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
    originals_dir = os.path.join(assets_dir, "originals")
    
    if not os.path.exists(assets_dir):
        os.makedirs(assets_dir)
    if not os.path.exists(originals_dir):
        os.makedirs(originals_dir)
        
    print("\n" + "="*50)
    print("DOWNLOAD IMMAGINI REALI PRODOTTI EDILIZIA")
    print("="*50)
    
    successi = 0
    
    for filename, url in real_image_urls.items():
        filepath = os.path.join(assets_dir, filename)
        basename, _ = os.path.splitext(filename)
        webp_filepath = os.path.join(assets_dir, f"{basename}.webp")
        
        try:
            print(f"Scarico {filename} da: {url[:60]}...")
            resp = requests.get(url, headers=headers, timeout=20)
            resp.raise_for_status()
            
            # Salva temporaneamente il file originale
            with open(filepath, "wb") as f:
                f.write(resp.content)
            
            # Ottimizza e converti in WebP
            with Image.open(filepath) as img:
                # Se l'immagine è troppo grande, ridimensionala per il web
                max_width = 1200
                if img.width > max_width:
                    ratio = max_width / float(img.width)
                    new_height = int(float(img.height) * float(ratio))
                    img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)
                
                # Converti in RGB se necessario
                if img.mode in ('RGBA', 'LA'):
                    background = Image.new("RGB", img.size, (255, 255, 255))
                    background.paste(img, mask=img.split()[3])
                    img = background
                elif img.mode != 'RGB':
                    img = img.convert('RGB')
                
                # Salva in formato WebP
                img.save(webp_filepath, "WEBP", quality=80)
                
            # Sposta l'originale nella cartella di backup
            dest_original = os.path.join(originals_dir, filename)
            if os.path.exists(dest_original):
                os.remove(dest_original)
            os.rename(filepath, dest_original)
            
            orig_size = len(resp.content)
            webp_size = os.path.getsize(webp_filepath)
            print(f"  [OK] Salvata e convertita: {basename}.webp ({webp_size/1024:.1f} KB) | Originale: {orig_size/1024:.1f} KB")
            successi += 1
            
        except Exception as e:
            print(f"  [FALLITO] Impossibile scaricare {filename}: {e}")
            
    print("\n" + "="*50)
    print(f"RIEPILOGO: {successi}/{len(real_image_urls)} immagini reali scaricate e ottimizzate.")
    print("="*50 + "\n")

if __name__ == "__main__":
    scarica_e_ottimizza()
