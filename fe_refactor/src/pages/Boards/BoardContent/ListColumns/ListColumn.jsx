import { useState } from 'react'
import { toast } from 'react-toastify'
import { useDispatch, useSelector } from 'react-redux'
import { cloneDeep } from 'lodash-es'
import { generatePlaceholderCard } from '~/utils/formatters'
import { createNewColumnAPI } from '~/apis'
import { selectCurrentActiveBoard, updateCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Plus, X } from 'lucide-react'
import Column from './Column/Column'

function ListColumns({ columns }) {
  const dispatch = useDispatch()
  const board = useSelector(selectCurrentActiveBoard)

  const [openNewColumnForm, setOpenNewColumnForm] = useState(false)
  const [newColumnTitle, setNewColumnTitle] = useState('')

  const toggleOpenNewColumnForm = () => {
    setOpenNewColumnForm(!openNewColumnForm)
    setNewColumnTitle('')
  }

  const addNewColumn = async () => {
    if (!newColumnTitle.trim()) {
      toast.error('Please enter column title!', { position: 'bottom-right' })
      return
    }

    const newColumnData = {
      title: newColumnTitle.trim()
    }

    const createdColumn = await createNewColumnAPI({
      ...newColumnData,
      boardId: board._id
    })

    createdColumn.cards = [generatePlaceholderCard(createdColumn)]
    createdColumn.cardOrderIds = [generatePlaceholderCard(createdColumn)._id]

    const newBoard = cloneDeep(board)
    newBoard.columns.push(createdColumn)
    newBoard.columnOrderIds.push(createdColumn._id)
    dispatch(updateCurrentActiveBoard(newBoard))

    toggleOpenNewColumnForm()
    setNewColumnTitle('')
  }

  return (
    <SortableContext items={columns?.map(c => c._id) || []} strategy={horizontalListSortingStrategy}>
      <div className="bg-transparent w-full h-full flex overflow-x-auto overflow-y-hidden gap-4 pb-2 select-none">
        {columns?.map(column => (
          <Column
            key={column._id}
            column={column}
          />
        ))}

        {/* Box Add new Column */}
        {!openNewColumnForm ? (
          <div
            onClick={toggleOpenNewColumnForm}
            className="min-w-[272px] max-w-[272px] rounded-xl h-fit bg-slate-900/40 border border-slate-800/60 hover:bg-slate-900/80 transition-all duration-200 cursor-pointer p-1.5 shadow-md flex items-center"
          >
            <Button
              variant="ghost"
              className="w-full justify-start text-slate-400 hover:text-slate-200 hover:bg-transparent gap-2 font-semibold cursor-pointer h-9 text-sm"
            >
              <Plus className="h-4 w-4 text-indigo-400" />
              Add new column
            </Button>
          </div>
        ) : (
          <div className="min-w-[272px] max-w-[272px] p-3 rounded-xl h-fit bg-slate-900 border border-slate-800/80 shadow-xl flex flex-col gap-3">
            <Input
              id="outlined-search"
              placeholder="Enter column title..."
              type="text"
              className="bg-slate-800 border-slate-700 text-white text-xs h-9 placeholder:text-slate-400 rounded-lg focus-visible:border-indigo-500 focus-visible:ring-0 focus-visible:ring-offset-0 transition-all"
              autoFocus
              value={newColumnTitle}
              onChange={(e) => setNewColumnTitle(e.target.value)}
            />
            <div className="flex items-center gap-2">
              <Button
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer h-8.5 text-xs rounded-lg px-4 transition-all duration-200"
                onClick={addNewColumn}
              >
                Add column
              </Button>
              <button
                onClick={toggleOpenNewColumnForm}
                className="text-slate-400 hover:text-red-400 cursor-pointer p-1.5 transition-colors rounded-lg hover:bg-slate-800/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </SortableContext>
  )
}

export default ListColumns
