import { Shield, Bitcoin, Database } from 'lucide-react'
import { ReactNode } from 'react'
import Link from 'next/link'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#09090b] p-4 sm:p-8 font-sans selection:bg-primary/20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-[#09090b] to-[#09090b] pointer-events-none opacity-50" />
      
      <div className="w-full max-w-[440px] flex flex-col items-center relative z-10">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-10 space-y-4">
          <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 shadow-[0_0_30px_rgba(255,255,255,0.05)]">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 mix-blend-overlay rounded-2xl md:bg-opacity-10" />
             <div className="relative flex items-center justify-center">
                <Shield className="w-8 h-8 text-primary absolute opacity-80" strokeWidth={1.5} />
                <Database className="w-4 h-4 text-foreground/80 relative z-10" strokeWidth={2} />
             </div>
          </div>
          <div className="space-y-1.5">
             <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center justify-center gap-2">
               Crypto Manager
             </h1>
             <p className="text-sm font-medium text-muted-foreground/80">
               Secure your portfolio data
             </p>
          </div>
        </div>
        
        {/* Main Content Area */}
        <div className="w-full animate-in fade-in zoom-in-95 duration-500 ease-out">
          {children}
        </div>

        {/* Footer */}
        <div className="mt-10 text-center text-xs font-medium text-muted-foreground/60 leading-relaxed max-w-[280px]">
          By continuing, you agree to our{' '}
          <Link href="/terms" className="text-muted-foreground hover:text-primary transition-colors hover:underline underline-offset-4 decoration-primary/30">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-muted-foreground hover:text-primary transition-colors hover:underline underline-offset-4 decoration-primary/30">
            Privacy Policy
          </Link>.
        </div>

      </div>
    </div>
  )
}
