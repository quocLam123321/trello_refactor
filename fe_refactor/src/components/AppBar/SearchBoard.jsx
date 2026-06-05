import { Input } from "~/components/ui/input"
import { Search } from "lucide-react"
import { useCallback, useState } from "react"
import { Popover, PopoverContent, PopoverHeader, PopoverTrigger } from "~/components/ui/popover"
import { createSearchParams } from "react-router-dom"
import { fetchBoardsAPI } from "~/apis"
import { useDebounceFn } from "~/hooks/useDebounceFn"
import { Spinner } from "../ui/spinner"

export default function SearchBoard() {
  const [isLoading, setIsLoading] = useState(false)
  const [boards, setBoards] = useState(null)
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")

	const fetchBoards = useCallback((searchText) => {
    const searchPath = `?${createSearchParams({ 'q[title]': searchText })}`
    fetchBoardsAPI(searchPath)
      .then(res => {
        setBoards(res.boards || [])
        setIsLoading(false)
      })
  }, [])
	const debouncedFetchBoards = useDebounceFn(fetchBoards, 500)

  const handleSearch = (e) => {
    const searchText = e.target.value
		setSearchValue(searchText)
		// Nếu có chữ thì mở Popover, xóa hết chữ thì đóng lại
    if (searchText.trim()) {
      setIsLoading(true)
      setBoards(null)
      setOpen(true)
    } else {
      setIsLoading(false)
      setOpen(false)
			return
    }
		debouncedFetchBoards(searchText)
  }

  return (
    // 1. Phải truyền state open vào đây để kiểm soát việc đóng/mở
    <Popover
			open={open} 
			onOpenChange={(isOpen) => {
				// Nếu hành động là MỞ (isOpen = true) NHƯNG ô input đang trống rỗng
				// => Chặn lại, ép nó phải đóng (false)
				if (isOpen && !searchValue.trim()) {
					setOpen(false)
					return
				}
				// Các trường hợp khác (ví dụ user click ra ngoài màn hình để đóng Popover) 
				// thì cứ cho phép đổi state bình thường
				setOpen(isOpen)
			}}
		>
      {/* 2. Bọc ô Input vào PopoverTrigger. Dùng asChild để nó không tự sinh ra thẻ <button> bọc ngoài gây vỡ layout */}
      <PopoverTrigger asChild>
        <div className="relative w-full max-w-62.5 sm:max-w-75">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500 dark:text-slate-400" />
          <Input
            type="search"
            value={searchValue}
            placeholder="Tìm kiếm..."
            className="w-full pl-9 pr-9 h-9 bg-[#22272b] hover:bg-[#2c333a] focus-visible:bg-white focus-visible:text-black border border-[#454f59] text-slate-200 [&::-webkit-search-cancel-button]:appearance-none"
            onChange={handleSearch}
          />
        </div>
      </PopoverTrigger>

      {/* 3. Nội dung xổ xuống */}
      <PopoverContent 
        align="start" // Căn mép trái của Popover bằng đúng mép trái của Input
        className="w-62.5 sm:w-75 p-1 mt-1 max-h-80 overflow-y-auto"
        // Quan trọng: Ngăn Popover giật focus của Input khi vừa mở ra (nếu không mày gõ 1 chữ là nó tịt luôn không cho gõ chữ thứ 2)
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <PopoverHeader className="flex gap-1">
          {/* Trạng thái 1: Đang gọi API -> Chỉ hiện Spinner */}
          {isLoading && (
            <div className="flex justify-center items-center py-4">
              <Spinner className="w-5 h-5 text-slate-600" />
              <span className="text-slate-600 text-sm ml-2">Finding Boards...</span>
            </div>
          )}

          {/* Trạng thái 2: Đã gọi API xong (!isLoading), API trả về mảng nhưng mảng rỗng -> Báo không tìm thấy */}
          {!isLoading && boards !== null && boards.length === 0 && (
            <div className="text-center text-slate-500 text-sm py-3">
              Boards not found
            </div>
          )}

          {/* Trạng thái 3: Đã gọi API xong (!isLoading) và có dữ liệu -> Render danh sách */}
          {!isLoading && boards && boards.length > 0 &&
            boards.map(board => {
              return (
                <div
                  key={board._id}
                  className="flex items-center px-3 py-2 text-stone-600 hover:bg-[#323940] hover:text-slate-200 rounded-lg font-medium cursor-pointer transition-colors"
                  onClick={() => console.log('board: ', board)}
                >
                  {board?.title}
                </div>
              )
            })
          }
				</PopoverHeader>
      </PopoverContent>
    </Popover>
  )
}
