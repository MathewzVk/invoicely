import { Document, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import type { InvoiceState, InvoiceTotals } from '../types/invoice'

// Built-in Helvetica has no ₹ glyph, so amounts are rendered as "Rs."
const money = (n: number) =>
  `Rs. ${new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: 'Helvetica', color: '#1e293b' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 },
  title: { fontSize: 26, fontFamily: 'Helvetica-Bold', color: '#4f46e5', letterSpacing: 2 },
  metaBlock: { alignItems: 'flex-end' },
  metaLine: { marginBottom: 3, color: '#475569' },
  parties: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 28 },
  party: { width: '47%' },
  label: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#94a3b8', letterSpacing: 1, marginBottom: 5 },
  name: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginBottom: 3 },
  line: { marginBottom: 2, color: '#475569' },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    paddingVertical: 7,
    paddingHorizontal: 8,
    fontFamily: 'Helvetica-Bold',
  },
  row: { flexDirection: 'row', paddingVertical: 7, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  colDesc: { width: '46%' },
  colQty: { width: '12%', textAlign: 'right' },
  colRate: { width: '20%', textAlign: 'right' },
  colAmount: { width: '22%', textAlign: 'right' },
  totals: { alignSelf: 'flex-end', width: '45%', marginTop: 14 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  grandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    marginTop: 4,
    borderTopWidth: 1.5,
    borderTopColor: '#1e293b',
    fontFamily: 'Helvetica-Bold',
    fontSize: 12,
  },
  notes: { marginTop: 18, color: '#475569' },
  payment: {
    position: 'absolute',
    left: 40,
    right: 40,
    bottom: 40,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
  },
  qr: { width: 90, height: 90, marginRight: 16 },
  payTitle: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
})

interface Props {
  invoice: InvoiceState
  totals: InvoiceTotals
  qrDataUri: string
}

export function InvoiceDocument({ invoice, totals, qrDataUri }: Props) {
  const { freelancer: f, client: c, items, taxes } = invoice
  const gstLabel = taxes.gstRate ? `GST (${taxes.gstRate}%)` : 'GST'

  return (
    <Document title={`Invoice ${invoice.invoiceNumber}`} author={f.name || undefined}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>INVOICE</Text>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLine}>Invoice No: {invoice.invoiceNumber}</Text>
            <Text style={styles.metaLine}>Date: {invoice.issueDate}</Text>
            {invoice.dueDate ? <Text style={styles.metaLine}>Due: {invoice.dueDate}</Text> : null}
          </View>
        </View>

        <View style={styles.parties}>
          <View style={styles.party}>
            <Text style={styles.label}>FROM</Text>
            <Text style={styles.name}>{f.name || '-'}</Text>
            {f.address ? <Text style={styles.line}>{f.address}</Text> : null}
            {f.email ? <Text style={styles.line}>{f.email}</Text> : null}
            {f.phone ? <Text style={styles.line}>{f.phone}</Text> : null}
            {f.gstin ? <Text style={styles.line}>GSTIN: {f.gstin}</Text> : null}
          </View>
          <View style={styles.party}>
            <Text style={styles.label}>BILLED TO</Text>
            <Text style={styles.name}>{c.name || '-'}</Text>
            {c.address ? <Text style={styles.line}>{c.address}</Text> : null}
            {c.email ? <Text style={styles.line}>{c.email}</Text> : null}
            {c.phone ? <Text style={styles.line}>{c.phone}</Text> : null}
            {c.gstin ? <Text style={styles.line}>GSTIN: {c.gstin}</Text> : null}
          </View>
        </View>

        <View style={styles.tableHeader}>
          <Text style={styles.colDesc}>Description</Text>
          <Text style={styles.colQty}>Qty</Text>
          <Text style={styles.colRate}>Rate</Text>
          <Text style={styles.colAmount}>Amount</Text>
        </View>
        {items.map((i) => (
          <View key={i.id} style={styles.row} wrap={false}>
            <Text style={styles.colDesc}>{i.description || '-'}</Text>
            <Text style={styles.colQty}>{i.quantity}</Text>
            <Text style={styles.colRate}>{money(i.rate)}</Text>
            <Text style={styles.colAmount}>{money(i.quantity * i.rate)}</Text>
          </View>
        ))}

        <View style={styles.totals} wrap={false}>
          <View style={styles.totalRow}>
            <Text>Subtotal</Text>
            <Text>{money(totals.subtotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Discount</Text>
            <Text>-{money(totals.discount)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>{gstLabel}</Text>
            <Text>{money(totals.gst)}</Text>
          </View>
          <View style={styles.grandRow}>
            <Text>Grand Total</Text>
            <Text>{money(totals.total)}</Text>
          </View>
        </View>

        {invoice.notes ? <Text style={styles.notes}>Notes: {invoice.notes}</Text> : null}

        {qrDataUri ? (
          <View style={styles.payment} wrap={false}>
            <Image src={qrDataUri} style={styles.qr} />
            <View>
              <Text style={styles.payTitle}>Pay {money(totals.total)}</Text>
              <Text style={styles.line}>Scan and pay using any UPI app (GPay, PhonePe, Paytm).</Text>
              {f.upiId ? <Text style={styles.line}>UPI ID: {f.upiId}</Text> : null}
            </View>
          </View>
        ) : null}
      </Page>
    </Document>
  )
}
