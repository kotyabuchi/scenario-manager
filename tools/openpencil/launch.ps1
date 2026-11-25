$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$pencilExecutable = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'OpenPencil\OpenPencil.exe'
if (-not (Test-Path -LiteralPath $pencilExecutable)) {
  $pencilExecutable = Join-Path $env:USERPROFILE 'AppData\Local\OpenPencil\OpenPencil.exe'
}
if (-not (Test-Path -LiteralPath $pencilExecutable)) {
  $pencilExecutable = Join-Path $env:USERPROFILE 'AppData\Local\Packages\OpenAI.Codex_2p2nqsd0c76g0\LocalCache\Local\OpenPencil\OpenPencil.exe'
}
if (-not (Test-Path -LiteralPath $pencilExecutable)) { throw 'OpenPencil 0.16.0をインストールしてください。' }
if ((Get-Item -LiteralPath $pencilExecutable).VersionInfo.ProductVersion -ne '0.16.0') { throw 'デスクトップとCLI/MCPを同じ固定バージョンに揃えてください。' }
$env:PORT = '17600'
$env:OPENPENCIL_MCP_ROOT = $projectRoot
$env:OPENPENCIL_MCP_DISCOVERY_PATH = Join-Path $PSScriptRoot 'runtime\mcp.json'
New-Item -ItemType Directory -Path (Join-Path $PSScriptRoot 'runtime') -Force | Out-Null
try {
  $serverHealth = Invoke-RestMethod -Uri 'http://127.0.0.1:17600/health' -TimeoutSec 2
  if ($serverHealth.version -ne '0.16.0') { throw '17600番に異なるバージョンのサーバーがあります。' }
} catch [System.Net.WebException] {
  $serverScript = Join-Path $PSScriptRoot 'server.mjs'
  Start-Process -FilePath (Get-Command node).Source -ArgumentList ('"{0}"' -f $serverScript) -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $PSScriptRoot 'runtime\server.log') -RedirectStandardError (Join-Path $PSScriptRoot 'runtime\server.error.log')
}
Start-Process -FilePath $pencilExecutable -WorkingDirectory $projectRoot -WindowStyle Hidden
Write-Output 'OpenPencilを起動しました。設定→MCPで接続状態を確認できます。'
