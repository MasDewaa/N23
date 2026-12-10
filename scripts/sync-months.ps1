param(
  [string]$SourceRoot = "C:\Users\LENOVO\Downloads\AssetsNadia",
  [string]$DestRoot = "C:\Users\LENOVO\filatov-customize-next\public\months",
  [string[]]$OnlyMonths = @("Januari")
)

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Storage.StorageFolder, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Storage.CreationCollisionOption, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapEncoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapTransform, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.ExifOrientationMode, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.ColorManagementMode, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapPixelFormat, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapAlphaMode, Windows.Graphics.Imaging, ContentType=WindowsRuntime]

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
})[0]
$asTaskAction = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'
})[0]

function AwaitOp($WinRtTask, $ResultType) {
  $netTask = $asTaskGeneric.MakeGenericMethod($ResultType).Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  return $netTask.Result
}
function AwaitAction($WinRtTask) {
  $netTask = $asTaskAction.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
}

function Convert-ImageToJpg([string]$SrcPath, [string]$DstDir, [string]$OutName, [int]$MaxDim = 1600) {
  if (-not (Test-Path $DstDir)) { New-Item -ItemType Directory -Path $DstDir -Force | Out-Null }
  $dstFolder = AwaitOp ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($DstDir)) ([Windows.Storage.StorageFolder])
  $srcFile = AwaitOp ([Windows.Storage.StorageFile]::GetFileFromPathAsync($SrcPath)) ([Windows.Storage.StorageFile])
  $inStream = AwaitOp ($srcFile.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $decoder = AwaitOp ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($inStream)) ([Windows.Graphics.Imaging.BitmapDecoder])

  $w = $decoder.OrientedPixelWidth
  $h = $decoder.OrientedPixelHeight
  $transform = New-Object Windows.Graphics.Imaging.BitmapTransform
  if ($w -gt $MaxDim -or $h -gt $MaxDim) {
    if ($w -ge $h) {
      $newW = $MaxDim
      $newH = [uint32][Math]::Round($h * ($MaxDim / $w))
    } else {
      $newH = $MaxDim
      $newW = [uint32][Math]::Round($w * ($MaxDim / $h))
    }
    if ($decoder.PixelWidth -ne $decoder.OrientedPixelWidth) {
      $transform.ScaledWidth = $newH
      $transform.ScaledHeight = $newW
    } else {
      $transform.ScaledWidth = $newW
      $transform.ScaledHeight = $newH
    }
  }

  $softBmp = AwaitOp ($decoder.GetSoftwareBitmapAsync(
    [Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8,
    [Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied,
    $transform,
    [Windows.Graphics.Imaging.ExifOrientationMode]::RespectExifOrientation,
    [Windows.Graphics.Imaging.ColorManagementMode]::ColorManageToSRgb
  )) ([Windows.Graphics.Imaging.SoftwareBitmap])

  $dstFile = AwaitOp ($dstFolder.CreateFileAsync($OutName, [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
  $outStream = AwaitOp ($dstFile.OpenAsync([Windows.Storage.FileAccessMode]::ReadWrite)) ([Windows.Storage.Streams.IRandomAccessStream])
  $encoder = AwaitOp ([Windows.Graphics.Imaging.BitmapEncoder]::CreateAsync([Windows.Graphics.Imaging.BitmapEncoder]::JpegEncoderId, $outStream)) ([Windows.Graphics.Imaging.BitmapEncoder])
  $encoder.SetSoftwareBitmap($softBmp)
  AwaitAction ($encoder.FlushAsync())

  $outStream.Dispose()
  $inStream.Dispose()
  $softBmp.Dispose()
}

$monthOrder = @(
  @{ num = "01"; name = "Januari" },
  @{ num = "02"; name = "Februari" },
  @{ num = "03"; name = "Maret" },
  @{ num = "04"; name = "April" },
  @{ num = "05"; name = "Mei" },
  @{ num = "06"; name = "Juni" },
  @{ num = "07"; name = "Juli" },
  @{ num = "08"; name = "Agustus" },
  @{ num = "09"; name = "September" },
  @{ num = "10"; name = "Oktober" },
  @{ num = "11"; name = "November" },
  @{ num = "12"; name = "Desember" }
)

$categories = @("Berdua", "Makan", "Progress")
$imageExts = @(".jpg", ".jpeg", ".png", ".heic", ".webp", ".avif")
$videoExts = @(".mp4", ".webm", ".mov", ".m4v")

$expandedMonths = @()
foreach ($item in $OnlyMonths) {
  $expandedMonths += ($item -split ",") | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne "" }
}

foreach ($m in $monthOrder) {
  if ($expandedMonths.Count -gt 0 -and ($expandedMonths -notcontains $m.name)) { continue }
  $srcMonth = Join-Path $SourceRoot $m.name
  if (-not (Test-Path $srcMonth)) { continue }

  $dstMonth = Join-Path $DestRoot $m.num
  if (-not (Test-Path $dstMonth)) { New-Item -ItemType Directory -Path $dstMonth -Force | Out-Null }

  foreach ($cat in $categories) {
    $srcCat = Join-Path $srcMonth $cat
    if (-not (Test-Path $srcCat)) { continue }
    $dstCat = Join-Path $dstMonth ($cat.ToLower())
    if (Test-Path $dstCat) { Remove-Item -Recurse -Force $dstCat }
    New-Item -ItemType Directory -Path $dstCat -Force | Out-Null

    $files = Get-ChildItem -Path $srcCat -File | Sort-Object Name
    $idx = 1
    foreach ($f in $files) {
      $ext = $f.Extension.ToLower()
      $pad = "{0:D2}" -f $idx
      if ($imageExts -contains $ext) {
        $outName = "$pad.jpg"
        Convert-ImageToJpg -SrcPath $f.FullName -DstDir $dstCat -OutName $outName -MaxDim 1400
        Write-Output "[$($m.num) $($m.name)/$cat] $($f.Name) -> $outName"
        $idx++
      } elseif ($videoExts -contains $ext) {
        $outName = "$pad$ext"
        Copy-Item -Path $f.FullName -Destination (Join-Path $dstCat $outName) -Force
        Write-Output "[$($m.num) $($m.name)/$cat] $($f.Name) -> $outName (video)"
        $idx++
      }
    }
  }
}
