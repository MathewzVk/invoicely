export interface Freelancer {
  name: string
  email: string
  phone: string
  address: string
  gstin: string
  upiId: string
}

export interface Client {
  name: string
  email: string
  phone: string
  address: string
  gstin: string
}

export interface LineItem {
  id: string
  description: string
  quantity: number
  rate: number
}

export interface Taxes {
  gstRate: number
  discount: number
}

export interface InvoiceState {
  invoiceNumber: string
  issueDate: string
  dueDate: string
  notes: string
  freelancer: Freelancer
  client: Client
  items: LineItem[]
  taxes: Taxes
}

export interface InvoiceTotals {
  subtotal: number
  discount: number
  gst: number
  total: number
}
