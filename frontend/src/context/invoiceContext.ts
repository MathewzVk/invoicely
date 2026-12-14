import { createContext, useContext } from 'react'
import type { Client, Freelancer, InvoiceState, InvoiceTotals, LineItem, Taxes } from '../types/invoice'

export interface InvoiceContextValue {
  invoice: InvoiceState
  totals: InvoiceTotals
  setField: (field: 'invoiceNumber' | 'issueDate' | 'dueDate' | 'notes', value: string) => void
  updateFreelancer: (patch: Partial<Freelancer>) => void
  updateClient: (patch: Partial<Client>) => void
  updateTaxes: (patch: Partial<Taxes>) => void
  addItem: () => void
  updateItem: (id: string, patch: Partial<Omit<LineItem, 'id'>>) => void
  removeItem: (id: string) => void
}

export const InvoiceContext = createContext<InvoiceContextValue | null>(null)

export function useInvoice(): InvoiceContextValue {
  const ctx = useContext(InvoiceContext)
  if (!ctx) throw new Error('useInvoice must be used within InvoiceProvider')
  return ctx
}
