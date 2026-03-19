'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { Eye, EyeOff, Loader2, Github } from 'lucide-react'
import { toast } from 'sonner'
import { signUp } from '@/app/actions/auth'
import { createClient } from '@/utils/supabase/client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const signupSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(50, 'Password is too long'),
})

type SignupFormValues = z.infer<typeof signupSchema>

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
  })

  const onSubmit = async (data: SignupFormValues) => {
    setIsLoading(true)
    const formData = new FormData()
    formData.append('email', data.email)
    formData.append('password', data.password)
    formData.append('fullName', data.fullName)

    const result = await signUp(formData)
    if (result?.error) {
      toast.error(result.error)
      setIsLoading(false)
    } else {
      toast.success('Check your email to confirm your account!')
      setIsLoading(false)
    }
  }

  const handleOAuthLogin = async (provider: 'google' | 'github') => {
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (error) throw error
    } catch (err: any) {
      toast.error(err.message || 'Failed to initialize OAuth popup')
    }
  }

  return (
    <Card className="border border-white/[0.08] bg-black/60 backdrop-blur-2xl shadow-[0_0_80px_-20px_rgba(255,255,255,0.06),0_10px_30px_-10px_rgba(0,0,0,0.8)] rounded-[20px] w-full overflow-hidden">
      <CardContent className="p-8 sm:p-10 space-y-8">
        
        <div className="space-y-1.5 mb-2">
          <h2 className="text-xl font-semibold tracking-tight text-white/95">
            Create Account
          </h2>
          <p className="text-sm font-medium text-muted-foreground/60">
            Start tracking your assets with professional precision.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2.5">
            <Label htmlFor="fullName" className="text-sm font-semibold text-white/80">Full Name</Label>
            <Input
              id="fullName"
              placeholder="John Doe"
              className={`h-12 bg-white/[0.03] border-white/10 rounded-xl focus:bg-white/[0.05] focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/40 focus-visible:ring-offset-0 transition-all font-medium placeholder:text-muted-foreground/30 ${errors.fullName ? 'border-destructive/60 focus-visible:border-destructive/60' : ''}`}
              {...register('fullName')}
            />
            {errors.fullName && (
              <p className="text-xs font-medium text-destructive mt-1.5">{errors.fullName.message}</p>
            )}
          </div>
          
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
          
          <div className="space-y-2.5">
            <Label htmlFor="password" className="text-sm font-semibold text-white/80">Password</Label>
            <div className="relative flex items-center group">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Required"
                className={`h-12 bg-white/[0.03] border-white/10 rounded-xl focus:bg-white/[0.05] focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:border-primary/40 focus-visible:ring-offset-0 transition-all font-medium pr-12 placeholder:text-muted-foreground/30 ${errors.password ? 'border-destructive/60 focus-visible:border-destructive/60' : ''}`}
                {...register('password')}
              />
              <button
                type="button"
                className="absolute right-0 top-0 h-12 w-12 flex items-center justify-center text-muted-foreground/50 hover:text-white/80 transition-colors focus:outline-none focus:text-white group-focus-within:text-white/60"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span className="sr-only">Toggle password visibility</span>
              </button>
            </div>
            {errors.password && (
              <p className="text-xs font-medium text-destructive mt-1.5">{errors.password.message}</p>
            )}
          </div>
          
          <Button 
            className="w-full h-12 rounded-xl text-[15px] font-semibold tracking-wide shadow-[0_4px_14px_0_rgba(255,255,255,0.1)] hover:shadow-[0_6px_20px_rgba(255,255,255,0.15)] hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-200 mt-2" 
            disabled={isLoading || !isValid} 
            type="submit"
          >
            {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
            {isLoading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
             <div className="w-full border-t border-white/[0.08]"></div>
          </div>
          <div className="relative flex justify-center text-[10px] tracking-[0.1em] font-medium uppercase">
            <span className="bg-[#0f0f13] px-3 text-muted-foreground/50 rounded-full border border-white/[0.08]">
              Or create with
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button
            variant="outline"
            className="w-full h-11 bg-white/[0.02] border-white/10 hover:bg-white/[0.06] hover:text-white hover:border-white/20 active:scale-[0.98] transition-all rounded-xl font-medium text-sm gap-2"
            onClick={() => handleOAuthLogin('github')}
            disabled={isLoading}
            type="button"
          >
            <Github className="h-[18px] w-[18px] text-white/90" strokeWidth={2} />
            GitHub
          </Button>
          <Button
            variant="outline"
            className="w-full h-11 bg-white/[0.02] border-white/10 hover:bg-white/[0.06] hover:text-white hover:border-white/20 active:scale-[0.98] transition-all rounded-xl font-medium text-sm gap-2"
            onClick={() => handleOAuthLogin('google')}
            disabled={isLoading}
            type="button"
          >
            <svg
              className="h-[18px] w-[18px] text-white/90"
              aria-hidden="true"
              focusable="false"
              data-prefix="fab"
              data-icon="google"
              role="img"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 488 512"
            >
              <path
                fill="currentColor"
                d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"
              ></path>
            </svg>
            Google
          </Button>
        </div>

        <div className="pt-2 text-center text-[13px] font-medium">
          <span className="text-muted-foreground/60">Already have an account? </span>
          <Link
            href="/login"
            className="text-primary/90 hover:text-primary hover:underline underline-offset-4 decoration-primary/30 transition-colors ml-1"
          >
            Sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
