Write-Host "Recreating index: courses"
try { Invoke-RestMethod -Method Delete -Uri "http://localhost:9200/courses" } catch {}
$body = Get-Content -Raw ".\scripts\es\courses.index.json"
Invoke-RestMethod -Method Put -Uri "http://localhost:9200/courses" -ContentType "application/json" -Body $body
