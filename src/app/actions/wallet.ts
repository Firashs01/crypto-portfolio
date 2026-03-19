'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const addAssetSchema = z.object({
  coin_id: z.string().min(1, 'Coin is required'),
  quantity: z.number().positive('Quantity must be positive'),
  purchase_price: z.number().positive('Purchase price must be positive'),
})

export type AddAssetInput = z.infer<typeof addAssetSchema>

export async function addWalletAsset(data: AddAssetInput) {
  const supabase = await createClient()

  // Verify auth
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    throw new Error('Unauthorized')
  }

  // Validate input
  const parsed = addAssetSchema.parse(data)

  // Insert into DB
  const { error } = await supabase
    .from('wallets')
    .insert({
      user_id: user.id,
      coin_id: parsed.coin_id,
      quantity: parsed.quantity,
      purchase_price: parsed.purchase_price,
    })

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/wallet')
  return { success: true }
}

export async function getWallets() {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    throw new Error('Unauthorized')
  }

  const { data, error } = await supabase
    .from('wallets')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export async function deleteWalletAsset(id: string) {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    throw new Error('Unauthorized')
  }

  const { error } = await supabase
    .from('wallets')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id) // Extra safety to force RLS

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/wallet')
  return { success: true }
}
