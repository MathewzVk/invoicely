import { InvoiceForm } from './components/InvoiceForm'
import { PreviewPanel } from './components/PreviewPanel'
import { SplitLayout } from './components/SplitLayout'
import { InvoiceProvider } from './context/InvoiceProvider'

export default function App() {
  return (
    <InvoiceProvider>
      <SplitLayout left={<InvoiceForm />} right={<PreviewPanel />} />
    </InvoiceProvider>
  )
}
