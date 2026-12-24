import { useState } from 'react'
import { useQuoteOfTheDayQuery } from '@/hooks/queries'
import { toast } from '@/lib/toast'
import { Icon } from './Icon'
import { Skeleton } from './Skeleton'

/** "Quote of the day" card: a health quote from ZenQuotes (or the curated fallback). */
export function QuoteCard({ className = '' }: { className?: string }) {
  const { data, isLoading, isError } = useQuoteOfTheDayQuery()
  const [shared, setShared] = useState(false)

  if (isError) return null

  async function share() {
    if (!data) return
    const text = `“${data.text}” — ${data.author}`
    try {
      if (navigator.share) {
        await navigator.share({ text })
      } else {
        await navigator.clipboard.writeText(text)
        toast.success('Quote copied to clipboard')
      }
      setShared(true)
    } catch {
      /* user closed the share sheet */
    }
  }

  return (
    <section
      aria-label="Quote of the day"
      className={`relative overflow-hidden rounded-[24px] p-[1.5px] bg-grad-sunset glow-brand ${className}`}
    >
      <div className="relative h-full rounded-[22.5px] bg-card px-5 py-5 sm:px-7 sm:py-6 overflow-hidden">
        <span aria-hidden="true" className="pointer-events-none absolute -left-10 -bottom-16 w-48 h-48 rounded-full bg-grad-sunset opacity-[0.12] blur-2xl" />
        <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 w-48 h-48 rounded-full bg-grad-brand opacity-[0.12] blur-2xl" />

        <div className="relative flex items-start gap-4 sm:gap-5">
          <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-grad-sunset glow-rose items-center justify-center shrink-0 text-white text-[34px] font-black leading-none pt-3">
            “
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-grad-brand">Quote of the day</span>
              {data ? (
                <button
                  type="button"
                  onClick={share}
                  className="press inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-bold text-muted hover:text-text hover:bg-subtle cursor-pointer"
                  aria-label="Share quote"
                >
                  <Icon name={shared ? 'check' : 'share'} size={14} />
                  {shared ? 'Shared' : 'Share'}
                </button>
              ) : null}
            </div>

            {isLoading || !data ? (
              <div className="flex flex-col gap-2.5 py-1">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3.5 w-32 mt-1" />
              </div>
            ) : (
              <figure className="animate-fade-in">
                <blockquote className="text-[17px] sm:text-[19px] font-bold text-text leading-snug tracking-tight">
                  {data.text}
                </blockquote>
                <figcaption className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
                  <span className="font-bold text-muted">— {data.author}</span>
                  {data.source === 'zenquotes' && data.source_url ? (
                    <a
                      href={data.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11.5px] font-semibold text-muted/80 hover:text-primary underline-offset-2 hover:underline"
                    >
                      Quote provided by ZenQuotes
                    </a>
                  ) : null}
                </figcaption>
              </figure>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
