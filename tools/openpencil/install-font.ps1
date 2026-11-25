$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$fontSpec = Get-Content -LiteralPath (Join-Path $projectRoot 'docs\designs\openpencil\font.json') -Raw | ConvertFrom-Json
$fontSource = [IO.Path]::GetFullPath((Join-Path $projectRoot $fontSpec.file))
if (-not $fontSource.StartsWith($projectRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'リポジトリ外のフォントは扱いません。' }
function Get-PinnedFontHash([string]$Path) {
  $algorithm = [Security.Cryptography.SHA256]::Create()
  try { return [BitConverter]::ToString($algorithm.ComputeHash([IO.File]::ReadAllBytes($Path))).Replace('-', '').ToLowerInvariant() } finally { $algorithm.Dispose() }
}
if ((Get-PinnedFontHash $fontSource) -ne $fontSpec.sha256) { throw 'pnpm design:fonts で固定フォントを取得してください。' }
$fontDirectory = Join-Path $env:USERPROFILE 'AppData\Local\Microsoft\Windows\Fonts'
$fontDestination = Join-Path $fontDirectory 'ScenarioManager-NotoSansJP.ttf'
New-Item -ItemType Directory -Path $fontDirectory -Force | Out-Null
if (Test-Path -LiteralPath $fontDestination) {
  if ((Get-PinnedFontHash $fontDestination) -ne $fontSpec.sha256) { throw '同名の別フォントがあるため上書きしません。' }
} else { Copy-Item -LiteralPath $fontSource -Destination $fontDestination }
Copy-Item -LiteralPath (Join-Path ([IO.Path]::GetDirectoryName($fontSource)) 'OFL.txt') -Destination (Join-Path $fontDirectory 'ScenarioManager-NotoSansJP-OFL.txt') -Force
$fontRegistry = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
New-Item -Path $fontRegistry -Force | Out-Null
New-ItemProperty -Path $fontRegistry -Name 'Noto Sans JP Scenario Manager (TrueType)' -PropertyType String -Value $fontDestination -Force | Out-Null
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class ScenarioManagerFontResource {
  [DllImport("gdi32.dll", CharSet = CharSet.Unicode)] public static extern int AddFontResourceEx(string path, uint flags, IntPtr reserved);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessageTimeout(IntPtr window, uint message, IntPtr wparam, IntPtr lparam, uint flags, uint timeout, out IntPtr result);
}
'@
$registeredFaces = [ScenarioManagerFontResource]::AddFontResourceEx($fontDestination, 0, [IntPtr]::Zero)
$fontMessageResult = [IntPtr]::Zero
[ScenarioManagerFontResource]::SendMessageTimeout([IntPtr]0xffff, 0x001D, [IntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]$fontMessageResult) | Out-Null
Write-Output ('固定フォントを現在のユーザーに登録しました: {0} / faces={1}' -f $fontDestination, $registeredFaces)
