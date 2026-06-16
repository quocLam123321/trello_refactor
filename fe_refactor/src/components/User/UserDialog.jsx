import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '~/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar'
import { useDispatch, useSelector } from 'react-redux'
import { selectCurrentUser, updateUserProfileAPI } from '~/redux/user/userSlice'
import { Camera } from 'lucide-react'

// Import 2 tab con xử lý logic riêng biệt
import TabProfile from './Tabs/TabProfile'
import TabSecurity from './Tabs/TabSecurity'
import TabConfig from './Tabs/TabConfig'
import { singleFileValidator } from '~/utils/validators'
import { toast } from 'react-toastify'

export default function UserDialog({ open, onOpenChange }) {
  const dispatch = useDispatch()
  const currentUser = useSelector(selectCurrentUser)

  const handleAvatarUpload = (e) => {
    const currentFile = e.target.files?.[0]
    const error = singleFileValidator(currentFile)
    if (error) {
      console.error('Validation error:', error)
      return
    }

    // sử dụng formData để gửi file lên server
    const reqData = new FormData()
    reqData.append('avatar', currentFile)

    // Gọi API...
    toast.promise(
      dispatch(updateUserProfileAPI(reqData)),
      { pending: 'Updating...' }
    ).then(res => {
      if (!res.error) {
        toast.success('Your account has been updated successfully!', { theme: 'colored' })
      }
    }).finally(() => {
      e.target.value = ''
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Đổi màu nền Dialog và viền */}
      <DialogContent className="sm:max-w-137.5 p-0 overflow-hidden bg-slate-900 border-slate-800 text-slate-200 gap-0 shadow-xl rounded-xl">

        {/* HEADER */}
        <DialogHeader className="p-6 pb-2 text-left">
          <DialogTitle className="text-slate-100">Account Settings</DialogTitle>
          <DialogDescription className="text-slate-400">
            Manage your account settings, profile photo, and security options.
          </DialogDescription>
        </DialogHeader>

        {/* NỬA TRÊN: USER PROFILE & UPDATE AVATAR */}
        {/* Nền hơi tối hơn xíu để tách biệt với phần dưới */}
        <div className="flex flex-col items-center justify-center pt-2 pb-6">
          <div className="relative group">
            {/* Đổi viền avatar thành xám tối thay vì trắng */}
            <Avatar className="h-24 w-24 border-2 border-slate-800 shadow-md">
              <AvatarImage src={currentUser?.avatar?.url} alt="User Avatar" />
              <AvatarFallback className="bg-indigo-600 text-white text-3xl font-bold uppercase">
                {currentUser?.displayName?.charAt(0) || currentUser?.email?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>

            {/* Tăng độ đậm của overlay từ black/40 lên black/60 nhìn cho rõ chữ khi hover */}
            <label
              htmlFor="avatar-input"
              className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-xs gap-1 font-medium"
            >
              <Camera className="w-4 h-4" />
              Change Photo
            </label>
            <input
              id="avatar-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
            />
          </div>

          <h2 className="text-xl font-bold mt-3 text-slate-200">
            {currentUser?.displayName}
          </h2>
          <p className="text-sm text-slate-400">{currentUser?.email}</p>
        </div>

        {/* NỬA DƯỚI: HỆ THỐNG TABS DÙNG SHADCN */}
        <div className="p-6">
          <Tabs defaultValue="profile" className="w-full">

            {/* Chỉnh lại nền của thanh Tabs và màu khi Active */}
            <TabsList className="grid w-full grid-cols-3 mb-5 bg-slate-950 rounded-lg p-1">
              <TabsTrigger
                value="profile"
                className="text-slate-400 hover:text-slate-200 data-[state=active]:bg-slate-800 data-[state=active]:text-slate-100 data-[state=active]:shadow-sm transition-all rounded-md cursor-pointer"
              >
                Profile
              </TabsTrigger>

              <TabsTrigger
                value="security"
                className="text-slate-400 hover:text-slate-200 data-[state=active]:bg-slate-800 data-[state=active]:text-slate-100 data-[state=active]:shadow-sm transition-all rounded-md cursor-pointer"
              >
                Security
              </TabsTrigger>

              <TabsTrigger
                value="config"
                className="text-slate-400 hover:text-slate-200 data-[state=active]:bg-slate-800 data-[state=active]:text-slate-100 data-[state=active]:shadow-sm transition-all rounded-md cursor-pointer"
              >
                Config
              </TabsTrigger>
            </TabsList>

            {/* Nội dung Tab 1 */}
            <TabsContent value="profile" className="mt-0">
              <TabProfile />
            </TabsContent>

            {/* Nội dung Tab 2 */}
            <TabsContent value="security" className="mt-0">
              <TabSecurity />
            </TabsContent>

            {/* Nội dung Tab 3 */}
            <TabsContent value="config" className="mt-0">
              <TabConfig />
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  )
}
