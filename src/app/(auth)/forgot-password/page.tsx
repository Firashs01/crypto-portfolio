'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { Loader2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/utils/supabase/client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
})

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onChange',
  })

  const onSubmit = async (data: ForgotPasswordValues) => {
    setIsLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
      setIsSubmitted(true)
      toast.success('Password reset link sent to your email!')
    } catch (err: any) {
      toast.error(err.message || 'Failed to send reset link')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="border border-white/[0.08] bg-black/60 backdrop-blur-2xl shadow-[0_0_80px_-20px_rgba(255,255,255,0.06),0_10px_30px_-10px_rgba(0,0,0,0.8)] rounded-[20px] w-full overflow-hidden">
      <CardContent className="p-8 sm:p-10 space-y-8">
        
        <div className="space-y-1.5 mb-2 text-center">
          <h2 className="text-xl font-semibold tracking-tight text-white/95">
            Reset Password
          </h2>
          <p className="text-sm font-medium text-muted-foreground/60 leading-relaxed">
            Enter your email address to receive password reset instructions.
          </p>
        </div>

        {isSubmitted ? (
          <div className="space-y-8">
            <div className="bg-primary/10 border border-primary/20 text-primary p-5 rounded-2xl text-[13px] font-medium leading-relaxed text-center shadow-inner">
              Check your inbox for the password reset instructions.
            </div>
            <Link href="/login" className="block">
              <Button variant="outline" className="w-full h-12 bg-white/[0.02] border-white/10 hover:bg-white/[0.06] hover:text-white hover:border-white/20 active:scale-[0.98] transition-all rounded-xl font-medium tracking-wide">
                Return to Login
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2.5">
              <Label htmlFor="email" className="text-sm font-semibold text-white/80">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                className={`h-12 bg-white/[0.03] border-white/10 rounded-xl focus:bg-white/[0.05] focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/40 focus-visible:ring-offset-0 transition-all font-medium placeholder:text-muted-foreground/30 ${errors.email ? 'border-destructive/60 focus-visible:border-destructive/60' : ''}`}
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs font-medium text-destructive mt-1.5">{errors.email.message}</p>
              )}
            </div>
            
            <Button 
              className="w-full h-12 rounded-xl text-[15px] font-semibold tracking-wide shadow-[0_4px_14px_0_rgba(255,255,255,0.1)] hover:shadow-[0_6px_20px_rgba(255,255,255,0.15)] hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-200 mt-2" 
              disabled={isLoading || !isValid} 
              type="submit"
            >
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
              {isLoading ? 'Sending link...' : 'Send Reset Link'}
            </Button>
          </form>
        )}

        <div className="pt-2 text-center">
          <Link
            href="/login"
            className="text-[13px] font-medium text-muted-foreground/60 hover:text-white/90 inline-flex items-center transition-colors group"
          >
            <ArrowLeft className="mr-2 h-[14px] w-[14px] group-hover:-translate-x-0.5 transition-transform" />
            Back to login
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
