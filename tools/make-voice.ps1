# Makes Sprout's natural voice: turns every line in voice\lines.json into an
# mp3 clip with OpenAI's text-to-speech, once. The app then plays the clips
# offline, with no AI running. Run it again later and it only makes clips for
# new lines, so you only pay for what's new.
#
#   Try voices first (makes 5 samples, costs about a cent):
#     powershell -ExecutionPolicy Bypass -File tools\make-voice.ps1 -Try
#   Make every clip with the voice you liked:
#     powershell -ExecutionPolicy Bypass -File tools\make-voice.ps1 -Voice coral
#
# It asks for your OpenAI API key each time (it is never saved), unless the
# OPENAI_API_KEY environment variable is set.
param(
  [string]$Voice = "coral",
  [switch]$Try,
  [switch]$Redo,
  [string]$Model = "gpt-4o-mini-tts"
)
Set-Location (Split-Path $PSScriptRoot -Parent)
$voiceDir = Join-Path (Get-Location) "voice"
$linesFile = Join-Path $voiceDir "lines.json"

$Style = "Voice: a bright, bubbly, warm young woman who hosts a show for toddlers and preschoolers. " +
  "Tone: joyful, playful and encouraging, genuinely delighted, smiling as she speaks. " +
  "Pacing: slow and very clear for little kids, with gentle pauses, never rushed. " +
  "Use a natural, expressive sing-song lilt. Never sound flat or robotic. American English."

function Get-Key {
  if ($env:OPENAI_API_KEY) { return $env:OPENAI_API_KEY }
  $sec = Read-Host "Paste your OpenAI API key (it won't show on screen)" -AsSecureString
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
}

function New-Clip($key, $text, $extraStyle, $voiceName, $outFile) {
  $instr = $Style
  if ($extraStyle) { $instr = $instr + " " + $extraStyle }
  $body = @{ model = $Model; voice = $voiceName; input = $text; instructions = $instr; response_format = "mp3" } | ConvertTo-Json -Compress
  $bytes = [Text.Encoding]::UTF8.GetBytes($body)
  for ($attempt = 1; $attempt -le 3; $attempt++) {
    try {
      Invoke-WebRequest -Uri "https://api.openai.com/v1/audio/speech" -Method Post -Headers @{ Authorization = "Bearer $key" } `
        -ContentType "application/json; charset=utf-8" -Body $bytes -OutFile $outFile -UseBasicParsing -TimeoutSec 60
      return $true
    } catch {
      $msg = $_.Exception.Message
      if ($_.ErrorDetails -and $_.ErrorDetails.Message) { $msg = $_.ErrorDetails.Message }
      if ($msg -match "invalid_api_key|Incorrect API key|401") { Write-Host "OpenAI says the API key isn't right. Check it and run again." -ForegroundColor Red; exit 1 }
      if ($msg -match "insufficient_quota|billing") { Write-Host "OpenAI says the account needs credit. Add some at platform.openai.com (Settings, Billing) and run again." -ForegroundColor Red; exit 1 }
      Write-Host "  Problem (try $attempt of 3): $msg" -ForegroundColor Yellow
      Start-Sleep -Seconds (2 * $attempt)
    }
  }
  return $false
}

if (-not (Test-Path $linesFile)) { Write-Host "Can't find voice\lines.json. In the app, open Settings, Voice & sound, and save the voice line list into the voice folder." -ForegroundColor Red; exit 1 }
$lines = Get-Content $linesFile -Raw -Encoding UTF8 | ConvertFrom-Json

if ($Try) {
  $tryDir = Join-Path $voiceDir "_try"
  New-Item -ItemType Directory -Force $tryDir | Out-Null
  $key = Get-Key
  $sample = "Hi friends! I'm Sprout! Can you find something red? Yes! You got it! Woo hoo!"
  foreach ($v in @("coral", "shimmer", "nova", "sage", "ballad")) {
    Write-Host "Making a sample with $v..."
    New-Clip $key $sample "" $v (Join-Path $tryDir "$v.mp3") | Out-Null
  }
  Write-Host ""
  Write-Host "Done. Listen to the samples in voice\_try, then run this again with the one you like, for example:" -ForegroundColor Green
  Write-Host "  powershell -ExecutionPolicy Bypass -File tools\make-voice.ps1 -Voice shimmer"
  Start-Process $tryDir
  exit 0
}

$todo = @($lines | Where-Object { $Redo -or -not (Test-Path (Join-Path $voiceDir "$($_.id).mp3")) })
if ($todo.Count -eq 0) { Write-Host "Every line already has a clip. Nothing to do." -ForegroundColor Green }
else {
  $chars = ($todo | ForEach-Object { $_.text.Length } | Measure-Object -Sum).Sum
  $minutes = [math]::Round($chars / 900, 1)
  $cost = [math]::Max(0.01, [math]::Round($minutes * 0.015 + 0.01, 2))
  Write-Host "$($todo.Count) clips to make with the '$Voice' voice: about $minutes minutes of audio." -ForegroundColor Cyan
  Write-Host "At OpenAI's published price for $Model (about 1.5 cents a minute) that's roughly `$$cost. Check platform.openai.com for current pricing."
  $ok = Read-Host "Go ahead? (y/n)"
  if ($ok -notmatch "^[yY]") { exit 0 }
  $key = Get-Key
  $i = 0; $failed = 0
  foreach ($l in $todo) {
    $i++
    Write-Host ("[{0}/{1}] {2}" -f $i, $todo.Count, $l.text)
    if (-not (New-Clip $key $l.text $l.style $Voice (Join-Path $voiceDir "$($l.id).mp3"))) { $failed++ }
  }
  if ($failed) { Write-Host "$failed clips didn't work. Run this again to retry just those." -ForegroundColor Yellow }
}

# Tell installed copies of the app to download the new clips for offline use.
$sw = Join-Path (Get-Location) "sw.js"
$swText = [IO.File]::ReadAllText($sw) -replace 'const VERSION = "[^"]+";', ('const VERSION = "sb-' + (Get-Date -Format "yyyyMMddHHmm") + '";')
[IO.File]::WriteAllText($sw, $swText, (New-Object Text.UTF8Encoding($false)))

# The app reads this list to know which clips exist.
$ids = @(Get-ChildItem $voiceDir -Filter *.mp3 | Where-Object { $_.BaseName -match "^[0-9a-f]{8}$" } | ForEach-Object { $_.BaseName } | Sort-Object)
[IO.File]::WriteAllText((Join-Path $voiceDir "index.json"), (ConvertTo-Json -InputObject @($ids) -Compress), (New-Object Text.UTF8Encoding($false)))
Write-Host ""
Write-Host "$($ids.Count) voice clips ready." -ForegroundColor Green
$pub = Read-Host "Put them online now so every device gets Sprout's new voice? (y/n)"
if ($pub -match "^[yY]") { & powershell -ExecutionPolicy Bypass -File (Join-Path (Get-Location) "publish.ps1") }
