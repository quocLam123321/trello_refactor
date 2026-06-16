// Board List
import { Activity, SquarePlus, AlignStartHorizontal, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { fetchBoardsAPI } from '~/apis'
import { Tooltip, TooltipTrigger, TooltipContent } from '~/components/ui/tooltip'
import AppBar from '~/components/AppBar/AppBar'
import CreateNewBoard from '~/components/CreateNewBoard'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import { Dialog, DialogTrigger } from '~/components/ui/dialog'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from '~/components/ui/pagination'
import { DEFAULT_ITEMS_PER_PAGE, DEFAULT_PAGE } from '~/utils/constants'
import { generatePagination } from '~/utils/formatters'

const Boards = () => {
  const [boards, setBoards] = useState(null)
  const [totalPages, setTotalPages] = useState(null)
  const [renderItem, setRenderItem] = useState('Boards')

  const navigate = useNavigate()

  const [searchParams] = useSearchParams()
  const currentPage = parseInt(searchParams.get('page')) || DEFAULT_PAGE
  // console.log('🚀 ~ currentPage:', currentPage)

  useEffect(() => {
    fetchBoardsAPI(`?page=${currentPage}`).then(res => {
      setBoards(res.boards)
      setTotalPages(Math.ceil(res.totalBoards / DEFAULT_ITEMS_PER_PAGE))
      // setTotalPages(16)
    })
  }, [currentPage])

  if (!boards) {
    return <PageLoadingSpinner caption="Loading boards..." />
  }
  return (
    <>
      <AppBar />

      {/* Thẻ bọc ngoài cùng: overflow-x-auto để phòng hờ màn hình quá hẹp, và fix cứng chiều cao */}
      <div className="overflow-x-auto h-[calc(100vh-3rem)] w-full bg-[#0b0f19]">

        {/* Lưới Grid chính */}
        {/* Tao để tạm min-w-[850px] thay cho 160vh của mày vì vh là chiều cao, dùng cho width dễ sinh lỗi responsive */}
        <div className="grid grid-cols-4 gap-4 h-full p-4 min-w-375">

          {/* ================= CỘT SIDEBAR (1/4) ================= */}
          {/* Thêm h-fit để Sidebar chỉ cao bằng nội dung của nó, không bị kéo dãn móp méo */}
          <div className="col-span-1 h-fit bg-slate-900 border border-slate-800/80 shadow-xl rounded-xl p-3">
            <nav className="flex flex-col gap-1">

              {/* Item 1: Bảng (Trạng thái Active - Đang chọn) */}
              <div
                className="flex items-center gap-3 px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg font-medium cursor-pointer transition-colors"
                onClick={() => setRenderItem('Boards')}
              >
                <AlignStartHorizontal className="w-4 h-4 text-indigo-400" />
                <span>Boards</span>
              </div>

              {/* Item 2: Mẫu (Trạng thái Inactive) */}
              <div
                className="flex items-center gap-3 px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg font-medium cursor-pointer transition-colors"
                onClick={() => setRenderItem('Templates')}
              >
                <SquarePlus className="w-4 h-4 text-indigo-400" />
                <span>Templates</span>
              </div>

              {/* Item 3: Trang chủ (Trạng thái Inactive) */}
              <div
                className="flex items-center gap-3 px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg font-medium cursor-pointer transition-colors"
                onClick={() => setRenderItem('Home')}
              >
                <Activity className="w-4 h-4 text-indigo-400" />
                <span>Home</span>
              </div>

              {/* Dòng kẻ ngang (Divider) phân cách */}
              <div className="h-px w-full bg-slate-800 my-1"></div>

              {/* Nút Create (Tạo mới) */}
              <Dialog>
                <DialogTrigger asChild>
                  <div className="flex items-center gap-3 px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg font-medium cursor-pointer transition-colors">
                    <Plus className="w-4 h-4 text-indigo-400" />
                    <span>Create New Board</span>
                  </div>
                </DialogTrigger>
                <CreateNewBoard />
              </Dialog>

            </nav>
          </div>
          {/* ================= MAIN CONTENT (3/4) ================= */}
          {renderItem === 'Boards' &&
            <div className="col-span-3 bg-slate-900 border border-slate-800/80 shadow-xl p-5 rounded-xl flex flex-col h-full min-h-0 text-slate-200">
              {/* 1. Header của Main Content (Tiêu đề) */}
              <div className="shrink-0 mb-4 pb-2 border-b border-slate-800">
                <h2 className="font-bold text-xl text-slate-100">Your Boards</h2>
              </div>
              {/* 2. Body của Main Content (Danh sách Boards) */}
              <div className="flex-1 overflow-y-auto pr-2">
                {!boards && <p className="text-slate-400">Loading...</p>}

                {boards?.length === 0 && <p className="text-slate-400">No boards created.</p>}

                {boards?.length > 0 && (
                // Thêm grid-rows-6 và sm:grid-rows-4, đi kèm h-full
                  <div className="grid grid-cols-3 grid-rows-4 gap-4 h-full">
                    {boards.map((board) => (
                      <div
                        onClick={() => navigate(`/boards/${board._id}`)}
                        key={board._id}
                        // Chỉ cần flex flex-col justify-between, Grid sẽ tự động lo phần chiều cao cho mày
                        className="p-4 border border-slate-800/60 rounded-xl bg-slate-800/60 hover:bg-slate-800 hover:border-indigo-500/50 shadow-md cursor-pointer transition-all duration-200 flex flex-col justify-between"
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <h3 className="font-semibold text-lg text-indigo-400 truncate">
                              {board.title}
                            </h3>
                          </TooltipTrigger>
                          <TooltipContent>{board.title}</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <p className="text-slate-400 text-sm mt-2 line-clamp-2">
                              {board.description || 'No description'}
                            </p>
                          </TooltipTrigger>
                          <TooltipContent>{board.description || 'No description'}</TooltipContent>
                        </Tooltip>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Footer của Main Content (Để dành cho Phân trang sau này) */}
              <div className="shrink-0 mt-4 pt-4 border-t border-slate-800 flex items-center justify-center">
                {totalPages > 0 &&
              <Pagination>
                <PaginationContent>

                  {/* NÚT PREVIOUS */}
                  {currentPage > 1
                    ? <PaginationPrevious
                      className="hover:bg-slate-800 hover:text-white cursor-pointer"
                      onClick={() => navigate(`/boards?page=${Math.max(1, currentPage - 1)}`)}
                    />
                    : <PaginationPrevious className="pointer-events-none opacity-50" />
                  }

                  {/* CÁC NÚT SỐ TRANG */}
                  {generatePagination(currentPage, totalPages).map((item, index) => {
                    if (item === '...') {
                      return (
                        <PaginationItem key={index}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      )
                    }

                    return (
                      <PaginationItem key={index}>
                        <PaginationLink
                          isActive={item === currentPage}
                          className="hover:bg-slate-800 hover:text-white bg-inherit cursor-pointer"
                          onClick={() => navigate(`/boards?page=${item}`)}
                        >
                          {item}
                        </PaginationLink>
                      </PaginationItem>
                    )
                  })}

                  {/* NÚT NEXT */}
                  {currentPage < totalPages
                    ? <PaginationNext
                      className="hover:bg-slate-800 hover:text-white cursor-pointer"
                      onClick={() => navigate(`/boards?page=${Math.min(totalPages, currentPage + 1)}`)}
                    />
                    : <PaginationNext className="pointer-events-none opacity-50" />
                  }

                </PaginationContent>
              </Pagination>
                }
              </div>

            </div>
          }
          {renderItem === 'Templates' &&
            <div className="col-span-3 bg-slate-900 border border-slate-800/80 shadow-xl p-5 rounded-xl flex flex-col h-full min-h-0 text-slate-200">
              <div className="shrink-0 mb-4 pb-2 border-b border-slate-800">
                <h2 className="font-bold text-xl text-slate-100">Templates</h2>
              </div>
              <div className="text-slate-400">
                Feature in development...
              </div>
            </div>
          }
          {renderItem === 'Home' &&
            <div className="col-span-3 bg-slate-900 border border-slate-800/80 shadow-xl p-5 rounded-xl flex flex-col h-full min-h-0 text-slate-200">
              <div className="shrink-0 mb-4 pb-2 border-b border-slate-800">
                <h2 className="font-bold text-xl text-slate-100">Home</h2>
              </div>
              <div className="text-slate-400">
                Feature in development...
              </div>
            </div>
          }
        </div>
      </div>
    </>
  )
}

export default Boards