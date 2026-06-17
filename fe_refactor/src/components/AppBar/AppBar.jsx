import { Link } from 'react-router-dom'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '~/components/ui/dropdown-menu'
import { Plus, Kanban } from 'lucide-react'

import { Avatar, AvatarImage } from '~/components/ui/avatar'

// Import các component con đã tách
import SearchBoard from './SearchBoard'
import Notification from './Notification'
import { useDispatch, useSelector } from 'react-redux'
import { logoutUserAPI, selectCurrentUser } from '~/redux/user/userSlice'
import UserDialog from '../User/UserDialog'
import { useState } from 'react'
import CreateNewBoard from '../CreateNewBoard'
import { Dialog, DialogTrigger } from '../ui/dialog'

export default function AppBar() {
  const currentUser = useSelector(selectCurrentUser)
  const dispatch = useDispatch()

  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false)

  const handleLogout = () => {
    dispatch(logoutUserAPI())
  }

  return (
    <>
      <header style={{ height: 'var(--trello-app-bar-height)' }} className="w-full bg-slate-900 border-b border-slate-800/80 flex items-center justify-between px-4 shadow-md select-none">
        {/* VÙNG BÊN TRÁI: LOGO & NÚT TẠO MỚI */}
        <div className="flex items-center gap-4">
          {/* Logo Trello */}
          <Link to="/" className="flex items-center gap-1.5 text-slate-100 hover:bg-slate-800/80 px-2 py-1 rounded-lg transition-all duration-200">
            <Kanban className="h-5 w-5 fill-indigo-500 text-indigo-500" />
            <span className="font-bold text-lg tracking-wide bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">Trello</span>
          </Link>

          {/* Nút Tạo mới (Create Button) */}
          <Dialog>
            <DialogTrigger asChild>
              <Button
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-md transition-all duration-200 h-8 px-3 gap-1 cursor-pointer rounded-lg"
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
              <button className="outline-none focus:ring-2 focus:ring-slate-800 rounded-full transition-all cursor-pointer">
                {/* Chèn Avatar của shadcn vào đây */}
                <Avatar className="h-8 w-8 hover:brightness-110 border border-slate-800 transition-all">
                  {/* Link ảnh đại diện từ database, ví dụ: user?.avatar */}
                  <AvatarImage src={currentUser?.avatar?.url} alt="User Avatar" />

                  {/* Fallback: Hiển thị chữ cái đầu nếu ảnh bị lỗi hoặc không tồn tại */}
                  {/* <AvatarFallback className="bg-purple-700 text-white font-semibold text-sm">
                    QL
                  </AvatarFallback> */}
                </Avatar>
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-56 mt-1 bg-slate-900 border-slate-800 text-slate-200 shadow-xl rounded-xl p-1.5" align="end" forceMount>
              <DropdownMenuLabel className="font-normal px-2 py-1.5">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-semibold leading-none text-slate-100">{currentUser?.displayName}</p>
                  <p className="text-xs leading-none text-slate-400">{currentUser?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuItem
                className="cursor-pointer py-2 px-2.5 rounded-lg focus:bg-slate-800 focus:text-slate-100"
                onSelect={(e) => {
                  e.preventDefault()
                  setIsUserDialogOpen(true)
                }}
              >
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer py-2 px-2.5 rounded-lg focus:bg-slate-800 focus:text-slate-100"
              >
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-red-400 cursor-pointer py-2 px-2.5 rounded-lg focus:text-red-300 focus:bg-red-950/40"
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