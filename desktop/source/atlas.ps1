$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
Add-Type -AssemblyName System.Drawing
$base = [Drawing.Bitmap]::new((Resolve-Path '../../../2026-12-17/8-0/work/cast.png').Path)
$old = [Drawing.Bitmap]::new((Resolve-Path '../../../2026-12-16/8-0/work/boss/atlas.png').Path)
try {
 if ($base.Width -ne 1440 -or $base.Height -ne 5580 -or $old.Width -ne 480 -or $old.Height -ne 6424) { throw 'Unexpected atlas dimensions' }
 $merged = [Drawing.Bitmap]::new($base.Width,6904,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
 $crop = $old.Clone([Drawing.Rectangle]::new(0,5100,480,1324),[Drawing.Imaging.PixelFormat]::Format32bppArgb)
 $gfx = [Drawing.Graphics]::FromImage($merged)
 try {
  $gfx.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceCopy
  $gfx.DrawImageUnscaled($base,0,0)
  $gfx.DrawImageUnscaled($crop,0,5580)
  $merged.Save((Join-Path $PSScriptRoot 'release-atlas.png'),[Drawing.Imaging.ImageFormat]::Png)
 } finally { $gfx.Dispose(); $crop.Dispose(); $merged.Dispose() }
} finally { $base.Dispose(); $old.Dispose() }