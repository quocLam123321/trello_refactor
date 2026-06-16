import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'

import { Button } from '~/components/ui/button'
import { Field, FieldDescription, FieldLabel, FieldGroup } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { FieldErrorAlert } from '~/components/FieldErrorAlert'
import { logoutUserAPI, selectCurrentUser, updateUserProfileAPI } from '~/redux/user/userSlice'
import {
  FIELD_REQUIRED_MESSAGE,
  PASSWORD_RULE,
  PASSWORD_RULE_MESSAGE,
  PASSWORD_CONFIRMATION_MESSAGE
} from '~/utils/validators'
import { EyeIcon } from '../../icons/lucide-eye'
import { EyeOffIcon } from '../../icons/lucide-eye-off'

export default function TabSecurity() {
  const currentUser = useSelector(selectCurrentUser)
  const dispatch = useDispatch()
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues,
    reset
  } = useForm()

  useEffect(() => {
    reset({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
  }, [currentUser, reset])

  const handleUpdatePassword = async (values) => {
    console.log('🚀 ~ handleUpdatePassword ~ values:', values)
    if (isSubmitting) return

    const currentPassword = values.currentPassword?.trim()
    const newPassword = values.newPassword?.trim()

    if (currentPassword === newPassword) {
      toast.info('New password must be different from current password.', { position: 'bottom-right' })
      return
    }

    await toast.promise(
      dispatch(updateUserProfileAPI({ current_password: currentPassword, new_password: newPassword })),
      {
        pending: 'Updating password...'
      },
      { position: 'bottom-right' }
    ).then((res) => {
      if (!res.error) {
        toast.success('Your account has been updated successfully! Please login again.', { theme: 'colored' })
        dispatch(logoutUserAPI(false))
      }
    })
  }

  if (!currentUser) {
    return (
      <div className="space-y-4 py-2">
        <p className="text-sm text-slate-500">Loading security settings...</p>
      </div>
    )
  }

  return (
    <form className="space-y-4 py-2" onSubmit={handleSubmit(handleUpdatePassword)}>
      <Field>
        <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
        <div className="relative">
          <Input
            id="currentPassword"
            type={showCurrentPassword ? 'text' : 'password'}
            placeholder="Enter current password"
            {...register('currentPassword', {
              required: FIELD_REQUIRED_MESSAGE
            })}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
          >
            {showCurrentPassword ? <EyeIcon /> : <EyeOffIcon />}
          </button>
        </div>
        {errors.currentPassword && <FieldErrorAlert errorMessage={errors.currentPassword.message} />}
      </Field>

      <Field>
        <FieldLabel htmlFor="newPassword">New password</FieldLabel>
        <div className="relative">
          <Input
            id="newPassword"
            type={showNewPassword ? 'text' : 'password'}
            placeholder="Enter new password"
            {...register('newPassword', {
              required: FIELD_REQUIRED_MESSAGE,
              pattern: {
                value: PASSWORD_RULE,
                message: PASSWORD_RULE_MESSAGE
              }
            })}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            onClick={() => setShowNewPassword(!showNewPassword)}
          >
            {showNewPassword ? <EyeIcon /> : <EyeOffIcon />}
          </button>
        </div>
        {errors.newPassword && <FieldErrorAlert errorMessage={errors.newPassword.message} />}
      </Field>

      <Field>
        <FieldLabel htmlFor="confirmPassword">Confirm new password</FieldLabel>
        <div className="relative">
          <Input
            id="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="Confirm new password"
            {...register('confirmPassword', {
              required: FIELD_REQUIRED_MESSAGE,
              validate: (value) =>
                value === getValues('newPassword') || PASSWORD_CONFIRMATION_MESSAGE
            })}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <EyeIcon /> : <EyeOffIcon />}
          </button>
        </div>
        {errors.confirmPassword && <FieldErrorAlert errorMessage={errors.confirmPassword.message} />}
        <FieldDescription>
          Your password must contain letters and numbers and be at least 8 characters long.
        </FieldDescription>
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
