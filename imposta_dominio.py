import os
import sys

def cambia_dominio(nuovo_dominio):
    # Rimuovi lo slash finale se presente per coerenza
    nuovo_dominio = nuovo_dominio.rstrip('/')
    
    vecchio_dominio = "https://airless-imperpro-site.netlify.app"
    
    current_dir = os.path.dirname(os.path.abspath(__file__))
    file_list = ["index.html", "robots.txt", "sitemap.xml"]
    
    print("\n" + "="*50)
    print(f"AGGIORNAMENTO DOMINIO SITO DA {vecchio_dominio} A {nuovo_dominio}")
    print("="*50)
    
    for filename in file_list:
        filepath = os.path.join(current_dir, filename)
        if not os.path.exists(filepath):
            print(f"  [WARN] File {filename} non trovato, saltato.")
            continue
            
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
                
            occurences = content.count(vecchio_dominio)
            if occurences > 0:
                content = content.replace(vecchio_dominio, nuovo_dominio)
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(content)
                print(f"  [OK] {filename}: Sostituite {occurences} occorrenze.")
            else:
                # Controlla se contiene già il nuovo dominio
                if nuovo_dominio in content:
                    print(f"  [INFO] {filename}: Contiene già il nuovo dominio {nuovo_dominio}.")
                else:
                    print(f"  [INFO] {filename}: Nessuna occorrenza del vecchio dominio trovata.")
                    
        except Exception as e:
            print(f"  [ERRORE] Impossibile aggiornare {filename}: {e}")
            
    print("="*50)
    print("Aggiornamento completato. Verifica che robots.txt e sitemap.xml siano corretti.")
    print("="*50 + "\n")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("\nUso del comando:")
        print("  python imposta_dominio.py <nuovo_url_dominio>")
        print("\nEsempio:")
        print("  python imposta_dominio.py https://www.imperpro.it\n")
    else:
        cambia_dominio(sys.argv[1])
