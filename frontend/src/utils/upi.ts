export interface UpiParams {
  upiId: string
  payeeName: string
  amount?: number
  note?: string
  transactionRef?: string
}

// VPA format per NPCI: handle@psp (e.g. name.surname@okhdfcbank)
const VPA_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{2,64}$/

export const isValidUpiId = (upiId: string): boolean => VPA_REGEX.test(upiId.trim())

/**
 * Builds an NPCI UPI deep link:
 * upi://pay?pa=<vpa>&pn=<name>&am=<amount>&cu=INR&tn=<note>&tr=<ref>
 * Values are percent-encoded; the VPA's "@" is kept literal as UPI apps expect.
 * Returns an empty string when the VPA is invalid or the payee name is missing.
 */
export function buildUpiUri({ upiId, payeeName, amount, note, transactionRef }: UpiParams): string {
  const pa = upiId.trim()
  const pn = payeeName.trim()
  if (!isValidUpiId(pa) || !pn) return ''

  const enc = (v: string) => encodeURIComponent(v)
  const parts = [`pa=${enc(pa).replace(/%40/g, '@')}`, `pn=${enc(pn)}`]

  if (amount !== undefined && Number.isFinite(amount) && amount > 0) {
    parts.push(`am=${amount.toFixed(2)}`)
  }
  parts.push('cu=INR')
  if (note?.trim()) parts.push(`tn=${enc(note.trim().slice(0, 50))}`)
  if (transactionRef?.trim()) parts.push(`tr=${enc(transactionRef.trim().slice(0, 35))}`)

  return `upi://pay?${parts.join('&')}`
}
