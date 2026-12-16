$Target = Join-Path $env:USERPROFILE ".agents\skills"
New-Item -ItemType Directory -Force -Path $Target | Out-Null
Copy-Item -Path ".\skills\*" -Destination $Target -Recurse -Force
Write-Host "Installed all web-harness skills (web-harness, hallmark, motionsites-creative, reverse-engineer-ui) to $Target"
