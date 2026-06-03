import { useLocation } from "react-router-dom"
import Login from "./Login"
import Register from "./Register"


const Auth = () => {
    const location = useLocation()
    const isLogin = location.pathname === '/auth/login'
    const isRegister = location.pathname === '/auth/register'
  return (
    <div>
        {isLogin && <Login />}
        {isRegister && <Register />}
    </div>
  )
}

export default Auth