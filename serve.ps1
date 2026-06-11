# Script PowerShell per avviare un server web locale e visualizzare il sito
$port = 8080
$basePath = "c:\Users\sarai\Desktop\NUOVO SITO INTERNET IMPERMEABILIZZAZIONI"

# Ottieni gli indirizzi IP locali IPv4 (escluso localhost)
$ipAddresses = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) | 
    Where-Object { $_.AddressFamily -eq 'InterNetwork' -and $_.ToString() -ne '127.0.0.1' } | 
    ForEach-Object { $_.ToString() }

$started = $false
$tryLocalIP = $true
$usingLocalIP = $false

# Tenta prima di avviare il server includendo l'IP locale (richiede permessi UAC su Windows)
# Se fallisce, esegue il fallback ascoltando SOLO su localhost (funziona sempre)
while (-not $started) {
    $listener = New-Object System.Net.HttpListener
    $listener.Prefixes.Add("http://localhost:$port/")
    $listener.Prefixes.Add("http://127.0.0.1:$port/")
    
    if ($tryLocalIP) {
        $usingLocalIP = $true
        foreach ($ip in $ipAddresses) {
            try {
                $listener.Prefixes.Add("http://$ip`:$port/")
            } catch {
                # Ignora errori di binding sui singoli IP
            }
        }
    } else {
        $usingLocalIP = $false
    }

    try {
        $listener.Start()
        $started = $true
    } catch {
        if ($tryLocalIP) {
            # Se fallisce con l'IP locale, riprova sulla stessa porta ascoltando solo su localhost
            $tryLocalIP = $false
            $listener.Close()
            continue
        }
        # Se fallisce anche su localhost, incrementa la porta e riprova
        $port++
        $tryLocalIP = $true
        $listener.Close()
    }
}

$url = "http://localhost:$port/"
Write-Host "Server locale avviato correttamente."
Write-Host "Indirizzi per accedere:"
Write-Host "  - Locale sul PC: $url"

if ($usingLocalIP) {
    foreach ($ip in $ipAddresses) {
        Write-Host "  - Condivisibile nella stessa rete Wi-Fi: http://$ip`:$port/"
    }
} else {
    Write-Host "  [NOTA] L'esecuzione senza privilegi di amministratore non permette la condivisione diretta su rete Wi-Fi tramite IP locale."
    Write-Host "         Puoi comunque usare il link pubblico per condividere il sito!"
}
Write-Host "`nPremi CTRL+C per fermare il server."

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $urlPath = $request.Url.LocalPath
        if ($urlPath -eq "/") { $urlPath = "/index.html" }

        # Ricostruisci il percorso del file
        $filePath = Join-Path $basePath $urlPath.Substring(1)

        if (Test-Path $filePath -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            
            # Imposta il Content-Type corretto
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $contentType = "text/html"
            switch ($ext) {
                ".html" { $contentType = "text/html; charset=utf-8" }
                ".css"  { $contentType = "text/css" }
                ".js"   { $contentType = "application/javascript" }
                ".png"  { $contentType = "image/png" }
                ".jpg"  { $contentType = "image/jpeg" }
                ".jpeg" { $contentType = "image/jpeg" }
                ".svg"  { $contentType = "image/svg+xml" }
                ".txt"  { $contentType = "text/plain; charset=utf-8" }
                ".xml"  { $contentType = "application/xml; charset=utf-8" }
            }

            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 - File non trovato")
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
        }
        $response.OutputStream.Close()
    }
} catch {
    Write-Host "Server interrotto."
} finally {
    $listener.Close()
}
