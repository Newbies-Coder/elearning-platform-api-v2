Write-Host "Recreating index: categories"
try { Invoke-RestMethod -Method Delete -Uri "http://localhost:9200/categories" } catch {}
$body = Get-Content -Raw ".\scripts\es\categories.index.json"
Invoke-RestMethod -Method Put -Uri "http://localhost:9200/categories" -ContentType "application/json" -Body $body
