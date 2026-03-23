import { useForm } from '@tanstack/react-form'

export function useFormAny<T>() {
  return useForm<T, any, any, any, any, any, any, any, any, any, any, any>()
}
