// import { honoClient } from '@/lib/hono-client.lib'
// import { useCustomMutation } from '../use-custom-mutation'

// export const useFileUploadMutation = () => {
//   return useCustomMutation({
//     mutationKey: ['file-upload'],
//     mutationFn: async (file?: File | null) => {
//       if (!file) throw new Error('No file provided')
//       const res = await honoClient.file.upload.$post({
//         form: { file },
//       })

//       return await res.json()
//     },
//   })
// }
