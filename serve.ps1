param(
  [int]$Port = 8090,
  [string]$Root = $PSScriptRoot
)

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "JOANTECNO preview server running at http://localhost:$Port/"

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".png"  = "image/png"
  ".svg"  = "image/svg+xml"
  ".webp" = "image/webp"
  ".avif" = "image/avif"
  ".ico"  = "image/x-icon"
}

function Get-DetectedImageMime {
  param([byte[]]$Bytes)

  if (-not $Bytes -or $Bytes.Length -lt 12) { return $null }

  # Detecta el formato binario real aunque la extensión no coincida (ej. JPEG/AVIF guardados como .png)
  if ($Bytes[0] -eq 0xFF -and $Bytes[1] -eq 0xD8 -and $Bytes[2] -eq 0xFF) {
    return "image/jpeg"
  }
  if ($Bytes[0] -eq 0x89 -and $Bytes[1] -eq 0x50 -and $Bytes[2] -eq 0x4E -and $Bytes[3] -eq 0x47) {
    return "image/png"
  }
  if ([System.Text.Encoding]::ASCII.GetString($Bytes, 0, 4) -eq "RIFF" -and
      [System.Text.Encoding]::ASCII.GetString($Bytes, 8, 4) -eq "WEBP") {
    return "image/webp"
  }
  if ([System.Text.Encoding]::ASCII.GetString($Bytes, 4, 4) -eq "ftyp" -and
      [System.Text.Encoding]::ASCII.GetString($Bytes, 8, 4) -in @("avif", "avis")) {
    return "image/avif"
  }

  return $null
}

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response

    $relPath = $request.Url.AbsolutePath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($relPath)) { $relPath = "index.html" }

    $filePath = Join-Path $Root ($relPath -replace '/', '\')
    if (-not (Test-Path $filePath -PathType Leaf)) {
      $response.StatusCode = 404
      $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $response.OutputStream.Write($bytes, 0, $bytes.Length)
      $response.Close()
      continue
    }

    $ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
    $response.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
    $bytes = [System.IO.File]::ReadAllBytes($filePath)
    $response.ContentLength64 = $bytes.Length
    $response.OutputStream.Write($bytes, 0, $bytes.Length)
    $response.Close()
  }
} finally {
  $listener.Stop()
}
