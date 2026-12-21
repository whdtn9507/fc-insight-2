# recognize.ps1 | ocr.mjs 전용 Windows 한국어 OCR. 표준 입력의 PNG를 메모리에서만 처리한다.
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
try {
  Add-Type -AssemblyName System.Runtime.WindowsRuntime
  $null = [Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
  $null = [Windows.Globalization.Language,Windows.Foundation,ContentType=WindowsRuntime]
  $null = [Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime]
  $null = [Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Foundation,ContentType=WindowsRuntime]
  $bridge = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetGenericArguments().Count -eq 1
  } | Select-Object -First 1
  function Wait-RecognitionOperation($operation, [Type]$type) {
    $task = $bridge.MakeGenericMethod($type).Invoke($null,@($operation))
    return $task.GetAwaiter().GetResult()
  }
  $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new('ko'))
  if (!$engine) {exit 3}
  $inputBytes = [IO.MemoryStream]::new()
  [Console]::OpenStandardInput().CopyTo($inputBytes)
  $stream = [Windows.Storage.Streams.InMemoryRandomAccessStream]::new()
  $writer = [Windows.Storage.Streams.DataWriter]::new($stream)
  $writer.WriteBytes($inputBytes.ToArray())
  $null = Wait-RecognitionOperation $writer.StoreAsync() ([uint32])
  $null = $writer.DetachStream()
  $stream.Seek(0)
  $decoder = Wait-RecognitionOperation ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bitmap = Wait-RecognitionOperation $decoder.GetSoftwareBitmapAsync() ([Windows.Graphics.Imaging.SoftwareBitmap])
  $result = Wait-RecognitionOperation $engine.RecognizeAsync($bitmap) ([Windows.Media.Ocr.OcrResult])
  $lines = @($result.Lines | ForEach-Object { $_.Text })
  $blocks = @(foreach ($line in $result.Lines) {
    $words = @($line.Words)
    if (!$words.Count) {continue}
    $rects = @($words | ForEach-Object {$_.BoundingRect})
    $x = ($rects.X | Measure-Object -Minimum).Minimum
    $y = ($rects.Y | Measure-Object -Minimum).Minimum
    $right = ($rects | ForEach-Object {$_.X + $_.Width} | Measure-Object -Maximum).Maximum
    $bottom = ($rects | ForEach-Object {$_.Y + $_.Height} | Measure-Object -Maximum).Maximum
    @{text=$line.Text;x=$x;y=$y;w=($right-$x);h=($bottom-$y)}
  })
  [Console]::Write((ConvertTo-Json -InputObject @{lines=$lines;blocks=$blocks} -Depth 5 -Compress))
} catch {exit 2}
