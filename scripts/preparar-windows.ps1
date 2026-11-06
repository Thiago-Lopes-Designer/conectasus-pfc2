$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
if (-not (Test-Path '.env')) { Copy-Item '.env.example' '.env' }
npm.cmd ci
if ($LASTEXITCODE -ne 0) { throw 'Falha ao instalar dependências.' }
docker compose up -d --wait mysql
if ($LASTEXITCODE -ne 0) { throw 'O MySQL não iniciou. Confira o Docker Desktop.' }
npm.cmd run seed
if ($LASTEXITCODE -ne 0) { throw 'Falha na preparação/migração do banco.' }
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw 'Falha no build.' }
Write-Host 'Preparação concluída. Execute: npm.cmd start'
