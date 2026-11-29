param(
  [string]$RepoName = "home-evidence-ios",
  [string]$Token = "",
  [switch]$Public
)

# Creates the private GitHub repo from this folder, pushes main, and sets repo variables.
# Auth: either pass -Token <fine-grained PAT with repo + workflow scopes>, or run `gh auth login` first.

$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

if ($Token) { $env:GH_TOKEN = $Token }

gh auth status *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Not authenticated. Run: gh auth login  (or pass -Token)" -ForegroundColor Yellow
  exit 1
}

if (-not (Test-Path ".git")) { git init -q; git branch -M main }
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  git -c user.name="Home Evidence CI" -c user.email="ci@homeevidence.app" commit -q -m "Home Evidence iOS: web app, Xcode shell, StoreKit 2 bridge, App Store assets"
}
if (-not (git remote get-url origin 2>$null)) {
  $visibility = if ($Public) { "--public" } else { "--private" }
  gh repo create $RepoName $visibility --source . --remote origin --push
} else {
  git push -u origin main
}

gh variable set BUNDLE_ID --body "com.homeevidence.app" 2>$null
gh variable set PROFILE_NAME --body "Home Evidence App Store" 2>$null

Write-Host ""
Write-Host "Repo ready: $(gh repo view --json url -q .url)" -ForegroundColor Green
Write-Host ""
Write-Host "Remaining secrets (Settings -> Secrets and variables -> Actions):"
@"
  APPLE_TEAM_ID                    10-character Team ID
  BUILD_CERTIFICATE_BASE64         signing\distribution.p12.base64
  P12_PASSWORD                     the password used in make-p12.ps1
  PROVISIONING_PROFILE_BASE64      base64 of the .mobileprovision
  PROFILE_NAME                     exact profile name (repo variable, already set)
  KEYCHAIN_PASSWORD                any random string
  ASC_KEY_ID                       App Store Connect API key ID
  ASC_ISSUER_ID                    App Store Connect issuer ID
  ASC_KEY_BASE64                   base64 of AuthKey_XXXX.p8
"@
Write-Host ""
Write-Host "Set them with: gh secret set <NAME> --body `"<value>`""
Write-Host "Then: Actions -> iOS Release -> Run workflow"
