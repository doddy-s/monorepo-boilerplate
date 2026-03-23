import { useForm } from '@tanstack/react-form'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup } from '@/components/ui/field'
import { useLoginMutation } from '@/hooks/mutation/use-login-mutation'
import {
  AccountTypeType,
  LoginFormType,
  LoginMutationSchema,
} from '@mono/shared/types'
import type { useFormAny } from '@/lib/form.lib'
import { TextInput } from '@/components/form/text-input'

type LoginFormProps = React.ComponentProps<'div'> & {
  redirect?: string
  tab: AccountTypeType
}

export function LoginForm({
  className,
  redirect,
  tab = 'EMPLOYEE',
  ...props
}: LoginFormProps) {
  const loginMutation = useLoginMutation()

  const defaultValues: LoginFormType = {
    usernameOrEmail: undefined,
    password: undefined,
    accountType: tab,
  }

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: LoginMutationSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        if (!value.password) {
          value.password = 'passwordplaceholder'
        }
        await loginMutation.mutateAsync({
          data: {
            usernameOrEmail: value.usernameOrEmail || '',
            password: value.password || '',
            accountType: value.accountType || 'EMPLOYEE',
          },
          redirect,
        })
      } catch (error) {
        console.error('Login failed:', error)
      }
    },
  })

  return (
    <div
      className={cn(
        'flex flex-col gap-6 bg-background p-6 rounded-md',
        className,
      )}
      {...props}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
      >
        <FieldGroup>
          {tab === 'EMPLOYEE' && <EmployeeTab form={form} />}
          {/*{tab === 'UNIT' && <UnitTab form={form} />}*/}
          <Field>
            <Button type="submit" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Memproses masuk...' : 'Masuk'}
            </Button>
          </Field>
          <FieldDescription className="text-center">
            Belum punya akun? Hubungi Admin!
          </FieldDescription>
        </FieldGroup>
      </form>
    </div>
  )
}

function EmployeeTab({
  form,
}: {
  form: ReturnType<typeof useFormAny<LoginFormType>>
}) {
  return (
    <>
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-2xl font-bold">Login Karyawan</h1>
      </div>
      <form.Field name="usernameOrEmail">
        {(field) => (
          <TextInput
            name={field.name}
            placeholder="'janedoe@contoh.com' atau 'Jane Doe'"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
            required
          />
        )}
      </form.Field>
      <form.Field name="password">
        {(field) => (
          <TextInput
            name={field.name}
            placeholder="Password anda"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
            required
            type="password"
          />
        )}
      </form.Field>
    </>
  )
}

// function UnitTab({
//   form,
// }: {
//   form: ReturnType<typeof useFormAny<LoginRequestType>>
// }) {
//   const [selectedUnitTypeId, setSelectedUnitTypeId] = useState<string | null>(
//     null,
//   )
//   const unitTypeList = useSuspenseQuery({
//     queryKey: ['unit-type-list'],
//     queryFn: async () => {
//       const res = await honoClient['public-list']['unit-types'].$get()
//       return await res.json()
//     },
//   })

//   const unitList = useQuery({
//     queryKey: ['unit-list', selectedUnitTypeId],
//     queryFn: async () => {
//       if (!selectedUnitTypeId) return null
//       const res = await honoClient['public-list']['unit'].$get({
//         query: { unitTypeId: selectedUnitTypeId || '' },
//       })
//       return await res.json()
//     },
//     enabled: !!selectedUnitTypeId,
//   })

//   return (
//     <>
//       <div className="flex flex-col items-center gap-1 text-center">
//         <h1 className="text-2xl font-bold">Pilih Unit</h1>
//       </div>
//       <div className="relative z-10">
//         <FormField
//           type="select"
//           label="Tipe Unit"
//           name="unitTypeId"
//           value={selectedUnitTypeId}
//           onChange={(value) => setSelectedUnitTypeId(value as string)}
//           required
//           options={unitTypeList.data.data}
//         />
//       </div>
//       <div className="relative z-0">
//         <form.Field
//           name="emailOrUsername"
//           children={(field) => (
//             <FormField
//               type="select"
//               label="Nomor Unit"
//               name="unitTypeId"
//               value={field.state.value}
//               error={field.state.meta.errors.at(0)?.message}
//               onChange={(value) => field.handleChange(value as string)}
//               required
//               options={unitList?.data?.data || []}
//               disabled={!selectedUnitTypeId}
//             />
//           )}
//         />
//       </div>
//     </>
//   )
// }
