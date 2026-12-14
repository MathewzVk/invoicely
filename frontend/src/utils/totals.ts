import type { InvoiceState, InvoiceTotals } from '../types/invoice'

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

export function calculateTotals({ items, taxes }: Pick<InvoiceState, 'items' | 'taxes'>): InvoiceTotals {
  const subtotal = round2(items.reduce((sum, i) => sum + i.quantity * i.rate, 0))
  const discount = Math.min(round2(taxes.discount), subtotal)
  const gst = round2(((subtotal - discount) * taxes.gstRate) / 100)
  return { subtotal, discount, gst, total: round2(subtotal - discount + gst) }
}

export const formatINR = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n)
