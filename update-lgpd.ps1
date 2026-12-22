#!/usr/bin/env powershell
# Script para atualizar todas as páginas HTML com conformidade LGPD
# 
# Este script:
# 1. Adiciona link para lgpd-cookies.css em todos os <head>
# 2. Adiciona o banner de cookies antes de </body>
# 3. Adiciona link para Política de Privacidade no rodapé
# 4. Modifica o Google Analytics para carregar apenas com consentimento

param()

Set-Location "D:\Projetos\LJJ-Web\site"

# Banner HTML a ser inserido
$bannerHtml = @'

<!-- Banner de Consentimento LGPD -->
<div id="lgpd-banner" class="lgpd-banner" role="alert" aria-live="polite" hidden>
    <div class="lgpd-content">
        <h3>🍪 Nós usamos cookies</h3>
        <p>Utilizamos cookies para melhorar sua experiência. <a href="politica-de-privacidade.html">Saiba mais</a></p>
        <div class="lgpd-buttons">
            <button id="lgpd-accept" class="lgpd-btn accept" type="button">Aceitar todos</button>
            <button id="lgpd-reject" class="lgpd-btn reject" type="button">Rejeitar não essenciais</button>
            <button id="lgpd-customize" class="lgpd-btn customize" type="button">Personalizar</button>
        </div>
        <p class="lgpd-required">Cookies essenciais são sempre utilizados.</p>
    </div>
    <button id="lgpd-close" class="lgpd-close" type="button" aria-label="Fechar">×</button>
</div>

<!-- Modal de Personalização -->
<div id="lgpd-modal" class="lgpd-modal" role="dialog" aria-labelledby="lgpd-modal-title" hidden>
    <div class="lgpd-modal-overlay"></div>
    <div class="lgpd-modal-content">
        <h3 id="lgpd-modal-title">Personalizar preferências de cookies</h3>
        <p>Selecione os tipos de cookies que deseja aceitar:</p>
        
        <div class="lgpd-cookie-category">
            <div class="lgpd-category-header">
                <h4>Cookies Essenciais</h4>
                <span class="lgpd-badge required">Obrigatório</span>
            </div>
            <p>Necessários para o funcionamento básico do site.</p>
            <label class="lgpd-toggle disabled">
                <span>Cookies essenciais</span>
                <span class="lgpd-switch disabled"></span>
            </label>
        </div>

        <div class="lgpd-cookie-category">
            <div class="lgpd-category-header">
                <h4>Cookies de Análise</h4>
            </div>
            <p>Nos ajudam a entender como você usa o site.</p>
            <label class="lgpd-toggle">
                <input type="checkbox" id="lgpd-analytics" checked>
                <span>Cookies de análise (Google Analytics)</span>
                <span class="lgpd-switch"></span>
            </label>
        </div>

        <div class="lgpd-modal-actions">
            <button id="lgpd-save-prefs" class="lgpd-btn accept" type="button">Salvar preferências</button>
            <button id="lgpd-accept-all-modal" class="lgpd-btn accept" type="button">Aceitar todos</button>
        </div>
        
        <a href="politica-de-privacidade.html#cookies" class="lgpd-modal-link">Ver detalhes sobre cookies</a>
    </div>
</div>

'@

# Script JS a ser inserido
$scriptHtml = '<script src="lgpd-cookies.js" defer></script>'

# CSS a ser inserido
$cssLink = '<link rel="stylesheet" href="lgpd-cookies.css">'

# Link para política de privacidade no rodapé
$privacyLink = '<a href="politica-de-privacidade.html">Política de Privacidade</a>'

# Contador de arquivos processados
$processedCount = 0
$modifiedCount = 0

# Obter todos os arquivos HTML na raiz
$htmlFiles = Get-ChildItem -Path . -Filter "*.html" -File | Where-Object { $_.Name -ne "politica-de-privacidade.html" }

