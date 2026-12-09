$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8787

function Start-Listener($prefixes) {
  $l = New-Object System.Net.HttpListener
  foreach ($p in $prefixes) { [void]$l.Prefixes.Add($p) }
  try {
    $l.Start()
    return $l
  } catch {
    $l.Close()
    return $null
  }
}

$ips = @(Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } |
  Select-Object -ExpandProperty IPAddress -Unique)

$listener = $null
while (-not $listener -and $port -lt 8800) {
  $local = @("http://127.0.0.1:$port/")
  $lan = @($ips | ForEach-Object { "http://${_}:$port/" })
  $listener = Start-Listener ($local + $lan)
  if (-not $listener) { $listener = Start-Listener $local }
  if (-not $listener) { $port++ }
}

if (-not $listener) {
  Write-Host "Khong mo duoc game. Hay tat cua so nay roi mo lai."
  exit 1
}

try {
  New-NetFirewallRule -DisplayName "TroChoiCho $port" -Direction Inbound -Protocol TCP -LocalPort $port -Action Allow -ErrorAction Stop | Out-Null
} catch {}

Write-Host ""
Write-Host "May tinh:  http://127.0.0.1:$port/"
if ($ips.Count -gt 0 -and ($listener.Prefixes | Where-Object { $_ -notlike "*127.0.0.1*" })) {
  Write-Host "Dien thoai, cung Wi-Fi:"
  $ips | ForEach-Object { Write-Host "  http://${_}:$port/" }
} else {
  Write-Host "Dien thoai chua vao duoc. Windows chan ket noi tu mang ngoai."
  Write-Host "Hay mo Windows Defender Firewall va cho phep PowerShell."
}
Write-Host ""
Write-Host "Dong cua so nay de tat game."
Start-Process "http://127.0.0.1:$port/"

$types = @{
  ".html" = "text/html; charset=utf-8"
  ".js"   = "text/javascript; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
}
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
  if ($rel -eq "/") { $rel = "/index.html" }
  $file = Join-Path $root ($rel.TrimStart("/") -replace "/", "\")
  if ((Test-Path $file) -and -not (Get-Item $file).PSIsContainer) {
    $ext = [IO.Path]::GetExtension($file).ToLower()
    $bytes = [IO.File]::ReadAllBytes($file)
    if ($types.ContainsKey($ext)) { $ctx.Response.ContentType = $types[$ext] }
    else { $ctx.Response.ContentType = "application/octet-stream" }
    $ctx.Response.ContentLength64 = $bytes.Length
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $ctx.Response.StatusCode = 404
  }
  $ctx.Response.Close()
}
