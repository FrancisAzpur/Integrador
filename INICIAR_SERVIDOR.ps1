# ==========================================
# SCRIPT DE INICIO - SISTEMA LOS PORTALES
# ==========================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   SISTEMA DE ESTACIONAMIENTO" -ForegroundColor Cyan
Write-Host "        LOS PORTALES v2.0" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Ir al directorio del backend
$backendPath = "D:\Francis Miles\UTP\CURSOS\INTEGRADOR SISTEMAS SOFTWARE\CodigoPortales\Estacionamiento_Los_Portales\code\int\backend"

if (Test-Path $backendPath) {
    Write-Host "📁 Accediendo al directorio del backend..." -ForegroundColor Green
    Set-Location $backendPath
} else {
    Write-Host "❌ ERROR: No se encuentra el directorio del backend" -ForegroundColor Red
    Write-Host "   Ruta: $backendPath" -ForegroundColor Yellow
    exit 1
}

# Verificar si node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "⚠️ node_modules no encontrado, instalando dependencias..." -ForegroundColor Yellow
    npm install
    Write-Host "✅ Dependencias instaladas" -ForegroundColor Green
}

# Liberar puerto 3000 si está ocupado
Write-Host "🔍 Verificando puerto 3000..." -ForegroundColor Cyan
$process = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess

if ($process) {
    Write-Host "⚠️ Puerto 3000 ocupado por proceso $process, liberando..." -ForegroundColor Yellow
    Stop-Process -Id $process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Write-Host "✅ Puerto 3000 liberado" -ForegroundColor Green
} else {
    Write-Host "✅ Puerto 3000 disponible" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🚀 ARRANCANDO SERVIDOR..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📍 URL del servidor: http://localhost:3000" -ForegroundColor Yellow
Write-Host "📍 Health check: http://localhost:3000/health" -ForegroundColor Yellow
Write-Host ""
Write-Host "⚠️ Para detener el servidor: Presiona Ctrl + C" -ForegroundColor Yellow
Write-Host ""

# Arrancar el servidor (método directo)
node app.js
