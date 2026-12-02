'use client'
import { useNav } from '@/lib/nav-store'

export function Logo({ size = 42, withText = true }: { size?: number; withText?: boolean }) {
  const navigate = useNav((s) => s.navigate)
  return (
    <button
      onClick={() => navigate('dashboard')}
      className="group flex items-center gap-2.5 outline-none"
      aria-label="ГАНИМЕД Explorer — на главную"
    >
      <span
        className="relative inline-flex items-center justify-center rounded-xl bg-card border border-border overflow-hidden transition-transform group-hover:scale-105"
        style={{ width: size, height: size }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-ganimed.png"
          alt="ГАНИМЕД"
          width={size}
          height={size}
          className="h-full w-full object-contain"
          draggable={false}
        />
      </span>
      {withText && (
        <span className="flex flex-col items-start leading-none">
          <span className="font-extrabold tracking-tight text-[17px] sm:text-[19px] text-foreground">
            ГАНИМЕД
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-lime">
            Explorer
          </span>
        </span>
      )}
    </button>
  )
}
