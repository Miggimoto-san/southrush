# Helpers for the packages: pictures of the icon, and .tar.gz files that keep the "may be started" mark for Linux and macOS.
Add-Type -AssemblyName System.Drawing
$utf8 = New-Object Text.UTF8Encoding $false

# The largest picture inside southrush.ico, as PNG
function Get-IconPng([string]$Ico) {
  $b = [IO.File]::ReadAllBytes($Ico); $size = [BitConverter]::ToInt32($b, 14); $at = [BitConverter]::ToInt32($b, 18)
  $png = New-Object byte[] $size; [Array]::Copy($b, $at, $png, 0, $size); , $png }

# The same picture in another size; $Fill (0 to 1) leaves room at the edge, $Back paints a background
function New-IconPng([byte[]]$Png, [int]$Size, [double]$Fill = 1, [string]$Back = '') {
  $in = New-Object IO.MemoryStream (, $Png); $img = [Drawing.Image]::FromStream($in); $bmp = New-Object Drawing.Bitmap $Size, $Size; $g = [Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; if ($Back) { $g.Clear([Drawing.ColorTranslator]::FromHtml($Back)) }
  $s = [int]($Size * $Fill); $o = [int](($Size - $s) / 2); $g.DrawImage($img, $o, $o, $s, $s); $g.Dispose()
  $out = New-Object IO.MemoryStream; $bmp.Save($out, [Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose(); $img.Dispose(); , $out.ToArray() }

# $Files: list of @{ Name; Data (bytes); Run (true for programs) }
function Write-TarGz([string]$Out, $Files) {
  $fs = [IO.File]::Create($Out); $gz = New-Object IO.Compression.GZipStream $fs, ([IO.Compression.CompressionLevel]::Optimal)
  $time = [Convert]::ToString([int64]([DateTime]::UtcNow - [DateTime]'1970-01-01').TotalSeconds, 8).PadLeft(11, '0'); $made = @{}
  $entry = { param($name, [byte[]]$data, $mode, $type)
    if ($name.Length -gt 99) { throw "Name too long: $name" }
    $h = New-Object byte[] 512; $put = { param($text, $pos) $x = [Text.Encoding]::ASCII.GetBytes($text); [Array]::Copy($x, 0, $h, $pos, $x.Length) }
    & $put $name 0; & $put $mode 100; & $put '0000000' 108; & $put '0000000' 116; & $put ([Convert]::ToString([int64]$data.Length, 8).PadLeft(11, '0')) 124; & $put $time 136
    & $put '        ' 148; & $put $type 156; & $put 'ustar' 257; & $put '00' 263
    $sum = 0; foreach ($v in $h) { $sum += $v }; & $put ([Convert]::ToString($sum, 8).PadLeft(6, '0')) 148; $h[154] = 0
    $gz.Write($h, 0, 512); if ($data.Length) { $gz.Write($data, 0, $data.Length); $rest = (512 - $data.Length % 512) % 512; if ($rest) { $gz.Write((New-Object byte[] $rest), 0, $rest) } } }
  foreach ($f in $Files) {
    $parts = $f.Name.Split('/'); for ($i = 1; $i -lt $parts.Count; $i++) { $d = ($parts[0..($i - 1)] -join '/') + '/'; if (!$made[$d]) { $made[$d] = 1; & $entry $d (New-Object byte[] 0) '0000755' '5' } }
    & $entry $f.Name $f.Data $(if ($f.Run) { '0000755' } else { '0000644' }) '0' }
  $gz.Write((New-Object byte[] 1024), 0, 1024); $gz.Close(); $fs.Close() }

# A text file with the line ends of Linux and macOS
function Get-TextBytes([string]$Path) { , $utf8.GetBytes([IO.File]::ReadAllText($Path).Replace("`r`n", "`n")) }
