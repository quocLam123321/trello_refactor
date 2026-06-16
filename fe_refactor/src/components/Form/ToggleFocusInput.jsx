import { useState } from 'react'

function ToggleFocusInput({ value, onChangedValue, inputFontSize = '16px', ...props }) {
  const [inputValue, setInputValue] = useState(value)

  const triggerBlur = () => {
    const trimmedValue = inputValue.trim()
    setInputValue(trimmedValue)

    if (!trimmedValue || trimmedValue === value) {
      setInputValue(value)
      return
    }

    onChangedValue(trimmedValue)
  }

  return (
    <input
      id="toggle-focus-input-controlled"
      type="text"
      value={inputValue}
      onChange={(event) => setInputValue(event.target.value)}
      onBlur={triggerBlur}
      className="w-full font-bold px-[6px] py-1 border border-transparent rounded bg-transparent focus:bg-[#33485D] dark:focus:bg-[#33485D] focus:border-blue-500 focus:outline-none transition-colors overflow-hidden whitespace-nowrap text-ellipsis cursor-pointer focus:cursor-text text-slate-200"
      style={{ fontSize: inputFontSize }}
      {...props}
    />
  )
}

export default ToggleFocusInput
