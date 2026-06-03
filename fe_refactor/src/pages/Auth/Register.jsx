import { SignupForm } from '~/components/SignupForm'

const Register = () => {
  return (
    <div
      className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10"
      style={{
        backgroundImage: 'radial-gradient(125% 125% at 50% 10%, #ffffff 40%, #14b8a6 100%)',
        backgroundSize: '100% 100%'
      }}
    >
      <div className="w-full max-w-sm md:max-w-4xl">
        <SignupForm />
      </div>
    </div>
  )
}

export default Register