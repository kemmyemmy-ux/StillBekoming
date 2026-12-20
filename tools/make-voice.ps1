# Makes Sprout's natural voice: turns every line in voice\lines.json into an
# mp3 clip once, using Grok's text-to-speech (or OpenAI's, if you prefer).
# The app then plays the clips offline, with no AI running. Run it again later
# and it only makes clips for new lines, so you only pay for what's new.
#
#   1. Hear sample voices first (costs well under a cent):
#        powershell -ExecutionPolicy Bypass -File tools\make-voice.ps1 -Try
#   2. Make every clip with the voice you liked:
#        powershell -ExecutionPolicy Bypass -File tools\make-voice.ps1 -Voice eve
#
# It asks for your API key each time and never saves it (or set XAI_API_KEY /
# OPENAI_API_KEY first). To use OpenAI instead: add -Provider openai -Voice coral
param(
  [ValidateSet("grok", "openai")][string]$Provider = "grok",
  [string]$Voice = "",
  [switch]$Try,
  [switch]$Redo,
  [double]$Speed = 0.92
)
Set-Location (Split-Path $PSScriptRoot -Parent)
$voiceDir = Join-Path (Get-Location) "voice"
$linesFile = Join-Path $voiceDir "lines.json"
if (-not $Voice) { $Voice = $(if ($Provider -eq "grok") { "eve" } else { "coral" }) }
$ProviderName = $(if ($Provider -eq "grok") { "Grok" } else { "OpenAI" })

# Grok languages for the World Words clips (Yoruba, Igbo, Hausa and Swahili
# aren't offered, so those are read from the sound-it-out spelling in English).
$GrokLang = @{ es = "es-ES"; fr = "fr"; zh = "zh"; ko = "ko" }

$OpenAIStyle = "Voice: a bright, bubbly, warm young woman who hosts a show for toddlers and preschoolers. " +
  "Tone: joyful, playful and encouraging, genuinely delighted, smiling as she speaks. " +
  "Pacing: slow and very clear for little kids, with gentle pauses, never rushed. " +
  "Use a natural, expressive sing-song lilt. Never sound flat or robotic. American English."
$Cheers = @("yes!", "you got it!", "great job!", "amazing!", "that's right!", "woo hoo!", "super!", "wonderful!", "freeze!", "ready, set, clean!", "halfway! keep going!")

function Get-Key {
  $envKey = $(if ($Provider -eq "grok") { $env:XAI_API_KEY } else { $env:OPENAI_API_KEY })
  if ($envKey) { return $envKey }
  $sec = Read-Host "Paste your $ProviderName API key (it won't show on screen)" -AsSecureString
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
}

# Grok has no written style instructions; it uses tags like <sing-song> and [giggle].
function Get-GrokText($l) {
  $t = $l.text
  if ($l.lang) { return $t }
  if ($l.key -like "lettersound:*") { return $t }
  if ($l.style -match "soothing") { return "<slow><soft>$t</soft></slow>" }
  if ($l.style -match "silly") { return "[giggle] <sing-song>$t</sing-song>" }
  if ($Cheers -contains $t.ToLower()) { return "<sing-song><higher-pitch>$t</higher-pitch></sing-song>" }
  return $t
}

