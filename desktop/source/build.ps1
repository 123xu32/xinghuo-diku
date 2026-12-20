$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$old=(Resolve-Path -LiteralPath '../../../2026-12-17/8-0/work').Path
$v=(Resolve-Path -LiteralPath '../../../2026-12-16/8-0/work/v8').Path
$fx='C:\Windows\Microsoft.NET\Framework64\v4.0.30319'
$meta='C:\Windows\System32\WinMetadata'
node gen-music-tables.cjs
if($LASTEXITCODE){throw 'Music tables failed'}
$rt=(Get-ChildItem 'C:\Windows\Microsoft.NET\assembly\GAC_MSIL\System.Runtime' -Filter System.Runtime.dll -Recurse | Select-Object -First 1).FullName
& "$fx\csc.exe" /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 "/win32icon:$v\ember.ico" /out:Gamepad.exe /reference:System.dll /reference:System.Core.dll /reference:System.Web.Extensions.dll /reference:System.Drawing.dll /reference:System.Windows.Forms.dll "/reference:$meta\Windows.Gaming.winmd,$meta\Windows.Foundation.winmd,$rt,$fx\System.Runtime.WindowsRuntime.dll" "/resource:release-atlas.png,atlas" /resource:flow.js,game /resource:effects.bin,samples /resource:effects.json,index /resource:music0.bin,music0 /resource:music1.bin,music1 /resource:music2.bin,music2 "$v\JS.cs" Flow.cs Controllers.cs AudioBus.cs MusicTables.cs
if($LASTEXITCODE){throw 'Compile failed'}
