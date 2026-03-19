import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getWallets, addWalletAsset, deleteWalletAsset, type AddAssetInput } from '@/app/actions/wallet'
import { fetchCoinsByIds } from '@/app/actions/market'
import { calculateROI, calculateTotalValue } from '@/utils/roi'

export function useWallet() {
  const queryClient = useQueryClient()

  const { data: rawWallets = [], isLoading: isLoadingWallets } = useQuery({
    queryKey: ['wallets'],
    queryFn: () => getWallets(),
  })

  // get unique coin ids
  const coinIds = Array.from(new Set(rawWallets.map(w => w.coin_id)))

  const { data: coinPrices = [], isLoading: isLoadingPrices } = useQuery({
    queryKey: ['coins', coinIds],
    queryFn: () => fetchCoinsByIds(coinIds),
    enabled: coinIds.length > 0,
    refetchInterval: 30000, // 30s as in cache
  })

  // merge
  const portfolio = rawWallets.map(wallet => {
    const coinData = coinPrices.find(c => c.id === wallet.coin_id)
    const currentPrice = coinData?.current_price || 0
    
    return {
      ...wallet,
      coin: coinData,
      currentPrice,
      totalValue: calculateTotalValue(wallet.quantity, currentPrice),
      roi: calculateROI(wallet.purchase_price, currentPrice)
    }
  })

  const addAsset = useMutation({
    mutationFn: (data: AddAssetInput) => addWalletAsset(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallets'] })
    }
  })

  const deleteAsset = useMutation({
    mutationFn: (id: string) => deleteWalletAsset(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallets'] })
    }
  })

  return {
    portfolio,
    isLoading: isLoadingWallets || isLoadingPrices,
    addAsset,
    deleteAsset,
  }
}
