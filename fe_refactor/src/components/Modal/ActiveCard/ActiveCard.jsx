import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import {
  clearAndHideCurrentActiveCard,
  selectCurrentActiveCard,
  selectIsShowModalActiveCard,
  updateCurrentActiveCard
} from '~/redux/activeCard/activeCardSlice'
import { updateCardDetailsAPI } from '~/apis'
import { updateCardInBoard } from '~/redux/activeBoard/activeBoardSlice'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { CARD_MEMBER_ACTIONS } from '~/utils/constants'
import { singleFileValidator } from '~/utils/validators'
import { optimizeCloudinaryUrl } from '~/utils/formatters'

import ToggleFocusInput from '~/components/Form/ToggleFocusInput'
import CardUserGroup from './CardUserGroup'
import CardDescriptionMdEditor from './CardDescriptionMdEditor'
import CardActivitySection from './CardActivitySection'

import {
  Dialog,
  DialogContent,
  DialogTitle
} from '~/components/ui/dialog'
import {
  CreditCard,
  User,
  Tag,
  CheckSquare,
  Clock,
  Paperclip,
  Image,
  Sparkles,
  Maximize2,
  Cloud,
  Plus,
  ArrowRight,
  Copy,
  Wand2,
  Archive,
  Share2,
  AlignLeft,
  Activity,
  X
} from 'lucide-react'

