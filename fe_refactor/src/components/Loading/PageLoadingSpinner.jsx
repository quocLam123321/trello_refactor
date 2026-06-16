import { Loader2 } from 'lucide-react'

export default function PageLoadingSpinner({ caption = 'Loading...' }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1d2125]/80 backdrop-blur-sm">
      <div className="flex flex-col items-center space-y-4">
        {/* Spinner xoay tròn */}
        <Loader2 className="h-10 w-10 animate-spin text-[#579dff]" />

        {/* Dòng chữ nhấp nháy bên dưới */}
        {caption && (
          <p className="text-sm font-medium text-[#9fadbc] tracking-wide animate-pulse">
            {caption}
          </p>
        )}
      </div>
    </div>
  )
}