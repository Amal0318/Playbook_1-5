$enc = [System.Text.Encoding]::UTF8

# Fix bookpage.css — emoji in CSS content: properties and comment
$f = 'd:\Programs\DT_Palybook\src\styles\bookpage.css'
$c = $enc.GetString([System.IO.File]::ReadAllBytes($f))
$c = $c -replace "GAME ANIMATIONS", "GAME ANIMATIONS"  # no-op to test
# scene backgrounds - replace emoji content with step numbers
$c = $c -replace [regex]::Escape("content: '" + [char]0xD83C + [char]0xDFAF + "';"), "content: '01';"  # 🎯
$c = $c -replace [regex]::Escape("content: '" + [char]0xD83D + [char]0xDD0D + "';"), "content: '02';"  # 🔍
$c = $c -replace [regex]::Escape("content: '" + [char]0xD83D + [char]0xDC64 + "';"), "content: '03';"  # 👤
$c = $c -replace [regex]::Escape("content: '" + [char]0xD83D + [char]0xDC96 + "';"), "content: '04';"  # 💖
$c = $c -replace [regex]::Escape("content: '" + [char]0xD83D + [char]0xDCA1 + "';"), "content: '05';"  # 💡
$c = $c -replace [regex]::Escape("content: '" + [char]0x2705 + "';"), "content: '06';"                  # ✅
$c = $c -replace [regex]::Escape("content: '" + [char]0xD83C + [char]0xDFC6 + "';"), "content: '07';"  # 🏆
# 🎮 in GAME ANIMATIONS comment
$c = $c -replace [regex]::Escape([char]0xD83C.ToString() + [char]0xDFAE.ToString() + " GAME"), "GAME"
[System.IO.File]::WriteAllBytes($f, $enc.GetBytes($c))
Write-Host "bookpage.css done"

# Fix Completion.jsx — checkmark ✓ in span
$f = 'd:\Programs\DT_Palybook\src\pages\Completion.jsx'
$c = $enc.GetString([System.IO.File]::ReadAllBytes($f))
$c = $c -replace [regex]::Escape("<span className=`"cp-step-check`">" + [char]0x2713 + "</span>"), "<span className=`"cp-step-check`">v</span>"
[System.IO.File]::WriteAllBytes($f, $enc.GetBytes($c))
Write-Host "Completion.jsx done"

# Fix ValidateIdeas.jsx — ✓ and ✗  
$f = 'd:\Programs\DT_Palybook\src\pages\ValidateIdeas.jsx'
$c = $enc.GetString([System.IO.File]::ReadAllBytes($f))
$c = $c -replace [regex]::Escape([char]0x2713 + " Solves Problem?"), "Solves Problem?"
$c = $c -replace [regex]::Escape("<span className=`"radio-text`">" + [char]0x2713 + " Yes!</span>"), "<span className=`"radio-text`">Yes</span>"
$c = $c -replace [regex]::Escape("<span className=`"radio-text`">" + [char]0x2717 + " No</span>"), "<span className=`"radio-text`">No</span>"
[System.IO.File]::WriteAllBytes($f, $enc.GetBytes($c))
Write-Host "ValidateIdeas.jsx done"

# Fix bookpage.css progress step ✓
$f = 'd:\Programs\DT_Palybook\src\styles\bookpage.css'
$c = $enc.GetString([System.IO.File]::ReadAllBytes($f))
$c = $c -replace [regex]::Escape("content: '" + [char]0x2713 + "';"), "content: 'v';"
[System.IO.File]::WriteAllBytes($f, $enc.GetBytes($c))
Write-Host "bookpage.css checkmark done"

Write-Host "All done"
