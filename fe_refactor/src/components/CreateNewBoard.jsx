import { useForm } from "react-hook-form"

// Import UI
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog"
import { Input } from "~/components/ui/input"
import { Textarea } from "~/components/ui/textarea"
import { Button } from "~/components/ui/button"

// Nhớ import cái component báo lỗi của mày vào (kiểm tra lại đường dẫn cho chuẩn nhé)
import { FieldErrorAlert } from "~/components/FieldErrorAlert" 
import { createNewBoardAPI } from "~/apis"
import { useNavigate } from "react-router-dom"

const BOARD_TYPES = {
  PUBLIC: 'public',
  PRIVATE: 'private'
}

const CreateNewBoard = () => {
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      title: "",
      description: "",
      type: BOARD_TYPES.PUBLIC,
    },
  })

  const onSubmit = (values) => {
    const formattedValues = {
      ...values,
      title: values.title.trim(),
      description: values.description.trim()
    }
    console.log("🚀 ~ Gửi API nè:", formattedValues)
    createNewBoardAPI(formattedValues)
      .then(res => {
        if (!res.error) {
          navigate(`/boards/${res._id}`)
        }
      })
  }

  return (
    <DialogContent className="sm:max-w-125 bg-[#282e33] border-[#384148] text-slate-200 [&>button]:text-[#9fadbc] [&>button:hover]:text-white [&>button:hover]:bg-[#323940]">
      <DialogHeader>
        <DialogTitle className="text-slate-200">Tạo Board Mới</DialogTitle>
        <DialogDescription></DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
        
        {/* Field 1: Title */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#9fadbc]">Tên Board <span className="text-red-500">*</span></label>
          <Input 
            placeholder="Nhập tên board..."
            className="bg-[#22272b] border-[#384148] text-slate-200 placeholder:text-[#9fadbc]/50 focus-visible:ring-1 focus-visible:ring-[#579dff] focus-visible:border-[#579dff]"
            {...register("title", { 
              required: "Vui lòng nhập tên Board",
              minLength: { value: 3, message: "Ít nhất 3 ký tự" },
              maxLength: { value: 50, message: "Tối đa 50 ký tự" },
              validate: (val) => val.trim().length >= 3 || "Không được chỉ nhập khoảng trắng"
            })}
          />
          {/* Cắm component báo lỗi vào đây, truyền cái message từ object errors qua */}
          {errors.title && <FieldErrorAlert errorMessage={errors.title.message} />}
        </div>

        {/* Field 2: Description */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#9fadbc]">Mô tả <span className="text-red-500">*</span></label>
          <Textarea 
            placeholder="Nhập mô tả ngắn..." 
            className="flex w-full rounded-md bg-[#22272b] border border-[#384148] px-3 py-2 text-sm text-slate-200 placeholder:text-[#9fadbc]/50 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#579dff] focus-visible:border-[#579dff] resize-none h-24"
            {...register("description", { 
              required: "Vui lòng nhập mô tả",
              minLength: { value: 3, message: "Ít nhất 3 ký tự" },
              maxLength: { value: 256, message: "Tối đa 256 ký tự" },
              validate: (val) => val.trim().length >= 3 || "Không được chỉ nhập khoảng trắng"
            })}
          />
          {/* Tương tự cho Description */}
          {errors.description && <FieldErrorAlert errorMessage={errors.description.message} />}
        </div>

        {/* Field 3: Type */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#9fadbc]">Loại Board <span className="text-red-500">*</span></label>
          <select 
            className="flex h-9 w-full rounded-md bg-[#22272b] border border-[#384148] px-3 py-1 text-sm text-slate-200 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#579dff] focus-visible:border-[#579dff]"
            {...register("type", { required: "Vui lòng chọn loại" })}
          >
            <option value={BOARD_TYPES.PUBLIC} className="bg-[#282e33] text-slate-200">Công khai (Public)</option>
            <option value={BOARD_TYPES.PRIVATE} className="bg-[#282e33] text-slate-200">Riêng tư (Private)</option>
          </select>
          {/* Và Type */}
          {errors.type && <FieldErrorAlert errorMessage={errors.type.message} />}
        </div>

        {/* Nút Submit */}
        <div className="flex justify-end pt-4">
          <Button type="submit" className="bg-[#579dff] text-[#1d2125] hover:bg-[#85b8ff] font-semibold">Tạo Board</Button>
        </div>
      </form>

    </DialogContent>
  )
}

export default CreateNewBoard
