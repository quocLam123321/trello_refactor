// TrungQuanDev: https://youtube.com/@trungquandev
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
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
import Alert from '@mui/material/Alert'
// react hook form
import { useForm } from 'react-hook-form'
// validators form
import {
  FIELD_REQUIRED_MESSAGE,
  EMAIL_RULE,
  EMAIL_RULE_MESSAGE,
  PASSWORD_RULE,
  PASSWORD_RULE_MESSAGE
} from '~/utils/validators'
// field error alert
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import { useDispatch } from 'react-redux'
import { loginUserAPI } from '~/redux/user/userSlice'
import { toast } from 'react-toastify'

function LoginForm() {
  // react hook form
  const { register, handleSubmit, formState: { errors } } = useForm()
  let [searchParams] = useSearchParams()
  const { verifiedEmail, registeredEmail } = Object.fromEntries([...searchParams])
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const submitLogIn = (data) => {
    const { email, password } = data

    toast.promise(
      dispatch(loginUserAPI({ email, password })),
      { pending: 'Login in progress...' }
    ).then(res => {
      // đoạn này kiểm tra không có lỗi (login thành công) thì redirect đến routes /
      if (!res.error) navigate('/')
    })
  }
  return (
    <form onSubmit={handleSubmit(submitLogIn)}>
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
            QuocLam
          </Box>
          <Box sx={{ marginTop: '1em', display: 'flex', justifyContent: 'center', flexDirection: 'column', padding: '0 1em', gap: 1 }}>
            {verifiedEmail &&
            <Alert severity="success" sx={{ '.MuiAlert-message': { overflow: 'hidden' } }}>
              Your email&nbsp;
              <Typography variant="span" sx={{ fontWeight: 'bold', '&:hover': { color: '#fdba26' } }}>{verifiedEmail}</Typography>
              &nbsp;has been verified.<br />Now you can login to enjoy our services! Have a good day!
            </Alert>
            }
            {registeredEmail &&
            <Alert severity="info" sx={{ '.MuiAlert-message': { overflow: 'hidden' } }}>
              An email has been sent to&nbsp;
              <Typography variant="span" sx={{ fontWeight: 'bold', '&:hover': { color: '#fdba26' } }}>{registeredEmail}</Typography>
              <br />Please check and verify your account before logging in!
            </Alert>
            }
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
              Login
            </Button>
          </CardActions>
          <Box sx={{ padding: '0 1em 1em 1em', textAlign: 'center' }}>
            <Typography>{'Welcome =)))))'}</Typography>
            <Link to="/register" style={{ textDecoration: 'none' }}>
              <Typography sx={{ color: 'primary.main', '&:hover': { color: '#ffbb39' } }}>Create account!</Typography>
            </Link>
          </Box>
        </MuiCard>
      </Zoom>
    </form>
  )
}

export default LoginForm
