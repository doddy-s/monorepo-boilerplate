import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  QueryClient,
  UseMutationOptions,
  UseMutationResult,
} from '@tanstack/react-query'
import { HTTPError } from 'ky'
import { queryClient as globalQueryClient } from '@/lib/tanstack-query.lib'

type Response = {
  status: number
  message: string
  data?: unknown
  error?: any
}

/**
 * Same as useMutation but better
 **/
export function useCustomMutation<
  TData = Response,
  TError = Response,
  TVariables = void,
  TOnMutateResult = unknown,
>(
  options: UseMutationOptions<TData, TError, TVariables, TOnMutateResult>,
  queryClient?: QueryClient,
): UseMutationResult<TData, TError, TVariables, TOnMutateResult> {
  return useMutation(
    {
      ...options,
      onSuccess: (data, variables, onMutateResult, context) => {
        const d = data as Response
        toast(d?.message || 'Berhasil mutasi data')

        globalQueryClient.invalidateQueries()

        if (options.onSuccess) {
          options.onSuccess(data, variables, onMutateResult, context)
        }
      },
      onError: async (error, variables, onMutateResult, context) => {
        let d = error as Response
        if (error instanceof HTTPError) {
          d = await error.response.json()
        }
        toast.error(d?.message || 'Gagal mutasi data')
        if (options.onError) {
          options?.onError(d as TError, variables, onMutateResult, context)
        }
      },
    },
    queryClient,
  )
}
