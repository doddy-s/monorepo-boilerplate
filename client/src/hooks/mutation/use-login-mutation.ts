import { useNavigate } from '@tanstack/react-router'
import { honoClient } from '@/lib/hono-client.lib'
import { useCustomMutation } from '../use-custom-mutation'
import { LoginMutationType } from '@mono/shared/types'

// Contoh infer
// import type { InferRequestType, InferResponseType } from 'hono/client'
// type LoginRequest = InferRequestType<typeof honoClient.auth.login.$post>
// type LoginResponse = InferResponseType<typeof honoClient.auth.login.$post>

export function useLoginMutation() {
  const navigate = useNavigate()

  return useCustomMutation({
    mutationKey: ['login'],
    mutationFn: async ({
      data,
    }: {
      data: LoginMutationType
      redirect?: string
    }) => {
      const res = await honoClient.auth.login.$post(
        { json: data },
        { init: { credentials: 'include' } },
      )
      return await res.json()
    },
    onSuccess: async (_, variables) => {
      window.dispatchEvent(new CustomEvent('kalikode:onPingServer'))
      const redirectPath = variables.redirect || '/dashboard'
      navigate({ to: redirectPath })
    },
  })
}
