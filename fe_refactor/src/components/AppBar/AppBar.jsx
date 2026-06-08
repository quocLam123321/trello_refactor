import { Link } from "react-router-dom"
import { Button } from "~/components/ui/button"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "~/components/ui/dropdown-menu"
import { Plus, Kanban } from "lucide-react"

import { Avatar, AvatarImage } from "~/components/ui/avatar"

// Import các component con đã tách
import SearchBoard from "./SearchBoard"
import Notification from "./Notification"
import { useDispatch, useSelector } from "react-redux"
import { logoutUserAPI, selectCurrentUser } from "~/redux/user/userSlice"
import UserDialog from "../User/UserDialog"
import { useState } from "react"
import CreateNewBoard from "../CreateNewBoard"
import { Dialog, DialogTrigger } from "../ui/dialog"

export default function AppBar() {
  const currentUser = useSelector(selectCurrentUser)
  const dispatch = useDispatch()

  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false)

  const handleLogout = () => {
    dispatch(logoutUserAPI())
  }

  return (
    <>
      <header className="w-full h-12 bg-[#1d2125] flex items-center justify-between px-4 shadow-sm select-none">
        {/* VÙNG BÊN TRÁI: LOGO & NÚT TẠO MỚI */}
        <div className="flex items-center gap-4">
          {/* Logo Trello */}
          <Link to="/" className="flex items-center gap-1.5 text-white hover:bg-white/20 px-2 py-1 rounded transition-colors">
            <Kanban className="h-5 w-5 fill-white text-[#026aa7] dark:text-[#1d2125]" />
            <span className="font-bold text-lg tracking-wide">Trello</span>
          </Link>

          {/* Nút Tạo mới (Create Button) */}
          <Dialog>
            <DialogTrigger asChild>
              <Button 
                className="bg-white/20 hover:bg-white/30 text-white font-medium shadow-none border-none h-8 px-3 gap-1 cursor-pointer"
                size="sm"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Create</span>
              </Button>
            </DialogTrigger>
            <CreateNewBoard />
          </Dialog>
        </div>

        {/* VÙNG BÊN PHẢI: SEARCH, NOTIFICATION & USER MENU */}
        <div className="flex items-center gap-2 pl-2">
          
          {/* Ô Tìm kiếm */}
          <SearchBoard />

          {/* Icon Thông báo */}
          <Notification />

          {/* Avatar kiêm Dropdown Menu điều hướng User */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="outline-none focus:ring-2 rounded-full transition-all cursor-pointer">
                {/* Chèn Avatar của shadcn vào đây */}
                <Avatar className="h-8 w-8 hover:brightness-110 transition-all">
                  {/* Link ảnh đại diện từ database, ví dụ: user?.avatar */}
                  <AvatarImage src={currentUser?.avatar?.url} alt="User Avatar" />
                  
                  {/* Fallback: Hiển thị chữ cái đầu nếu ảnh bị lỗi hoặc không tồn tại */}
                  {/* <AvatarFallback className="bg-purple-700 text-white font-semibold text-sm">
                    QL
                  </AvatarFallback> */}
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent className="w-56 mt-1 bg-[#282e33] border-[#384148] text-[#b6c2cf]" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none text-slate-200">{currentUser?.displayName}</p>
                  <p className="text-xs leading-none text-[#9fadbc]">{currentUser?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-[#384148]" />
              <DropdownMenuItem
                className="cursor-pointer focus:bg-[#323940] focus:text-slate-100"
                onSelect={(e) => {
                  e.preventDefault()
                  setIsUserDialogOpen(true)
                }}
              >
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer focus:bg-[#323940] focus:text-slate-100"
                // onSelect={(e) => {
                //   e.preventDefault()
                //   setIsUserDialogOpen(true)
                // }}
              >
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-[#384148]" />
              <DropdownMenuItem 
                onClick={handleLogout} 
                className="text-red-400 cursor-pointer focus:text-red-300 focus:bg-[#4a1c1c]"
              >
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <UserDialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen} />
    </>
  )
}