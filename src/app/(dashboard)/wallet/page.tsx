import { PortfolioSummary } from '@/components/wallet/portfolio-summary'
import { WalletTable } from '@/components/wallet/wallet-table'
import { AddAssetModal } from '@/components/wallet/add-asset-modal'

export default function WalletPage() {
  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Wallet Portfolio
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage your holdings and track Live ROI.
          </p>
        </div>
        <AddAssetModal />
      </div>

      <PortfolioSummary />
      <WalletTable />
    </div>
  )
}
