# Puts StillBekoming online with GitHub Pages.
# First time: run it, follow the GitHub sign-in in your browser, and it does the rest.
# Later: run it again any time to upload changes.
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
Set-Location $PSScriptRoot

function Stop-WithMessage($msg) { Write-Host $msg -ForegroundColor Red; exit 1 }

gh auth status *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Opening GitHub sign-in. Copy the one-time code it shows, then paste it in the browser page." -ForegroundColor Cyan
  gh auth login --hostname github.com --git-protocol https --web
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage "GitHub sign-in didn't finish. Run this script again to retry." }
}
gh auth setup-git *> $null

$user = gh api user --jq .login
if (-not $user) { Stop-WithMessage "Couldn't read your GitHub username. Run this script again." }
$repo = "StillBekoming"

gh repo view "$user/$repo" *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Creating $user/$repo on GitHub..." -ForegroundColor Cyan
  gh repo create $repo --public --source . --remote origin --description "A living, evidence-informed guide for growing up together" --push
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage "Creating the repository didn't work. The message above says why." }
  Write-Host "Turning on GitHub Pages..." -ForegroundColor Cyan
  gh api -X POST "repos/$user/$repo/pages" -f "source[branch]=main" -f "source[path]=/" *> $null
} else {
  $remotes = git remote
  if (-not $remotes) { git remote add origin "https://github.com/$user/$repo.git" }
  git add -A
  git diff --cached --quiet
  if ($LASTEXITCODE -ne 0) { git commit -q -m "Update StillBekoming" }
  git push -u origin main
  if ($LASTEXITCODE -ne 0) { Stop-WithMessage "Uploading didn't work. The message above says why." }
}
Write-Host ""
Write-Host "Done. In a minute or two the app will be live at: https://$($user.ToLower()).github.io/$repo/" -ForegroundColor Green
