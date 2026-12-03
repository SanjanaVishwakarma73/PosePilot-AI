const MIME_BY_FORMAT = {
  jpeg: 'image/jpeg',
  png: 'image/png',
}

export function captureVideoFrame(
  videoElement,
  { format = 'jpeg', quality = 0.92, mirror = true } = {},
) {
  if (!videoElement) {
    throw new Error('Video element is unavailable.')
  }

  if (
    videoElement.readyState < 2 ||
    !videoElement.videoWidth ||
    !videoElement.videoHeight
  ) {
    throw new Error(
      'Camera frame is not ready yet. Wait for the live video stream to load.',
    )
  }

  const width = videoElement.videoWidth
  const height = videoElement.videoHeight
  const normalizedFormat = format === 'png' ? 'png' : 'jpeg'
  const mimeType = MIME_BY_FORMAT[normalizedFormat]

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Unable to initialize offscreen 2D canvas context.')
  }

  if (mirror) {
    ctx.translate(width, 0)
    ctx.scale(-1, 1)
  }

  ctx.drawImage(videoElement, 0, 0, width, height)

  const dataUrl =
    normalizedFormat === 'jpeg'
      ? canvas.toDataURL(mimeType, quality)
      : canvas.toDataURL(mimeType)

  if (!dataUrl || dataUrl === 'data:,') {
    throw new Error('Captured frame returned empty image data.')
  }

  return {
    dataUrl,
    width,
    height,
    format: normalizedFormat,
    mimeType,
    capturedAt: new Date().toISOString(),
  }
}

function buildDownloadFilename(capturedAt, ext) {
  const date = new Date(capturedAt)
  const pad = (n) => String(n).padStart(2, '0')
  const stamp = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    '-',
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join('')
  return `posepilot-${stamp}.${ext}`
}

function triggerAnchorDownload(href, filename) {
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function downloadCapturedPhoto(photo, targetFormat) {
  if (!photo?.dataUrl) return
  const desiredFormat = targetFormat || photo.format || 'jpeg'
  const ext = desiredFormat === 'png' ? 'png' : 'jpg'
  const filename = buildDownloadFilename(photo.capturedAt, ext)

  if (desiredFormat === photo.format) {
    triggerAnchorDownload(photo.dataUrl, filename)
    return
  }

  // Re-encode on an offscreen canvas if user requests JPEG from PNG or vice versa.
  const img = new Image()
  img.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth || photo.width
    canvas.height = img.naturalHeight || photo.height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      triggerAnchorDownload(photo.dataUrl, filename)
      return
    }
    ctx.drawImage(img, 0, 0)
    const mimeType = MIME_BY_FORMAT[desiredFormat] || 'image/jpeg'
    const convertedUrl =
      desiredFormat === 'jpeg'
        ? canvas.toDataURL(mimeType, 0.92)
        : canvas.toDataURL(mimeType)
    triggerAnchorDownload(convertedUrl, filename)
  }
  img.src = photo.dataUrl
}
