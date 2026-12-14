import { PDFViewer, pdf } from '@react-pdf/renderer'
import QRCode from 'qrcode'
import { useMemo, useState } from 'react'
import { saveInvoiceMetadata } from '../api/invoices'
import { useInvoice } from '../context/invoiceContext'
import { useDebounced } from '../hooks/useDebounced'
import { useQrDataUri } from '../hooks/useQrDataUri'
import type { InvoiceState, InvoiceTotals } from '../types/invoice'
import { buildUpiUri } from '../utils/upi'
import { InvoiceDocument } from './InvoiceDocument'
import { LeadCaptureModal } from './LeadCaptureModal'

const EMAIL_KEY = 'invoicely_user_email'
const slug = (s: string) => s.trim().replace(/[^\w-]+/g, '_').replace(/^_+|_+$/g, '')

const upiUriFor = (inv: InvoiceState, totals: InvoiceTotals) =>
  buildUpiUri({
    upiId: inv.freelancer.upiId,
    payeeName: inv.freelancer.name,
    amount: totals.total,
    note: inv.invoiceNumber,
    transactionRef: inv.invoiceNumber,
  })

const fileNameFor = (inv: InvoiceState) =>
  `Invoice_${slug(inv.client.name) || 'Client'}_${inv.issueDate || 'undated'}.pdf`

export function PreviewPanel() {
  const { invoice, totals } = useInvoice()
  const dInvoice = useDebounced(invoice)
  const dTotals = useDebounced(totals)
  const [showModal, setShowModal] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const upiUri = useMemo(() => upiUriFor(dInvoice, dTotals), [dInvoice, dTotals])
  const qrDataUri = useQrDataUri(upiUri)

  const missing = [
    !invoice.freelancer.upiId.trim() && 'your UPI ID',
    !invoice.client.name.trim() && 'client name',
    !invoice.invoiceNumber.trim() && 'invoice number',
  ].filter(Boolean)

  const savePdf = async () => {
    const uri = upiUriFor(invoice, totals)
    const qr = uri ? await QRCode.toDataURL(uri, { errorCorrectionLevel: 'M', margin: 1, width: 300 }) : ''
    const blob = await pdf(<InvoiceDocument invoice={invoice} totals={totals} qrDataUri={qr} />).toBlob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileNameFor(invoice)
    a.click()
    URL.revokeObjectURL(url)
  }

  const submitAndDownload = async (email: string) => {
    setBusy(true)
    setError('')
    try {
      await saveInvoiceMetadata({
        userEmail: email,
        userUpiId: invoice.freelancer.upiId.trim(),
        clientName: invoice.client.name.trim(),
        clientEmail: invoice.client.email.trim() || undefined,
        invoiceNumber: invoice.invoiceNumber.trim(),
        amount: totals.total,
      })
      localStorage.setItem(EMAIL_KEY, email)
      await savePdf()
      setShowModal(false)
    } catch (e) {
      setError(e instanceof Error ? `Could not save invoice: ${e.message}` : 'Could not save invoice')
    } finally {
      setBusy(false)
    }
  }

  const onDownloadClick = () => {
    setError('')
    if (missing.length) return setError(`Please fill in: ${missing.join(', ')}.`)
    const saved = localStorage.getItem(EMAIL_KEY)
    if (saved) void submitAndDownload(saved)
    else setShowModal(true)
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <button
        type="button"
        onClick={onDownloadClick}
        disabled={busy}
        className="block rounded-lg bg-indigo-600 px-5 py-3 text-center text-base font-semibold text-white shadow hover:bg-indigo-700 disabled:opacity-60"
      >
        {busy ? 'Preparing PDF…' : 'Download Invoice'}
      </button>
      {!showModal && error && <p className="text-xs text-red-600">{error}</p>}
      {!upiUri && (
        <p className="text-xs text-amber-700">Enter your name and a valid UPI ID to include the payment QR.</p>
      )}
      <PDFViewer showToolbar={false} className="min-h-[600px] w-full flex-1 rounded border-0 bg-white shadow-lg">
        <InvoiceDocument invoice={dInvoice} totals={dTotals} qrDataUri={qrDataUri} />
      </PDFViewer>
      {showModal && (
        <LeadCaptureModal busy={busy} error={error} onSubmit={submitAndDownload} onClose={() => setShowModal(false)} />
      )}
    </div>
  )
}
