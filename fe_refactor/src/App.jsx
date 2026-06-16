import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Auth from './pages/Auth/Auth'
import Boards from './pages/Boards'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from './redux/user/userSlice'
import Board from './pages/Boards/_id'
import AccountVerification from './pages/Auth/AccountVerification'

// Protected Route
const ProtectedRoute = ({ currentUser }) => {
  if (!currentUser) {
    return <Navigate to='/auth/login' replace={true} />
  }
  return <Outlet />
}

const PublicRoute = ({ currentUser }) => {
  if (currentUser) {
    return <Navigate to='/boards' replace={true} />
  }
  return <Outlet />
}

function App() {
  const currentUser = useSelector(selectCurrentUser)
  return (
    <Routes>
      {/* Redirect Route */}
      <Route path="/" element={<Navigate to="/boards" replace={true} />} />
      {/* Board */}
      <Route element={<ProtectedRoute currentUser={currentUser} />}>
        <Route path="/boards" element={<Boards />} />
        <Route path="/boards/:boardId" element={<Board />} />
      </Route>
      {/* Auth */}
      <Route element={<PublicRoute currentUser={currentUser} />} >
        <Route path="/auth/login" element={<Auth />} />
        <Route path="/auth/register" element={<Auth />} />
      </Route>
      <Route path="/account/verification" element={<AccountVerification />} />
    </Routes>
  )
}

export default App
