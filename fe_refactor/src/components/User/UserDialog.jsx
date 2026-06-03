import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs"
import { Avatar, AvatarImage } from "~/components/ui/avatar"
import { useDispatch, useSelector } from "react-redux"
import { selectCurrentUser, updateUserProfileAPI } from "~/redux/user/userSlice"
import { Camera } from "lucide-react"

// Import 2 tab con xử lý logic riêng biệt
import TabProfile from "./Tabs/TabProfile"
import TabSecurity from "./Tabs/TabSecurity"
import TabConfig from "./Tabs/TabConfig"
import { singleFileValidator } from "~/utils/validators"
import { toast } from "react-toastify"

export default function UserDialog({ open, onOpenChange }) {
  const dispatch = useDispatch()
  const currentUser = useSelector(selectCurrentUser)

  const handleAvatarUpload = (e) => {
    const currentFile = e.target.files?.[0]
    const error = singleFileValidator(currentFile)
    if (error) {
      console.error("Validation error:", error)
      return
    }
    
    // sử dụng formData để gửi file lên server
    const reqData = new FormData()
    reqData.append("avatar", currentFile)
    // Cách để log được dữ liệu thông qua FormData
    // console.log('reqData: ', reqData)
    // for (const value of reqData.values()) {
    //   console.log('reqData Value: ', value)
    // }

    // Gọi API...
    toast.promise(
      dispatch(updateUserProfileAPI(reqData)),
      { pending: 'Updating...' }
    ).then(res => {
      // update thành công thì làm gì tiếp tùy dự án
      if (!res.error) {
        toast.success('Your account has been updated successfully!', { theme: 'colored' })
      }
    }).finally(() => {
      // lưu ý: dù call api thành công hay hay không thì cũng phải clear giá trị của file input, nếu không thì sẽ không thể chọn cùng một file liên tiếp được
      e.target.value = ''
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-137.5 p-0 overflow-hidden bg-white dark:bg-slate-900 gap-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle>Account Settings</DialogTitle>
          <DialogDescription>
            Manage your account settings, profile photo, and security options.
          </DialogDescription>
        </DialogHeader>

        {/* NỬA TRÊN: USER PROFILE & UPDATE AVATAR */}
        <div className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
          <div className="relative group">
            <Avatar className="h-24 w-24 border-2 border-white shadow">
              <AvatarImage src={currentUser?.avatar} alt="User Avatar" />
              {/* <AvatarFallback className="bg-purple-700 text-white text-2xl font-bold">
                QL
              </AvatarFallback> */}
            </Avatar>
            
            {/* Nút Upload ẩn/hiện đè lên Avatar */}
            <label 
              htmlFor="avatar-input" 
              className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-xs gap-1 font-medium"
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

          <h2 className="text-xl font-bold mt-3 text-slate-800 dark:text-slate-100">
            {currentUser?.displayName}
          </h2>
          <p className="text-sm text-muted-foreground">{currentUser?.email}</p>
        </div>

        {/* NỬA DƯỚI: HỆ THỐNG TABS DÙNG SHADCN */}
        <div className="p-6">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="config">Config</TabsTrigger>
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
