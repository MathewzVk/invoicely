import type { ReactNode } from 'react'

export function SplitLayout({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="flex h-screen flex-col lg:flex-row">
      <div className="overflow-y-auto p-4 lg:w-1/2 lg:p-6">{left}</div>
      <div className="overflow-y-auto bg-slate-200 p-4 lg:w-1/2 lg:p-6">{right}</div>
    </div>
  )
}
