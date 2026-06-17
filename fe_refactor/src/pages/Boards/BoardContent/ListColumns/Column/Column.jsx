import { useState } from 'react'
import { toast } from 'react-toastify'
import { useDispatch, useSelector } from 'react-redux'
import { cloneDeep } from 'lodash-es'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Tooltip, TooltipTrigger, TooltipContent } from '~/components/ui/tooltip'

import { createNewCardAPI, deleteColumnDetailsAPI, updateColumnDetailsAPI } from '~/apis'
import { selectCurrentActiveBoard, updateCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import ToggleFocusInput from '~/components/Form/ToggleFocusInput'
import ListCards from './ListCards/ListCards'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '~/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '~/components/ui/dialog'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import {
  ChevronDown,
  Plus,
  Scissors,
  Copy,
  Clipboard,
  Trash2,
  Cloud,
  X,
  GripVertical
} from 'lucide-react'

function Column({ column }) {
  const dispatch = useDispatch()
  const board = useSelector(selectCurrentActiveBoard)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column._id,
    data: { ...column }
  })

  const dndKitColumnStyle = {
    transform: CSS.Translate.toString(transform),
    transition,
    height: '100%',
    opacity: isDragging ? 0.5 : undefined
  }

  const [openNewCardForm, setOpenNewCardForm] = useState(false)
  const [newCardTitle, setNewCardTitle] = useState('')
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const toggleOpenNewCardForm = () => {
    setOpenNewCardForm(!openNewCardForm)
    setNewCardTitle('')
  }

  const addNewCard = async () => {
    if (!newCardTitle.trim()) {
      toast.error('Please enter card title!', { position: 'bottom-right' })
      return
    }

    const newCardData = {
      title: newCardTitle.trim(),
      columnId: column._id
    }

    const createdCard = await createNewCardAPI({
      ...newCardData,
      boardId: board._id
    })

    const newBoard = cloneDeep(board)
    const columnToUpdate = newBoard.columns.find(c => c._id === createdCard.columnId)
    if (columnToUpdate) {
      if (columnToUpdate.cards.some(card => card.FE_placeholderCard)) {
        columnToUpdate.cards = [createdCard]
        columnToUpdate.cardOrderIds = [createdCard._id]
      } else {
        columnToUpdate.cards.push(createdCard)
        columnToUpdate.cardOrderIds.push(createdCard._id)
      }
    }
    dispatch(updateCurrentActiveBoard(newBoard))

    toggleOpenNewCardForm()
    setNewCardTitle('')
  }

  const handleDeleteColumn = async () => {
    setIsConfirmOpen(false)
    const newBoard = cloneDeep(board)
    newBoard.columns = newBoard.columns.filter(c => c._id !== column._id)
    newBoard.columnOrderIds = newBoard.columnOrderIds.filter(column_Id => column_Id !== column._id)
    dispatch(updateCurrentActiveBoard(newBoard))

    const res = await deleteColumnDetailsAPI(column._id)
    toast.success(res?.deleteResult, { position: 'bottom-right' })
  }

  const onUpdateColumnTitle = (newTitle) => {
    const newBoard = cloneDeep(board)
    const columnToUpdate = newBoard.columns.find(c => c._id === column._id)
    if (columnToUpdate) {
      columnToUpdate.title = newTitle
    }
    dispatch(updateCurrentActiveBoard(newBoard))
    updateColumnDetailsAPI(column._id, { title: newTitle })
  }

  const orderedCards = column.cards || []

  return (
    <div ref={setNodeRef} style={dndKitColumnStyle} {...attributes}>
      <div
        {...listeners}
        style={{ maxHeight: 'var(--trello-column-max-height)' }}
        className="w-[272px] min-w-[272px] bg-slate-900 border border-slate-800/80 shadow-xl rounded-xl h-fit flex flex-col py-3 gap-2.5 text-slate-200 transition-all duration-200"
      >
        {/* Box Column Header */}
        <div style={{ height: 'var(--trello-column-header-height)' }} className="flex items-center justify-between gap-2 shrink-0 select-none pb-0.5 px-3">
          <div className="flex-1 min-w-0">
            <ToggleFocusInput
              value={column?.title}
              onChangedValue={onUpdateColumnTitle}
              data-no-dnd="true"
              inputFontSize="14px"
            />
          </div>

          {/* Dropdown Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 rounded-lg p-1.5 cursor-pointer transition-colors outline-none focus:ring-0 shrink-0">
                <ChevronDown className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52 bg-slate-900 border-slate-800 text-slate-200 p-1.5 shadow-xl rounded-xl" align="start">
              <DropdownMenuItem onClick={toggleOpenNewCardForm} className="cursor-pointer gap-2 py-1.5 focus:bg-slate-800 rounded-lg">
                <Plus className="h-4 w-4 text-indigo-400" />
                <span>Add new card</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer gap-2 py-1.5 focus:bg-slate-800 rounded-lg">
                <Scissors className="h-4 w-4" />
                <span>Cut</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer gap-2 py-1.5 focus:bg-slate-800 rounded-lg">
                <Copy className="h-4 w-4" />
                <span>Copy</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer gap-2 py-1.5 focus:bg-slate-800 rounded-lg">
                <Clipboard className="h-4 w-4" />
                <span>Paste</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuItem onClick={() => setIsConfirmOpen(true)} className="cursor-pointer text-red-400 focus:text-red-300 focus:bg-red-950/40 gap-2 py-1.5 rounded-lg">
                <Trash2 className="h-4 w-4 text-red-400" />
                <span>Remove this column</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer gap-2 py-1.5 focus:bg-slate-800 rounded-lg">
                <Cloud className="h-4 w-4" />
                <span>Archive this column</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* List Cards */}
        <ListCards cards={orderedCards} />

        {/* Box Column Footer */}
        <div className="h-10 flex items-center shrink-0 pt-0.5 select-none border-t border-transparent px-3">
          {!openNewCardForm ? (
            <div className="w-full flex items-center justify-between gap-2">
              <Button
                variant="ghost"
                onClick={toggleOpenNewCardForm}
                className="text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 gap-1.5 cursor-pointer text-xs font-semibold px-2 py-1.5 rounded-lg justify-start flex-1"
              >
                <Plus className="h-4 w-4 text-indigo-400" />
                Add a card
              </Button>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className="text-slate-400 hover:text-slate-200 cursor-grab active:cursor-grabbing p-1.5 transition-colors rounded-lg hover:bg-slate-800/60"
                  >
                    <GripVertical className="h-4 w-4" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>Drag to move</TooltipContent>
              </Tooltip>
            </div>
          ) : (
            <div className="w-full flex items-center gap-2">
              <Input
                data-no-dnd="true"
                placeholder="Enter card title..."
                type="text"
                className="bg-slate-800 border-slate-700 text-white text-xs h-8.5 placeholder:text-slate-500 rounded-lg focus-visible:border-indigo-500 focus-visible:ring-0 focus-visible:ring-offset-0 flex-1"
                autoFocus
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
              />
              <Button
                data-no-dnd="true"
                onClick={addNewCard}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer h-8.5 text-xs rounded-lg px-3 transition-all duration-200"
              >
                Add
              </Button>
              <button
                onClick={toggleOpenNewCardForm}
                className="text-slate-400 hover:text-red-400 cursor-pointer p-1.5 transition-colors rounded-lg hover:bg-slate-800/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="sm:max-w-md bg-slate-900/95 backdrop-blur-md border border-slate-800/80 text-slate-200 shadow-2xl rounded-2xl p-6 overflow-hidden">
          <div className="flex flex-col items-center text-center gap-4">
            {/* Warning Icon with premium glow effect */}
            <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
              <Trash2 className="h-5 w-5 text-red-500 animate-pulse" />
            </div>

            <DialogHeader className="gap-1 flex flex-col items-center">
              <DialogTitle className="text-slate-100 text-lg font-bold tracking-tight">
                Delete column?
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-sm leading-relaxed max-w-xs text-center">
                Are you sure you want to delete this column and all its cards? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
          </div>

          <DialogFooter className="flex flex-row gap-3 mt-6 sm:justify-center">
            <Button
              variant="outline"
              onClick={() => setIsConfirmOpen(false)}
              className="flex-1 border-slate-800 hover:bg-slate-800 hover:text-white text-slate-300 rounded-xl py-2 font-semibold transition-all duration-200 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteColumn}
              className="flex-1 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold rounded-xl py-2 shadow-lg shadow-red-500/20 hover:shadow-red-500/35 transition-all duration-200 cursor-pointer border-none"
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Column
