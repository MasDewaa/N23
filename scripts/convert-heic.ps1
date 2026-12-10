# Convert all .HEIC photos from a source folder into public/photos/01.jpg .. 12.jpg
param(
  [string]$SourceDir = "C:\Users\LENOVO\Downloads\asset",
  [string]$DestDir = "C:\Users\LENOVO\filatov-customize-next\public\photos"
)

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

$dstFolder = AwaitOp ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($DestDir)) ([Windows.Storage.StorageFolder])
$heicFiles = Get-ChildItem -Path $SourceDir -Filter "*.HEIC" | Sort-Object Name
$idx = 1
foreach ($f in $heicFiles) {
  if ($idx -gt 12) { break }
  $outName = ("{0:D2}.jpg" -f $idx)
  $srcFile = AwaitOp ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f.FullName)) ([Windows.Storage.StorageFile])
  $inStream = AwaitOp ($srcFile.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $decoder = AwaitOp ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($inStream)) ([Windows.Graphics.Imaging.BitmapDecoder])

  $w = $decoder.OrientedPixelWidth
  $h = $decoder.OrientedPixelHeight
  $maxDim = 1600
  $transform = New-Object Windows.Graphics.Imaging.BitmapTransform
  if ($w -gt $maxDim -or $h -gt $maxDim) {
    if ($w -ge $h) {
      $newW = $maxDim
      $newH = [uint32][Math]::Round($h * ($maxDim / $w))
    } else {
      $newH = $maxDim
      $newW = [uint32][Math]::Round($w * ($maxDim / $h))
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

  $dstFile = AwaitOp ($dstFolder.CreateFileAsync($outName, [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
  $outStream = AwaitOp ($dstFile.OpenAsync([Windows.Storage.FileAccessMode]::ReadWrite)) ([Windows.Storage.Streams.IRandomAccessStream])
  $encoder = AwaitOp ([Windows.Graphics.Imaging.BitmapEncoder]::CreateAsync([Windows.Graphics.Imaging.BitmapEncoder]::JpegEncoderId, $outStream)) ([Windows.Graphics.Imaging.BitmapEncoder])
  $encoder.SetSoftwareBitmap($softBmp)
  AwaitAction ($encoder.FlushAsync())

  $outStream.Dispose()
  $inStream.Dispose()
  $softBmp.Dispose()
  Write-Output "Converted $($f.Name) -> $outName"
  $idx++
}
