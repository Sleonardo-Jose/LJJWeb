#!/usr/bin/env powershell
# Script para remover Google Analytics e adicionar carregador condicional

Set-Location "D:\Projetos\LJJ-Web\site"

# Script de carregamento condicional
$loadGAScript = '<script src="load-ga.js" defer></script>'

$processedCount = 0
$modifiedCount = 0

$htmlFiles = Get-ChildItem -Path . -Filter "*.html" -File

Write-Host "Processando $($htmlFiles.Count) arquivos HTML..." -ForegroundColor Cyan

foreach ($file in $htmlFiles) {
    try {
        $content = Get-Content -Path $file.FullName -Raw
        $modified = $false
        
        # Remover script do Google Analytics
        $oldGAScript1 = '<script async src="https://www.googletagmanager.com/gtag/js?id=G-BW9MFT0JSD"></script>'
        $oldGAScript2 = '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","G-BW9MFT0JSD");(function(){function L(m){try{gtag("event","generate_lead",{method:m,page_path:location.pathname})}catch(e){}}document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(a&&a.href&&a.href.indexOf("wa.me")>-1)L("whatsapp_link")},true);var o=window.open;window.open=function(u){if(typeof u==="string"&&u.indexOf("wa.me")>-1)L("whatsapp_form");return o.apply(window,arguments)}})();</script>'
        
        if ($content -match [regex]::Escape($oldGAScript1)) {
            $content = $content -replace [regex]::Escape($oldGAScript1), ''
            $modified = $true
        }
        
        if ($content -match [regex]::Escape($oldGAScript2)) {
            $content = $content -replace [regex]::Escape($oldGAScript2), ''
            $modified = $true
        }
        
        # Adicionar script de carregamento condicional antes de </head>
        if ($content -notmatch "load-ga.js") {
            $headClosePos = $content.LastIndexOf('</head>')
            if ($headClosePos -gt 0) {
                $content = $content.Insert($headClosePos, "`n$loadGAScript`n")
                $modified = $true
            }
        }
        
        if ($modified) {
            Set-Content -Path $file.FullName -Value $content -Encoding UTF8
            $modifiedCount++
        }
        
        $processedCount++
        
    } catch {
        Write-Host "Erro ao processar $($file.Name): $_" -ForegroundColor Red
    }
}

Write-Host "Processados: $processedCount arquivos" -ForegroundColor Green
Write-Host "Modificados: $modifiedCount arquivos" -ForegroundColor Green
