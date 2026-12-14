import { useInvoice } from '../context/invoiceContext'
import { formatINR } from '../utils/totals'
import { isValidUpiId } from '../utils/upi'
import { Field, Section, TextArea } from './Field'

const num = (v: string) => (v === '' ? 0 : Number(v))

export function InvoiceForm() {
  const { invoice, totals, setField, updateFreelancer, updateClient, updateTaxes, addItem, updateItem, removeItem } =
    useInvoice()
  const { freelancer: f, client: c, items, taxes } = invoice

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      <Section title="Invoice">
        <Field label="Invoice number" value={invoice.invoiceNumber} onChange={(e) => setField('invoiceNumber', e.target.value)} />
        <Field label="Issue date" type="date" value={invoice.issueDate} onChange={(e) => setField('issueDate', e.target.value)} />
        <Field label="Due date" type="date" value={invoice.dueDate} onChange={(e) => setField('dueDate', e.target.value)} />
      </Section>

      <Section title="From (You)">
        <Field label="Name" value={f.name} onChange={(e) => updateFreelancer({ name: e.target.value })} />
        <Field label="Email" type="email" value={f.email} onChange={(e) => updateFreelancer({ email: e.target.value })} />
        <Field label="Phone" value={f.phone} onChange={(e) => updateFreelancer({ phone: e.target.value })} />
        <Field label="GSTIN (optional)" value={f.gstin} onChange={(e) => updateFreelancer({ gstin: e.target.value.toUpperCase() })} />
        <Field
          label="UPI ID"
          placeholder="name@okhdfcbank"
          value={f.upiId}
          error={f.upiId && !isValidUpiId(f.upiId) ? 'Invalid UPI ID' : undefined}
          onChange={(e) => updateFreelancer({ upiId: e.target.value })}
        />
        <Field className="col-span-2" label="Address" value={f.address} onChange={(e) => updateFreelancer({ address: e.target.value })} />
      </Section>

      <Section title="Billed To">
        <Field label="Client name" value={c.name} onChange={(e) => updateClient({ name: e.target.value })} />
        <Field label="Email" type="email" value={c.email} onChange={(e) => updateClient({ email: e.target.value })} />
        <Field label="Phone" value={c.phone} onChange={(e) => updateClient({ phone: e.target.value })} />
        <Field label="GSTIN (optional)" value={c.gstin} onChange={(e) => updateClient({ gstin: e.target.value.toUpperCase() })} />
        <Field className="col-span-2" label="Address" value={c.address} onChange={(e) => updateClient({ address: e.target.value })} />
      </Section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Items</h2>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="grid grid-cols-12 items-end gap-2">
              <Field className="col-span-6" label="Description" value={item.description} onChange={(e) => updateItem(item.id, { description: e.target.value })} />
              <Field className="col-span-2" label="Qty" type="number" min={0} value={item.quantity} onChange={(e) => updateItem(item.id, { quantity: num(e.target.value) })} />
              <Field className="col-span-3" label="Rate (₹)" type="number" min={0} value={item.rate} onChange={(e) => updateItem(item.id, { rate: num(e.target.value) })} />
              <button
                type="button"
                aria-label="Remove item"
                disabled={items.length === 1}
                onClick={() => removeItem(item.id)}
                className="col-span-1 mb-1 rounded-md py-2 text-slate-400 hover:text-red-600 disabled:opacity-30"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addItem} className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-800">
          + Add item
        </button>
      </section>

      <Section title="Taxes & Totals">
        <Field label="GST rate (%)" type="number" min={0} max={100} value={taxes.gstRate} onChange={(e) => updateTaxes({ gstRate: num(e.target.value) })} />
        <Field label="Discount (₹)" type="number" min={0} value={taxes.discount} onChange={(e) => updateTaxes({ discount: num(e.target.value) })} />
        <TextArea label="Notes" value={invoice.notes} onChange={(e) => setField('notes', e.target.value)} />
        <dl className="col-span-2 space-y-1 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(totals.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>-{formatINR(totals.discount)}</dd></div>
          <div className="flex justify-between"><dt>GST</dt><dd>{formatINR(totals.gst)}</dd></div>
          <div className="flex justify-between border-t pt-1 font-semibold"><dt>Total</dt><dd>{formatINR(totals.total)}</dd></div>
        </dl>
      </Section>
    </form>
  )
}
