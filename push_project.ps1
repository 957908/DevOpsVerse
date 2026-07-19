Write-Host "DevOpsVerse GitHub Push Helper" -ForegroundColor Cyan
Write-Host "Attempting to push commits to https://github.com/957908/Devops-New.git..." -ForegroundColor Yellow

# Execute git push
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✔ Code successfully pushed to GitHub!" -ForegroundColor Green
} else {
    Write-Host "`n❌ Push failed. Please read the error message above." -ForegroundColor Red
}

Write-Host "`nPress any key to close this window..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
