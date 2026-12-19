# Puts StillBekoming online with GitHub Pages.
# First time: run it, follow the GitHub sign-in in your browser, and it does the rest.
# Later: run it again any time to upload changes.
$ErrorActionPreference = "Stop"
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
Set-Location $PSScriptRoot

gh auth status 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) { gh auth login --hostname github.com --git-protocol https --web }
gh auth setup-git

$user = gh api user --jq .login
$repo = "StillBekoming"

gh repo view "$user/$repo" 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
  gh repo create $repo --public --source . --remote origin --description "A living, evidence-informed guide for growing up together" --push
  gh api -X POST "repos/$user/$repo/pages" -f "source[branch]=main" -f "source[path]=/" | Out-Null
} else {
  if (-not (git remote)) { git remote add origin "https://github.com/$user/$repo.git" }
  git add -A
  git diff --cached --quiet; if ($LASTEXITCODE -ne 0) { git commit -m "Update StillBekoming" }
  git push -u origin main
}
Write-Host ""
Write-Host "Done. In a minute or two the app will be live at: https://$($user.ToLower()).github.io/$repo/" -ForegroundColor Green
