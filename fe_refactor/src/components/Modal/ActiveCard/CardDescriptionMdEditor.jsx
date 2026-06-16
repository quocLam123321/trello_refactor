import { useState, useEffect } from 'react'
import MDEditor from '@uiw/react-md-editor'
import rehypeSanitize from 'rehype-sanitize'
import { Button } from '~/components/ui/button'
import { Edit3 } from 'lucide-react'

function CardDescriptionMdEditor({ cardDescriptionProp, onUpdateCardDescription }) {
  const [colorMode, setColorMode] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  )
  const [markdownEditMode, setMarkdownEditMode] = useState(false)
  const [cardDescription, setCardDescription] = useState(cardDescriptionProp || '')

  const [prevCardDescriptionProp, setPrevCardDescriptionProp] = useState(cardDescriptionProp)
  if (cardDescriptionProp !== prevCardDescriptionProp) {
    setPrevCardDescriptionProp(cardDescriptionProp)
    setCardDescription(cardDescriptionProp || '')
  }

  useEffect(() => {
    const observer = new MutationObserver(() => {
      const isDark = document.documentElement.classList.contains('dark')
      setColorMode(isDark ? 'dark' : 'light')
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  const updateCardDescription = () => {
    setMarkdownEditMode(false)
    onUpdateCardDescription(cardDescription)
  }

  return (
    <div className="mt-2">
      {markdownEditMode ? (
        <div className="flex flex-col gap-2.5 mt-2.5">
          <div data-color-mode={colorMode}>
            <MDEditor
              value={cardDescription}
              onChange={setCardDescription}
              previewOptions={{ rehypePlugins: [[rehypeSanitize]] }}
              height={300}
              preview="edit"
            />
          </div>
          <Button
            onClick={updateCardDescription}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium cursor-pointer self-end h-8 text-xs px-3.5"
          >
            Save
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <Button
            onClick={() => setMarkdownEditMode(true)}
            size="sm"
            variant="outline"
            className="border-slate-800 hover:bg-slate-800/60 text-slate-200 gap-1.5 cursor-pointer self-end h-8 text-xs"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit</span>
          </Button>
          <div data-color-mode={colorMode}>
            <MDEditor.Markdown
              source={cardDescription || '*No description yet. Click edit to add a description.*'}
              style={{
                whiteSpace: 'pre-wrap',
                padding: cardDescription ? '12px' : '8px',
                border: cardDescription ? '1px solid rgba(255, 255, 255, 0.08)' : 'none',
                borderRadius: '8px',
                backgroundColor: 'transparent',
                fontSize: '14px'
              }}
              className="text-slate-300"
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default CardDescriptionMdEditor
