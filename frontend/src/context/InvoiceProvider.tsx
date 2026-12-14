import { useMemo, useState, type ReactNode } from 'react'
import type { InvoiceState } from '../types/invoice'
import { calculateTotals } from '../utils/totals'
import { InvoiceContext, type InvoiceContextValue } from './invoiceContext'

const newItem = () => ({ id: crypto.randomUUID(), description: '', quantity: 1, rate: 0 })
const today = () => new Date().toISOString().slice(0, 10)

const initialState = (): InvoiceState => ({
  invoiceNumber: 'INV-001',
  issueDate: today(),
  dueDate: '',
  notes: '',
  freelancer: { name: '', email: '', phone: '', address: '', gstin: '', upiId: '' },
  client: { name: '', email: '', phone: '', address: '', gstin: '' },
  items: [newItem()],
  taxes: { gstRate: 0, discount: 0 },
})

export function InvoiceProvider({ children }: { children: ReactNode }) {
  const [invoice, setInvoice] = useState<InvoiceState>(initialState)

  const value = useMemo<InvoiceContextValue>(
    () => ({
      invoice,
      totals: calculateTotals(invoice),
      setField: (field, v) => setInvoice((s) => ({ ...s, [field]: v })),
      updateFreelancer: (p) => setInvoice((s) => ({ ...s, freelancer: { ...s.freelancer, ...p } })),
      updateClient: (p) => setInvoice((s) => ({ ...s, client: { ...s.client, ...p } })),
      updateTaxes: (p) => setInvoice((s) => ({ ...s, taxes: { ...s.taxes, ...p } })),
      addItem: () => setInvoice((s) => ({ ...s, items: [...s.items, newItem()] })),
      updateItem: (id, p) =>
        setInvoice((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, ...p } : i)) })),
      removeItem: (id) =>
        setInvoice((s) => ({ ...s, items: s.items.length > 1 ? s.items.filter((i) => i.id !== id) : s.items })),
    }),
    [invoice],
  )

  return <InvoiceContext.Provider value={value}>{children}</InvoiceContext.Provider>
}
