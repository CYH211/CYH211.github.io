[CmdletBinding()]
param(
    [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$listener = $null
$port = $null

foreach ($candidate in 4173..4199) {
    $candidateListener = [System.Net.Sockets.TcpListener]::new(
        [System.Net.IPAddress]::Loopback,
        $candidate
    )

    try {
        $candidateListener.Start()
        $listener = $candidateListener
        $port = $candidate
        break
    }
    catch {
        $candidateListener.Stop()
    }
}

if ($null -eq $listener) {
    throw "No available local port was found."
}

$mimeTypes = @{
    ".css"   = "text/css; charset=utf-8"
    ".gif"   = "image/gif"
    ".html"  = "text/html; charset=utf-8"
    ".ico"   = "image/x-icon"
    ".jpeg"  = "image/jpeg"
    ".jpg"   = "image/jpeg"
    ".js"    = "text/javascript; charset=utf-8"
    ".json"  = "application/json; charset=utf-8"
    ".map"   = "application/json; charset=utf-8"
    ".mp4"   = "video/mp4"
    ".png"   = "image/png"
    ".svg"   = "image/svg+xml"
    ".webm"  = "video/webm"
    ".woff"  = "font/woff"
    ".woff2" = "font/woff2"
}

function Write-ResponseHeaders {
    param(
        [System.IO.Stream]$Stream,
        [string]$Status,
        [hashtable]$Headers
    )

    $lines = @("HTTP/1.1 $Status")
    foreach ($name in $Headers.Keys) {
        $lines += "$name`: $($Headers[$name])"
    }
    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes(
        ($lines -join "`r`n") + "`r`n`r`n"
    )
    $Stream.Write($headerBytes, 0, $headerBytes.Length)
}

function Send-TextResponse {
    param(
        [System.IO.Stream]$Stream,
        [string]$Status,
        [string]$Message
    )

    $body = [System.Text.Encoding]::UTF8.GetBytes($Message)
    Write-ResponseHeaders -Stream $Stream -Status $Status -Headers @{
        "Cache-Control"  = "no-store"
        "Connection"     = "close"
        "Content-Length" = $body.Length
        "Content-Type"   = "text/plain; charset=utf-8"
    }
    $Stream.Write($body, 0, $body.Length)
}

$url = "http://127.0.0.1:$port/"
Write-Host ""
Write-Host "Portfolio is running at $url"
Write-Host "Keep this window open. Press Ctrl+C or close it to stop."
Write-Host ""

if (-not $NoBrowser) {
    try {
        Start-Process $url
    }
    catch {
        Write-Host "Open the address above in your browser."
    }
}

try {
    while ($true) {
        $client = $listener.AcceptTcpClient()

        try {
            $stream = $client.GetStream()
            $reader = [System.IO.StreamReader]::new(
                $stream,
                [System.Text.Encoding]::ASCII,
                $false,
                8192,
                $true
            )

            $requestLine = $reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($requestLine)) {
                continue
            }

            $requestParts = $requestLine.Split(" ")
            if ($requestParts.Length -lt 2) {
                Send-TextResponse -Stream $stream -Status "400 Bad Request" -Message "Bad request"
                continue
            }

            $method = $requestParts[0].ToUpperInvariant()
            $requestHeaders = @{}
            while ($true) {
                $headerLine = $reader.ReadLine()
                if ([string]::IsNullOrEmpty($headerLine)) {
                    break
                }
                $separator = $headerLine.IndexOf(":")
                if ($separator -gt 0) {
                    $headerName = $headerLine.Substring(0, $separator).Trim().ToLowerInvariant()
                    $headerValue = $headerLine.Substring($separator + 1).Trim()
                    $requestHeaders[$headerName] = $headerValue
                }
            }

            if ($method -notin @("GET", "HEAD")) {
                Send-TextResponse -Stream $stream -Status "405 Method Not Allowed" -Message "Method not allowed"
                continue
            }

            $requestPath = ($requestParts[1] -split "\?", 2)[0]
            $decodedPath = [System.Uri]::UnescapeDataString($requestPath)
            $relativePath = $decodedPath.TrimStart("/").Replace(
                "/",
                [System.IO.Path]::DirectorySeparatorChar
            )
            if ([string]::IsNullOrWhiteSpace($relativePath)) {
                $relativePath = "index.html"
            }

            $filePath = [System.IO.Path]::GetFullPath((Join-Path $projectRoot $relativePath))
            $rootPrefix = $projectRoot.TrimEnd(
                [System.IO.Path]::DirectorySeparatorChar
            ) + [System.IO.Path]::DirectorySeparatorChar

            if (
                -not $filePath.StartsWith(
                    $rootPrefix,
                    [System.StringComparison]::OrdinalIgnoreCase
                )
            ) {
                Send-TextResponse -Stream $stream -Status "403 Forbidden" -Message "Forbidden"
                continue
            }

            if (Test-Path -LiteralPath $filePath -PathType Container) {
                $filePath = Join-Path $filePath "index.html"
            }

            if (-not (Test-Path -LiteralPath $filePath -PathType Leaf)) {
                Send-TextResponse -Stream $stream -Status "404 Not Found" -Message "Not found"
                continue
            }

            $fileInfo = Get-Item -LiteralPath $filePath
            $fileLength = $fileInfo.Length
            $rangeStart = [long]0
            $rangeEnd = [long]($fileLength - 1)
            $status = "200 OK"

            if (
                $requestHeaders.ContainsKey("range") -and
                $requestHeaders["range"] -match "^bytes=(\d*)-(\d*)$"
            ) {
                $startText = $Matches[1]
                $endText = $Matches[2]

                if ([string]::IsNullOrEmpty($startText)) {
                    $suffixLength = [long]$endText
                    $rangeStart = [Math]::Max([long]0, $fileLength - $suffixLength)
                }
                else {
                    $rangeStart = [long]$startText
                }

                if (-not [string]::IsNullOrEmpty($endText) -and -not [string]::IsNullOrEmpty($startText)) {
                    $rangeEnd = [Math]::Min([long]$endText, $fileLength - 1)
                }

                if ($rangeStart -ge $fileLength -or $rangeStart -gt $rangeEnd) {
                    Write-ResponseHeaders -Stream $stream -Status "416 Range Not Satisfiable" -Headers @{
                        "Connection"    = "close"
                        "Content-Range" = "bytes */$fileLength"
                    }
                    continue
                }

                $status = "206 Partial Content"
            }

            $contentLength = $rangeEnd - $rangeStart + 1
            $extension = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
            $contentType = if ($mimeTypes.ContainsKey($extension)) {
                $mimeTypes[$extension]
            }
            else {
                "application/octet-stream"
            }

            $responseHeaders = @{
                "Accept-Ranges"  = "bytes"
                "Cache-Control"  = "no-cache"
                "Connection"     = "close"
                "Content-Length" = $contentLength
                "Content-Type"   = $contentType
            }
            if ($status -eq "206 Partial Content") {
                $responseHeaders["Content-Range"] = "bytes $rangeStart-$rangeEnd/$fileLength"
            }

            Write-ResponseHeaders -Stream $stream -Status $status -Headers $responseHeaders

            if ($method -eq "GET") {
                $fileStream = [System.IO.File]::OpenRead($filePath)
                try {
                    [void]$fileStream.Seek($rangeStart, [System.IO.SeekOrigin]::Begin)
                    $buffer = New-Object byte[] 65536
                    $remaining = $contentLength

                    while ($remaining -gt 0) {
                        $bytesToRead = [int][Math]::Min($buffer.Length, $remaining)
                        $bytesRead = $fileStream.Read($buffer, 0, $bytesToRead)
                        if ($bytesRead -le 0) {
                            break
                        }
                        $stream.Write($buffer, 0, $bytesRead)
                        $remaining -= $bytesRead
                    }
                }
                finally {
                    $fileStream.Dispose()
                }
            }
        }
        catch {
            try {
                Send-TextResponse -Stream $stream -Status "500 Internal Server Error" -Message "Server error"
            }
            catch {
            }
        }
        finally {
            if ($null -ne $reader) {
                $reader.Dispose()
            }
            if ($null -ne $stream) {
                $stream.Dispose()
            }
            $client.Dispose()
        }
    }
}
finally {
    $listener.Stop()
}
