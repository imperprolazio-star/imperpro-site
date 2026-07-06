import os
import sys
from PIL import Image

def optimize_images():
    assets_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
    originals_dir = os.path.join(assets_dir, "originals")
    
    if not os.path.exists(assets_dir):
        print(f"Errore: la cartella assets non esiste in {assets_dir}")
        return
        
    if not os.path.exists(originals_dir):
        os.makedirs(originals_dir)
        print(f"Creata la cartella per i backup originali: {originals_dir}")

    valid_extensions = ('.png', '.jpg', '.jpeg')
    total_saved = 0
    optimized_count = 0
    
    print("\n" + "="*50)
    print("AVVIO CONVERSIONE E OTTIMIZZAZIONE IMMAGINI IN WEBP")
    print("="*50)

    for filename in os.listdir(assets_dir):
        # Escludi la cartella originals e file non immagine
        if filename.lower().endswith(valid_extensions):
            filepath = os.path.join(assets_dir, filename)
            basename, _ = os.path.splitext(filename)
            webp_filename = f"{basename}.webp"
            webp_filepath = os.path.join(assets_dir, webp_filename)
            
            try:
                # Dimensione originale
                orig_size = os.path.getsize(filepath)
                
                # Apri l'immagine e salvala in formato WebP
                with Image.open(filepath) as img:
                    # Riduci il peso: se l'immagine è enorme (es. > 1600px), ridimensionala per il web
                    max_width = 1600
                    if img.width > max_width:
                        ratio = max_width / float(img.width)
                        new_height = int(float(img.height) * float(ratio))
                        img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)
                        print(f"  [Resize] Ridimensionata {filename} a {max_width}x{new_height}")
                        
                    # Conversione a RGB se in RGBA/P (necessario per salvare jpg/webp senza errori di trasparenza in certi casi)
                    if img.mode in ('RGBA', 'LA') and not filename.lower().endswith('.png'):
                        background = Image.new("RGB", img.size, (255, 255, 255))
                        background.paste(img, mask=img.split()[3])
                        img = background
                    
                    # Salva in WebP
                    img.save(webp_filepath, "WEBP", quality=80)
                
                # Nuova dimensione
                webp_size = os.path.getsize(webp_filepath)
                saved = orig_size - webp_size
                total_saved += saved
                optimized_count += 1
                
                saved_percentage = (saved / orig_size) * 100
                print(f"  [OK] {filename} -> {webp_filename}")
                print(f"       Peso originale: {orig_size/1024:.1f} KB | WebP: {webp_size/1024:.1f} KB | Risparmio: {saved/1024:.1f} KB ({saved_percentage:.1f}%)")
                
                # Sposta l'originale nella cartella di backup
                dest_original = os.path.join(originals_dir, filename)
                # Se esiste già, sovrascrivilo o rinominalo
                if os.path.exists(dest_original):
                    os.remove(dest_original)
                os.rename(filepath, dest_original)
                
            except Exception as e:
                print(f"  [ERRORE] Impossibile elaborare {filename}: {e}")
                
    print("\n" + "="*50)
    print("RIEPILOGO OTTIMIZZAZIONE IMMAGINI")
    print("="*50)
    print(f"Immagini elaborate con successo: {optimized_count}")
    print(f"Spazio totale risparmiato: {total_saved / (1024*1024):.2f} MB")
    print(f"Tutte le immagini originali sono state spostate in: assets/originals/")
    print("="*50 + "\n")

if __name__ == "__main__":
    optimize_images()
