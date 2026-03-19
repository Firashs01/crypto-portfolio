'use client'

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useWallet } from '@/hooks/use-wallet'
import { Plus } from 'lucide-react'
import { toast } from 'sonner' 

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

const formSchema = z.object({
  coin_id: z.string().min(1, 'Coin ID is required').transform((val) => val.toLowerCase().trim()),
  quantity: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, 'Quantity must be positive'),
  purchase_price: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, 'Purchase price must be positive'),
  exchange: z.string().optional(),
})

export function AddAssetModal() {
  const [open, setOpen] = useState(false)
  const { addAsset } = useWallet()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      coin_id: '',
      quantity: '',
      purchase_price: '',
      exchange: '',
    },
  })

  function onSubmit(values: z.infer<typeof formSchema>) {
    addAsset.mutate(
      {
        coin_id: values.coin_id,
        quantity: Number(values.quantity),
        purchase_price: Number(values.purchase_price),
      }, 
      {
        onSuccess: () => {
          toast.success(`Successfully added ${values.quantity} ${values.coin_id} to your wallet`)
          setOpen(false)
          form.reset()
        },
        onError: (error) => {
          toast.error(error.message || 'Failed to add asset')
        }
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg hover:shadow-primary/25 transition-all">
          <Plus className="h-4 w-4" /> Add Asset
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card/95 backdrop-blur-xl border-border/50 shadow-2xl">
        <DialogHeader>
          <DialogTitle>Add New Asset</DialogTitle>
          <DialogDescription>
            Enter the details of your purchase.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="coin_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Coin ID (Searchable Name)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. bitcoin, solana" {...field} className="bg-background/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" placeholder="0.5" {...field} className="bg-background/50" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="purchase_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Buy Price (USD)</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" placeholder="50000" {...field} className="bg-background/50" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="exchange"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Exchange/Location (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Binance, Ledger" {...field} className="bg-background/50" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="pt-4 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={addAsset.isPending}>
                {addAsset.isPending ? 'Saving...' : 'Save Asset'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
