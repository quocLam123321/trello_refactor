// Board List

import { useDispatch } from "react-redux"
import AppBar from "~/components/AppBar/AppBar"
import { Button } from "~/components/ui/button"
import { logoutUserAPI } from "~/redux/user/userSlice"

const Boards = () => {
  const dispatch = useDispatch()
  const handleLogout = () => {
    dispatch(logoutUserAPI())
  }
  return (
    <div className="w-full min-h-screen bg-background">
      <AppBar />
      <Button onClick={handleLogout}>Logout</Button>
    </div>
  )
}

export default Boards