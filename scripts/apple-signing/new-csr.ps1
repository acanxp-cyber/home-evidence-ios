param(
  [Parameter(Mandatory = $true)][string]$Email,
  [string]$CommonName = "Home Evidence Distribution",
  [string]$Org = "Home Evidence",
  [string]$Country = "US",
  [string]$OutDir = "signing"
)

# Step 1 of the no-Mac signing path: create the private key and CSR on Windows.
# Upload the .certSigningRequest to developer.apple.com -> Certificates -> Apple Distribution.
# Requires OpenSSL (bundled with Git for Windows).

$opensslCandidates = @(
  "openssl",
  "C:\Program Files\Git\usr\bin\openssl.exe",
  "C:\Program Files\Git\mingw64\bin\openssl.exe"
)
$openssl = $null
foreach ($candidate in $opensslCandidates) {
  $cmd = Get-Command $candidate -ErrorAction SilentlyContinue
  if ($cmd) { $openssl = $cmd.Source; break }
  if (Test-Path $candidate) { $openssl = $candidate; break }
}
if (-not $openssl) { throw "OpenSSL not found. Install Git for Windows, which bundles it." }

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$keyPath = Join-Path $OutDir "distribution.key"
$csrPath = Join-Path $OutDir "HomeEvidence.certSigningRequest"

& $openssl req -new -newkey rsa:2048 -nodes `
  -keyout $keyPath `
  -out $csrPath `
  -subj "/emailAddress=$Email/CN=$CommonName/OU=$CommonName/O=$Org/C=$Country"

if ($LASTEXITCODE -ne 0) { throw "OpenSSL failed with exit code $LASTEXITCODE" }

Write-Host ""
Write-Host "Created:"
Write-Host "  key : $keyPath    (keep this file private, never commit)"
Write-Host "  csr : $csrPath"
Write-Host ""
Write-Host "Next:"
Write-Host "  1. developer.apple.com -> Certificates, Identifiers & Profiles -> Certificates -> + -> Apple Distribution"
Write-Host "  2. Upload the .certSigningRequest, download distribution.cer"
Write-Host "  3. Download AppleWWDRCAG3.cer from https://www.apple.com/certificateauthority/"
Write-Host "  4. Run: scripts\apple-signing\make-p12.ps1 -Certificate distribution.cer -Intermediate AppleWWDRCAG3.cer"
