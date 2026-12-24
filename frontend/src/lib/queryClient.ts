import { MutationCache, QueryClient } from '@tanstack/react-query'
import { errorMessage } from './errors'
import { toast } from './toast'

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** Toast shown when the mutation succeeds. */
      successMessage?: string
      /** Set when the page shows the error inline, so no toast is needed. */
      inlineError?: boolean
    }
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
  mutationCache: new MutationCache({
    onSuccess: (_data, _vars, _ctx, mutation) => {
      const message = mutation.meta?.successMessage
      if (message) toast.success(message)
    },
    onError: (error, _vars, _ctx, mutation) => {
      if (!mutation.meta?.inlineError) toast.error(errorMessage(error))
    },
  }),
})
