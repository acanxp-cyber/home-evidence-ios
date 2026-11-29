param(
  [Parameter(Mandatory = $true)][string]$Certificate,
  [string]$Intermediate = "",
  [string]$Key = "signing\distribution.key",
  [Parameter(Mandatory = $true)][string]$Password,
  [string]$OutDir = "signing"
)

# Step 2 of the no-Mac signing path: build distribution.p12 from the Apple certificate,
# the WWDR intermediate and the private key created by new-csr.ps1.

$opensslCandidates = @("openssl", "C:\Program Files\Git\usr\bin\openssl.exe", "C:\Program Files\Git\mingw64\bin\openssl.exe")
$openssl = $null
foreach ($candidate in $opensslCandidates) {
  $cmd = Get-Command $candidate -ErrorAction SilentlyContinue
  if ($cmd) { $openssl = $cmd.Source; break }
  if (Test-Path $candidate) { $openssl = $candidate; break }
}
if (-not $openssl) { throw "OpenSSL not found. Install Git for Windows." }
if (-not (Test-Path $Certificate)) { throw "Certificate not found: $Certificate" }
if (-not (Test-Path $Key)) { throw "Private key not found: $Key" }

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$certPem = Join-Path $OutDir "distribution.pem"
$chainPem = Join-Path $OutDir "distribution-chain.pem"
$p12Path = Join-Path $OutDir "distribution.p12"
$b64Path = Join-Path $OutDir "distribution.p12.base64"

& $openssl x509 -inform DER -in $Certificate -out $certPem
if ($LASTEXITCODE -ne 0) { throw "Could not read the certificate (expected DER .cer from Apple)." }

Get-Content -LiteralPath $certPem -Raw | Set-Content -LiteralPath $chainPem -NoNewline
if ($Intermediate -and (Test-Path $Intermediate)) {
  $intermediatePem = Join-Path $OutDir "wwdr.pem"
  & $openssl x509 -inform DER -in $Intermediate -out $intermediatePem
  Add-Content -LiteralPath $chainPem -Value "`n"
  Add-Content -LiteralPath $chainPem -Value (Get-Content -LiteralPath $intermediatePem -Raw)
} else {
  Write-Warning "No intermediate certificate supplied. App Store uploads usually need AppleWWDRCAG3."
}

& $openssl pkcs12 -export `
  -inkey $Key `
  -in $certPem `
  -certfile $chainPem `
  -name "Home Evidence Distribution" `
  -out $p12Path `
  -password "pass:$Password"
if ($LASTEXITCODE -ne 0) { throw "pkcs12 export failed." }

$bytes = [System.IO.File]::ReadAllBytes($p12Path)
$base64 = [Convert]::ToBase64String($bytes)
Set-Content -LiteralPath $b64Path -Value $base64 -NoNewline

Write-Host ""
Write-Host "Created:"
Write-Host "  p12        : $p12Path"
Write-Host "  base64     : $b64Path"
Write-Host ""
Write-Host "Add the base64 value as the GitHub secret BUILD_CERTIFICATE_BASE64:"
Write-Host "  gh secret set BUILD_CERTIFICATE_BASE64 < $b64Path"
Write-Host "  gh secret set P12_PASSWORD --body `"<the password you just used>`""