function Send-Request($key, $uri, $bodyObj, $outFile) {
  $bytes = [Text.Encoding]::UTF8.GetBytes(($bodyObj | ConvertTo-Json -Compress -Depth 5))
  try {
    Invoke-WebRequest -Uri $uri -Method Post -Headers @{ Authorization = "Bearer $key" } `
      -ContentType "application/json; charset=utf-8" -Body $bytes -OutFile $outFile -UseBasicParsing -TimeoutSec 60
  } catch {
    # Pull out the server's own explanation, which PowerShell hides.
    $detail = ""
    $resp = $_.Exception.Response
    if ($resp) { try { $detail = (New-Object IO.StreamReader($resp.GetResponseStream())).ReadToEnd() } catch {} }
    $code = 0; if ($resp) { $code = [int]$resp.StatusCode }
    throw ("HTTP $code " + $detail)
  }
}

# If Grok turns down a request, try simpler versions of it (fewer options,
# then no voice tags) and stick with whatever works.
$script:GrokLevel = 0
function Get-GrokBody($l, $voiceName, $level) {
  $lang = "en"; if ($l.lang -and $GrokLang[$l.lang]) { $lang = $GrokLang[$l.lang] }
  $text = $(if ($level -ge 3) { $l.text } else { Get-GrokText $l })
  $body = @{ text = $text; voice_id = $voiceName; language = $lang }
  if ($level -lt 2) { $sp = $Speed; if ($l.style -match "soothing") { $sp = [math]::Max(0.7, $Speed - 0.12) }; $body.speed = [math]::Round($sp, 2) }
  if ($level -lt 1) { $body.output_format = @{ codec = "mp3"; sample_rate = 24000; bit_rate = 64000 } }
  return $body
}
function Send-Grok($key, $l, $voiceName, $outFile) {
  while ($true) {
    try { Send-Request $key "https://api.grok.com/v1/tts" (Get-GrokBody $l $voiceName $script:GrokLevel) $outFile; return }
    catch {
      $m = $_.Exception.Message
      if ($m -match "^HTTP 400" -and $script:GrokLevel -lt 3) {
        $script:GrokLevel++
        Write-Host "  Grok said: $m" -ForegroundColor DarkYellow
        Write-Host "  Trying a simpler request (step $($script:GrokLevel) of 3)..." -ForegroundColor DarkYellow
        continue
      }
      throw
    }
  }
}

function New-Clip($key, $l, $voiceName, $outFile) {
  for ($attempt = 1; $attempt -le 3; $attempt++) {
    try {
      if ($Provider -eq "grok") {
        Send-Grok $key $l $voiceName $outFile
      } else {
        $instr = $OpenAIStyle; if ($l.style) { $instr = $instr + " " + $l.style }
        Send-Request $key "https://api.openai.com/v1/audio/speech" @{ model = "gpt-4o-mini-tts"; voice = $voiceName; input = $l.text; instructions = $instr; response_format = "mp3" } $outFile
      }
      if ((Get-Item $outFile).Length -lt 500) { throw "The clip came back empty." }
      return $true
    } catch {
      $msg = $_.Exception.Message
      if ($_.ErrorDetails -and $_.ErrorDetails.Message) { $msg = $_.ErrorDetails.Message }
      if ($msg -match "HTTP 401|HTTP 403|invalid_api_key|Incorrect API key") { Write-Host "$ProviderName says the API key isn't right. Check it and run again." -ForegroundColor Red; exit 1 }
      if ($msg -match "HTTP 402|HTTP 429.*(credit|quota)|insufficient|quota|billing|credits") { Write-Host "$ProviderName says the account needs API credit. Add some in its developer console and run again." -ForegroundColor Red; exit 1 }
      if ($msg -match "HTTP 404" -and $script:TryMode) { Write-Host "  Skipping $voiceName (Grok doesn't have it)." -ForegroundColor DarkYellow; return $false }
      if ($msg -match "HTTP 404") { Write-Host "$ProviderName doesn't know a voice called '$voiceName'. Run with -Try to see the voice names." -ForegroundColor Red; exit 1 }
      Write-Host "  Problem (try $attempt of 3): $msg" -ForegroundColor Yellow
      if (Test-Path $outFile) { Remove-Item $outFile -Force -ErrorAction SilentlyContinue }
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
  $sample = [pscustomobject]@{ key = "try"; text = "Hi friends! I'm Sprout! Can you find something red? Yes! You got it! Woo hoo!" }
  $voices = $(if ($Provider -eq "grok") { @("eve", "ara", "luna", "celeste", "carina", "iris", "lux", "ursa") } else { @("coral", "shimmer", "nova", "sage", "ballad") })
  if ($Provider -eq "grok") {
    try {
      $list = Invoke-RestMethod -Uri "https://api.grok.com/v1/tts/voices" -Headers @{ Authorization = "Bearer $key" } -UseBasicParsing -TimeoutSec 30
      $items = $(if ($list.voices) { $list.voices } elseif ($list.data) { $list.data } else { $list })
      $avail = @($items | ForEach-Object { $(if ($_.voice_id) { $_.voice_id } elseif ($_.id) { $_.id } else { $_ }) } | Where-Object { $_ -is [string] })
      if ($avail.Count) {
        Write-Host ("Grok voices on your account: " + ($avail -join ", "))
        $pick = @($voices | Where-Object { $avail -contains $_ })
        $voices = @($pick + @($avail | Where-Object { $pick -notcontains $_ })) | Select-Object -First 8
      }
    } catch { Write-Host "  (Couldn't list Grok's voices, trying the usual names.)" -ForegroundColor DarkYellow }
  }
  foreach ($v in $voices) {
    Write-Host "Making a sample with $v..."
    if ($Provider -eq "grok") { $sample.text = "<sing-song>Hi friends!</sing-song> I'm Sprout! [giggle] Can you find something red? <higher-pitch>Yes! You got it!</higher-pitch> Woo hoo!" }
    $script:TryMode = $true
    New-Clip $key $sample $v (Join-Path $tryDir "$v.mp3") | Out-Null
  }
  Write-Host ""
  Write-Host "Done. Listen to the samples in the folder that just opened, then run this again with the one you like, for example:" -ForegroundColor Green
  Write-Host "  powershell -ExecutionPolicy Bypass -File tools\make-voice.ps1 -Voice $($voices[1])"
  Start-Process $tryDir
  exit 0
}

$todo = @($lines | Where-Object { $Redo -or -not (Test-Path (Join-Path $voiceDir "$($_.id).mp3")) })
if ($todo.Count -eq 0) { Write-Host "Every line already has a clip. Nothing to do." -ForegroundColor Green }
else {
  $chars = ($todo | ForEach-Object { $_.text.Length } | Measure-Object -Sum).Sum
  if ($Provider -eq "grok") { $cost = [math]::Max(0.01, [math]::Round($chars * 1.3 * 15 / 1000000, 2)); $rate = "`$15 per million characters" }
  else { $cost = [math]::Max(0.01, [math]::Round($chars / 900 * 0.015 + 0.01, 2)); $rate = "about 1.5 cents a minute" }
  Write-Host "$($todo.Count) clips to make with $ProviderName's '$Voice' voice ($chars characters)." -ForegroundColor Cyan
  Write-Host "At $ProviderName's published price ($rate) that's roughly `$$cost. Check its developer console for current pricing."
  $ok = Read-Host "Go ahead? (y/n)"
  if ($ok -notmatch "^[yY]") { exit 0 }
  $key = Get-Key
  $i = 0; $failed = 0
  foreach ($l in $todo) {
    $i++
    Write-Host ("[{0}/{1}] {2}" -f $i, $todo.Count, $l.text)
    if (-not (New-Clip $key $l $Voice (Join-Path $voiceDir "$($l.id).mp3"))) { $failed++ }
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
