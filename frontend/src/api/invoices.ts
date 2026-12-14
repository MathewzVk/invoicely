const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8080'

export interface InvoiceGenerationPayload {
  userEmail: string
  userUpiId: string
  clientName: string
  clientEmail?: string
  invoiceNumber: string
  amount: number
}

export async function saveInvoiceMetadata(payload: InvoiceGenerationPayload): Promise<{ invoiceId: string }> {
  const res = await fetch(`${API_BASE}/api/v1/invoices/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Server responded ${res.status}`)
  return res.json()
}
