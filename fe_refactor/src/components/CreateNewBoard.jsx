import { useForm } from 'react-hook-form'
import { Controller } from 'react-hook-form'

// Import UI
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Textarea } from '~/components/ui/textarea'
import { Button } from '~/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '~/components/ui/select'

// Nhớ import cái component báo lỗi của mày vào (kiểm tra lại đường dẫn cho chuẩn nhé)
import { FieldErrorAlert } from '~/components/FieldErrorAlert'
import { createNewBoardAPI } from '~/apis'
import { useNavigate } from 'react-router-dom'

const BOARD_TYPES = {
  PUBLIC: 'public',
  PRIVATE: 'private'
}

const CreateNewBoard = () => {
  const navigate = useNavigate()
  const { register, handleSubmit, control, formState: { errors } } = useForm({
    defaultValues: {
      title: '',
      description: '',
      type: BOARD_TYPES.PUBLIC
    }
  })

  const onSubmit = (values) => {
    const formattedValues = {
      ...values,
      title: values.title.trim(),
      description: values.description.trim()
    }
    console.log('🚀 ~ Gửi API nè:', formattedValues)
    createNewBoardAPI(formattedValues)
      .then(res => {
        if (!res.error) {
          navigate(`/boards/${res._id}`)
        }
      })
  }

  return (
    <DialogContent className="sm:max-w-125 bg-slate-900 border-slate-800 text-slate-200 [&>button]:text-slate-400 [&>button:hover]:text-white [&>button:hover]:bg-slate-800 rounded-xl shadow-xl">
      <DialogHeader>
        <DialogTitle className="text-slate-100">Create New Board</DialogTitle>
        <DialogDescription></DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">

        {/* Field 1: Title */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-400">Name <span className="text-red-500">*</span></label>
          <Input
            placeholder="Enter name of board..."
            className="bg-slate-800 border-slate-700 text-slate-200 placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 rounded-lg transition-all"
            {...register('title', {
              required: 'Please enter board name',
              minLength: { value: 3, message: 'Ít nhất 3 ký tự' },
              maxLength: { value: 50, message: 'Tối đa 50 ký tự' },
              validate: (val) => val.trim().length >= 3 || 'Không được chỉ nhập khoảng trắng'
            })}
          />
          {/* Cắm component báo lỗi vào đây, truyền cái message từ object errors qua */}
          {errors.title && <FieldErrorAlert errorMessage={errors.title.message} />}
        </div>

        {/* Field 2: Description */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-400">Description <span className="text-red-500">*</span></label>
          <Textarea
            placeholder="Enter description of board..."
            className="flex w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 resize-none h-24 transition-all"
            {...register('description', {
              required: 'Please enter board description',
              minLength: { value: 3, message: 'Ít nhất 3 ký tự' },
              maxLength: { value: 256, message: 'Tối đa 256 ký tự' },
              validate: (val) => val.trim().length >= 3 || 'Không được chỉ nhập khoảng trắng'
            })}
          />
          {/* Tương tự cho Description */}
          {errors.description && <FieldErrorAlert errorMessage={errors.description.message} />}
        </div>

        {/* Field 3: Type */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-400">
            Type<span className="text-red-500">*</span>
          </label>

          <Controller
            name="type"
            control={control}
            rules={{ required: 'Please select type' }}
            render={({ field }) => (
              <Select
                onValueChange={field.onChange}
                value={field.value}
                defaultValue={field.value}
              >
                <SelectTrigger className="h-9 w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-1 text-sm text-slate-200 shadow-sm transition-colors focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus-visible:outline-none">
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>

                {/* Thêm class popover-content để đè style góc bo hoặc shadow nếu cần */}
                <SelectContent className="bg-slate-900 border-slate-800 text-slate-200 shadow-xl rounded-lg p-1 min-w-[var(--radix-select-trigger-width)]">
                  <SelectItem
                    value={BOARD_TYPES.PUBLIC}
                    className="cursor-pointer py-2 pl-3 pr-8 rounded-md text-sm text-slate-300 data-[state=checked]:text-white focus:bg-slate-800 focus:text-slate-200 data-[state=checked]:bg-slate-800"
                  >
                    Public
                  </SelectItem>
                  <SelectItem
                    value={BOARD_TYPES.PRIVATE}
                    className="cursor-pointer py-2 pl-3 pr-8 rounded-md text-sm text-slate-300 data-[state=checked]:text-white focus:bg-slate-800 focus:text-slate-200 data-[state=checked]:bg-slate-800"
                  >
                    Private
                  </SelectItem>
                </SelectContent>
              </Select>
            )}
          />

          {/* Lỗi hiển thị */}
          {errors.type && <FieldErrorAlert errorMessage={errors.type.message} />}
        </div>

        {/* Nút Submit */}
        <div className="flex justify-end pt-4">
          <Button type="submit" className="bg-indigo-600 text-white hover:bg-indigo-500 font-semibold rounded-lg px-5 py-2 transition-all duration-200">Create Board</Button>
        </div>
      </form>

    </DialogContent>
  )
}

export default CreateNewBoard
