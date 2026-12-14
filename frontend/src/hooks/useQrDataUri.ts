import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

export function useQrDataUri(text: string): string {
  const [result, setResult] = useState({ text: '', uri: '' })
  useEffect(() => {
    if (!text) return
    let cancelled = false
    QRCode.toDataURL(text, { errorCorrectionLevel: 'M', margin: 1, width: 300 })
      .then((uri) => !cancelled && setResult({ text, uri }))
      .catch(() => !cancelled && setResult({ text, uri: '' }))
    return () => {
      cancelled = true
    }
  }, [text])
  return result.text === text ? result.uri : ''
}
