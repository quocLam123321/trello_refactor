// TrungQuanDev: https://youtube.com/@trungquandev
import { Link, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar'
import LockIcon from '@mui/icons-material/Lock'
import Typography from '@mui/material/Typography'
import { Card as MuiCard } from '@mui/material'
import { ReactComponent as TrelloIcon } from '~/assets/trello.svg'
import CardActions from '@mui/material/CardActions'
import TextField from '@mui/material/TextField'
import Zoom from '@mui/material/Zoom'
// react hook form
import { useForm } from 'react-hook-form'
// validators form
import {
  FIELD_REQUIRED_MESSAGE,
  EMAIL_RULE,
  EMAIL_RULE_MESSAGE,
  PASSWORD_RULE,
  PASSWORD_RULE_MESSAGE,
  PASSWORD_CONFIRMATION_MESSAGE
} from '~/utils/validators'
// field error alert
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import { toast } from 'react-toastify'
import { registerUserAPI } from '~/apis'

function RegisterForm() {
  // react hook form
  const { register, handleSubmit, formState: { errors }, watch } = useForm()
  const navigate = useNavigate()

  const submitRegister = (data) => {
    const { email, password } = data
    toast.promise(
      registerUserAPI({ email, password }),
      { pending: 'Registration in progress...' }
    ).then(user => {
      navigate(`/login?registeredEmail=${user.email}`)
    })
  }
  return (
    <form onSubmit={handleSubmit(submitRegister)}>
      <Zoom in={true} style={{ transitionDelay: '200ms' }}>
        <MuiCard sx={{ minWidth: 380, maxWidth: 380, marginTop: '5em' }}>
          <Box sx={{
            margin: '1em',
            display: 'flex',
            justifyContent: 'center',
            gap: 1,
            paddingTop: '1em'
          }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}><LockIcon /></Avatar>
            <Avatar sx={{ bgcolor: 'primary.main' }}><TrelloIcon /></Avatar>
          </Box>
          <Box sx={{ marginTop: '1em', display: 'flex', justifyContent: 'center', color: theme => theme.palette.grey[500] }}>
            Quoclam
          </Box>
          <Box sx={{ padding: '0 1em 1em 1em' }}>
            <Box sx={{ marginTop: '1em' }}>
              <TextField
                // autoComplete="nope"
                autoFocus
                fullWidth
                label="Enter Email..."
                type="text"
                variant="outlined"
                error={!!errors.email}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    // 1. Trường hợp Hover mặc định (Không lỗi -> Xanh)
                    '&:hover fieldset': {
                      borderColor: 'primary.main'
                    },
                    // 2. Trường hợp Focus mặc định (Không lỗi -> Xanh)
                    '&.Mui-focused fieldset': {
                      borderColor: 'primary.main'
                    },
                    // 3. Trường hợp CÓ LỖI (Class .Mui-error tự sinh ra khi error={true})
                    // Ta phải target thẳng vào class này để đè style
                    '&.Mui-error': {
                      '&:hover fieldset': {
                        borderColor: 'error.main' // Hover khi lỗi -> Đỏ
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'error.main' // Focus khi lỗi -> Đỏ
                      }
                    }
                  }
                }}
                // những cách làm input thông thg ta sẽ dùng name để đăng kí tên cho input
                // nhưng react hook form sẽ đk tên tương tự cho react hook form
                {...register('email', {
                  required: FIELD_REQUIRED_MESSAGE,
                  pattern: {
                    value: EMAIL_RULE,
                    message: EMAIL_RULE_MESSAGE
                  }
                })}
              />
              <FieldErrorAlert errors={errors} fieldName="email" />
            </Box>

            <Box sx={{ marginTop: '1em' }}>
              <TextField
                fullWidth
                label="Enter Password..."
                type="password"
                variant="outlined"
                error={!!errors.password}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    // 1. Trường hợp Hover mặc định (Không lỗi -> Xanh)
                    '&:hover fieldset': {
                      borderColor: 'primary.main'
                    },
                    // 2. Trường hợp Focus mặc định (Không lỗi -> Xanh)
                    '&.Mui-focused fieldset': {
                      borderColor: 'primary.main'
                    },
                    // 3. Trường hợp CÓ LỖI (Class .Mui-error tự sinh ra khi error={true})
                    // Ta phải target thẳng vào class này để đè style
                    '&.Mui-error': {
                      '&:hover fieldset': {
                        borderColor: 'error.main' // Hover khi lỗi -> Đỏ
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'error.main' // Focus khi lỗi -> Đỏ
                      }
                    }
                  }
                }}
                {...register('password', {
                  required: FIELD_REQUIRED_MESSAGE,
                  pattern: {
                    value: PASSWORD_RULE,
                    message: PASSWORD_RULE_MESSAGE
                  }
                })}
              />
              <FieldErrorAlert errors={errors} fieldName="password" />
            </Box>

            <Box sx={{ marginTop: '1em' }}>
              <TextField
                fullWidth
                label="Enter Password Confirmation..."
                type="password"
                variant="outlined"
                error={!!errors.confirmation_password}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    // 1. Trường hợp Hover mặc định (Không lỗi -> Xanh)
                    '&:hover fieldset': {
                      borderColor: 'primary.main'
                    },
                    // 2. Trường hợp Focus mặc định (Không lỗi -> Xanh)
                    '&.Mui-focused fieldset': {
                      borderColor: 'primary.main'
                    },
                    // 3. Trường hợp CÓ LỖI (Class .Mui-error tự sinh ra khi error={true})
                    // Ta phải target thẳng vào class này để đè style
                    '&.Mui-error': {
                      '&:hover fieldset': {
                        borderColor: 'error.main' // Hover khi lỗi -> Đỏ
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'error.main' // Focus khi lỗi -> Đỏ
                      }
                    }
                  }
                }}
                {...register('confirmation_password', {
                  validate: (value) => {
                    if (value === watch('password')) return true
                    return PASSWORD_CONFIRMATION_MESSAGE
                  }
                })}
              />
              <FieldErrorAlert errors={errors} fieldName="confirmation_password" />
            </Box>
          </Box>
          <CardActions sx={{ padding: '0 1em 1em 1em' }}>
            <Button
              className='interceptor-loading'
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              fullWidth
            >
              Register
            </Button>
          </CardActions>
          <Box sx={{ padding: '0 1em 1em 1em', textAlign: 'center' }}>
            <Typography>Already have an account?</Typography>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Typography sx={{ color: 'primary.main', '&:hover': { color: '#ffbb39' } }}>Log in!</Typography>
            </Link>
          </Box>
        </MuiCard>
      </Zoom>
    </form>
  )
}

export default RegisterForm
