import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'

import { Button } from '~/components/ui/button'
import { Field, FieldDescription, FieldLabel, FieldGroup } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { FieldErrorAlert } from '~/components/FieldErrorAlert'
import { selectCurrentUser, updateUserProfileAPI } from '~/redux/user/userSlice'
import { FIELD_REQUIRED_MESSAGE } from '~/utils/validators'
import { toast } from 'react-toastify'

export default function TabProfile() {
  const currentUser = useSelector(selectCurrentUser)
  const dispatch = useDispatch()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm({
    defaultValues: {
      displayName: currentUser?.displayName ?? ''
    }
  })

  useEffect(() => {
    reset({
      displayName: currentUser?.displayName ?? ''
    })
  }, [currentUser, reset])

  const handleUpdateProfile = async (values) => {
    if (isSubmitting) return

    const newDisplayName = values.displayName?.trim()
    const currentDisplayName = currentUser?.displayName?.trim() || ''

    if (newDisplayName === currentDisplayName) {
      toast.info('No changes detected. Update not required.', { position: 'bottom-right' })
      return
    }

    await toast.promise(
      dispatch(updateUserProfileAPI({ displayName: newDisplayName })),
      {
        pending: 'Saving profile...'
      },
      { position: 'bottom-right' }
    )
  }

  if (!currentUser) {
    return (
      <div className="space-y-4 py-2">
        <p className="text-sm text-slate-500">Loading user profile...</p>
      </div>
    )
  }

  return (
    <form className="space-y-4 py-2" onSubmit={handleSubmit(handleUpdateProfile)}>
      <Field>
        <FieldLabel htmlFor="userName">Username</FieldLabel>
        <Input
          id="userName"
          readOnly
          tabIndex={-1}
          onFocus={(event) => event.target.blur()}
          className="text-muted-foreground! cursor-not-allowed"
          value={currentUser.userName}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input
          id="email"
          readOnly
          tabIndex={-1}
          onFocus={(event) => event.target.blur()}
          className="text-muted-foreground! cursor-not-allowed"
          value={currentUser.email}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="displayName">Display Name</FieldLabel>
        <Input
          id="displayName"
          placeholder="Update your display name"
          {...register('displayName', {
            required: FIELD_REQUIRED_MESSAGE,
            minLength: {
              value: 2,
              message: 'Display Name must be at least 2 characters.'
            },
            maxLength: {
              value: 50,
              message: 'Display Name must be at most 50 characters.'
            }
          })}
        />
        {errors.displayName && <FieldErrorAlert errorMessage={errors.displayName.message} />}
        <FieldDescription>Set the name shown across your Trello account.</FieldDescription>
      </Field>

      <FieldGroup className="pt-2">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg px-6 transition-all duration-200 cursor-pointer shadow-md"
        >
          {isSubmitting ? 'Saving...' : 'Save changes'}
        </Button>
      </FieldGroup>
    </form>
  )
}