Write-Host "Encontrados $($htmlFiles.Count) arquivos HTML para atualizar..." -ForegroundColor Cyan

foreach ($file in $htmlFiles) {
    try {
        $content = Get-Content -Path $file.FullName -Raw
        $modified = $false
        
        # 1. Adicionar CSS do banner (após o último link de stylesheet existente)
        if ($content -notmatch "lgpd-cookies.css") {
            # Encontrar a última tag link de stylesheet
            $lastLinkPos = $content.LastIndexOf('<link rel="stylesheet"')
            if ($lastLinkPos -gt 0) {
                # Encontrar o fechamento da tag
                $nextTagPos = $content.IndexOf('>', $lastLinkPos)
                if ($nextTagPos -gt 0) {
                    $nextTagPos = $content.IndexOf('
', $nextTagPos)
                    if ($nextTagPos -gt 0) {
                        $content = $content.Insert($nextTagPos + 1, "`n$cssLink`n")
                        $modified = $true
                    }
                }
            } else {
                # Se não encontrar, adicionar antes do fechamento do head
                $headClosePos = $content.IndexOf('</head>')
                if ($headClosePos -gt 0) {
                    $content = $content.Insert($headClosePos, "`n$cssLink`n")
                    $modified = $true
                }
            }
        }
        
        # 2. Adicionar banner antes de </body>
        if ($content -notmatch "lgpd-banner") {
            $bodyClosePos = $content.LastIndexOf('</body>')
            if ($bodyClosePos -gt 0) {
                $content = $content.Insert($bodyClosePos, $bannerHtml)
                $modified = $true
            }
        }
        
        # 3. Adicionar script antes de </body>
        if ($content -notmatch "lgpd-cookies.js") {
            $bodyClosePos = $content.LastIndexOf('</body>')
            if ($bodyClosePos -gt 0) {
                $content = $content.Insert($bodyClosePos, "`n$scriptHtml`n")
                $modified = $true
            }
        }
        
        # 4. Adicionar link para política de privacidade no rodapé
        # Procurar pela linha com Termos de Uso
        if ($content -match "Termos de Uso") {
            $termsPos = $content.IndexOf('Termos de Uso')
            if ($termsPos -gt 0) {
                # Encontrar o final da tag de link dos Termos
                $linkClosePos = $content.IndexOf('</a>', $termsPos)
                if ($linkClosePos -gt 0) {
                    # Inserir o link da política de privacidade
                    $insertPos = $linkClosePos + 4
                    $separator = $content.Substring($insertPos, 5)
                    if ($separator -notmatch '\|') {
                        $content = $content.Insert($insertPos, " | ")
                        $insertPos += 3
                    }
                    $content = $content.Insert($insertPos, " $privacyLink")
                    $modified = $true
                }
            }
        } else {
            # Se não tiver Termos de Uso, adicionar no copyright
            if ($content -match "Todos os direitos reservados") {
                $copyrightPos = $content.IndexOf('Todos os direitos reservados')
                if ($copyrightPos -gt 0) {
                    $lineEndPos = $content.IndexOf('</p>', $copyrightPos)
                    if ($lineEndPos -gt 0) {
                        $content = $content.Insert($lineEndPos, " | $privacyLink")
                        $modified = $true
                    }
                }
            }
        }
        
        # 5. Modificar o Google Analytics para carregar apenas com consentimento
        # Remover o script async e substitui por carregamento condicional
        if ($content -match 'www.googletagmanager.com/gtag/js') {
            # Remover o script do GA
            $content = $content -replace '<script async src="https://www.googletagmanager.com/gtag/js\?id=G-BW9MFT0JSD"></script>', ''
            $content = $content -replace '<script>window.dataLayer=window.dataLayer\|\|\[\);function gtag\(\)\{dataLayer.push\(arguments\)\}gtag\("js",new Date\(\)\);gtag\("config","G-BW9MFT0JSD"\);.*?</script>', ''
            $modified = $true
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