function ActiveCard() {
  const dispatch = useDispatch()
  const currentActiveCard = useSelector(selectCurrentActiveCard)
  const isShowModalActiveCard = useSelector(selectIsShowModalActiveCard)
  const currentUser = useSelector(selectCurrentUser)

  const handleCloseModal = () => {
    dispatch(clearAndHideCurrentActiveCard())
  }

  const callApiUpdateCard = async (updateData) => {
    const updatedCard = await updateCardDetailsAPI(currentActiveCard?._id, updateData)
    dispatch(updateCurrentActiveCard(updatedCard))
    dispatch(updateCardInBoard(updatedCard))
    return updatedCard
  }

  const onUpdateCardTitle = (newTitle) => {
    callApiUpdateCard({ title: newTitle.trim() })
  }

  const onUpdateCardDescription = (newDescription) => {
    callApiUpdateCard({ description: newDescription })
  }

  const onUploadCardCover = (event) => {
    const file = event.target?.files[0]
    if (!file) return

    const error = singleFileValidator(file)
    if (error) {
      toast.error(error)
      return
    }

    const reqData = new FormData()
    reqData.append('cardCover', file)

    toast.promise(
      callApiUpdateCard(reqData).finally(() => {
        event.target.value = ''
      }),
      { pending: 'Updating cover...' }
    )
  }

  const onAddCardComment = async (commentToAdd) => {
    await callApiUpdateCard({ commentToAdd })
  }

  const onUpdateCardMembers = async (incomingMemberInfo) => {
    await callApiUpdateCard({ incomingMemberInfo })
  }

  const handleJoinToCurrentCard = () => {
    const incomingMemberInfo = {
      userId: currentUser._id,
      action: CARD_MEMBER_ACTIONS.ADD
    }
    onUpdateCardMembers(incomingMemberInfo)
  }

  const sidebarBtnClass = 'flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-md transition-all duration-150 text-slate-300 hover:text-slate-100 bg-white/5 hover:bg-white/10 border-none cursor-pointer outline-none w-full text-left'
  const sidebarBtnActive = 'flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-md transition-all duration-150 text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border-none cursor-pointer outline-none w-full text-left'

  return (
    <Dialog open={isShowModalActiveCard} onOpenChange={(open) => !open && handleCloseModal()}>
      <DialogContent
        className="sm:max-w-4xl w-full p-0 bg-slate-900 border border-slate-800/80 text-slate-200 outline-none rounded-2xl shadow-2xl overflow-hidden"
        showCloseButton={false}
        aria-describedby={undefined}
      >
        <DialogTitle className="sr-only">
          {currentActiveCard?.title || 'Card Details'}
        </DialogTitle>
        {/* Absolute Close Button */}
        <button
          onClick={handleCloseModal}
          className="absolute top-4 right-4 text-slate-400 hover:text-red-400 transition-colors p-1 cursor-pointer outline-none z-50"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="overflow-y-auto max-h-[90vh] p-6">
          {/* Card Cover Image */}
          {currentActiveCard?.cover?.url && (
            <div className="mb-4 -mx-6 -mt-6">
              <img
                src={optimizeCloudinaryUrl(currentActiveCard.cover.url, 1000)}
                alt="card-cover"
                className="w-full h-72 object-cover"
                onError={(e) => {
                  e.target.closest('div').style.display = 'none'
                }}
              />
            </div>
          )}

          {/* Card Header Title */}
          <div className="flex items-center gap-2.5 mb-5 mt-1 pr-6 shrink-0">
            <CreditCard className="h-5 w-5 text-slate-300" />
            <div className="flex-1">
              <ToggleFocusInput
                value={currentActiveCard?.title}
                onChangedValue={onUpdateCardTitle}
                inputFontSize="20px"
                data-no-dnd="true"
              />
            </div>
          </div>

          {/* Grid Main Layout */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Left Column (3/4 width) */}
            <div className="md:col-span-3 flex flex-col gap-6">
              {/* Members Section */}
              <div>
                <h5 className="font-semibold text-xs text-slate-400 uppercase tracking-wider mb-2">
                  Members
                </h5>
                <CardUserGroup
                  cardMemberIds={currentActiveCard?.memberIds}
                  onUpdateCardMembers={onUpdateCardMembers}
                />
              </div>

              {/* Description Section */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlignLeft className="h-5 w-5 text-slate-300" />
                  <h3 className="font-semibold text-base text-slate-200">
                    Description
                  </h3>
                </div>
                <CardDescriptionMdEditor
                  cardDescriptionProp={currentActiveCard?.description}
                  onUpdateCardDescription={onUpdateCardDescription}
                />
              </div>

              {/* Activity / Comments Section */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="h-5 w-5 text-slate-300" />
                  <h3 className="font-semibold text-base text-slate-200">
                    Activity
                  </h3>
                </div>
                <CardActivitySection
                  cardComments={currentActiveCard?.comments}
                  onAddCardComment={onAddCardComment}
                  isCardMember={currentActiveCard?.memberIds?.includes(currentUser?._id)}
                />
              </div>
            </div>

            {/* Right Column (1/4 width) */}
            <div className="flex flex-col gap-5 shrink-0">
              {/* Group: Add to card */}
              <div className="flex flex-col gap-2">
                <h5 className="font-semibold text-xs text-slate-400 uppercase tracking-wider mb-1">
                  Add To Card
                </h5>
                <div className="flex flex-col gap-1.5">
                  {/* Join Button */}
                  {!currentActiveCard?.memberIds?.includes(currentUser?._id) && (
                    <button
                      onClick={handleJoinToCurrentCard}
                      className={sidebarBtnActive}
                    >
                      <User className="h-4 w-4" />
                      Join
                    </button>
                  )}

                  {/* Cover File Upload Trigger */}
                  <label className={sidebarBtnClass}>
                    <Image className="h-4 w-4" />
                    Cover
                    <input
                      type="file"
                      className="hidden"
                      onChange={onUploadCardCover}
                      accept="image/*"
                    />
                  </label>

                  <button className={sidebarBtnClass}>
                    <Paperclip className="h-4 w-4" /> Attachment
                  </button>
                  <button className={sidebarBtnClass}>
                    <Tag className="h-4 w-4" /> Labels
                  </button>
                  <button className={sidebarBtnClass}>
                    <CheckSquare className="h-4 w-4" /> Checklist
                  </button>
                  <button className={sidebarBtnClass}>
                    <Clock className="h-4 w-4" /> Dates
                  </button>
                  <button className={sidebarBtnClass}>
                    <Sparkles className="h-4 w-4" /> Custom Fields
                  </button>
                </div>
              </div>

              {/* Group: Power-Ups */}
              <div className="flex flex-col gap-2">
                <h5 className="font-semibold text-xs text-slate-400 uppercase tracking-wider mb-1">
                  Power-Ups
                </h5>
                <div className="flex flex-col gap-1.5">
                  <button className={sidebarBtnClass}>
                    <Maximize2 className="h-4 w-4" /> Card Size
                  </button>
                  <button className={sidebarBtnClass}>
                    <Cloud className="h-4 w-4" /> Google Drive
                  </button>
                  <button className={sidebarBtnClass}>
                    <Plus className="h-4 w-4" /> Add Power-Ups
                  </button>
                </div>
              </div>

              {/* Group: Actions */}
              <div className="flex flex-col gap-2">
                <h5 className="font-semibold text-xs text-slate-400 uppercase tracking-wider mb-1">
                  Actions
                </h5>
                <div className="flex flex-col gap-1.5">
                  <button className={sidebarBtnClass}>
                    <ArrowRight className="h-4 w-4" /> Move
                  </button>
                  <button className={sidebarBtnClass}>
                    <Copy className="h-4 w-4" /> Copy
                  </button>
                  <button className={sidebarBtnClass}>
                    <Wand2 className="h-4 w-4" /> Make Template
                  </button>
                  <button className={sidebarBtnClass}>
                    <Archive className="h-4 w-4" /> Archive
                  </button>
                  <button className={sidebarBtnClass}>
                    <Share2 className="h-4 w-4" /> Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ActiveCard
