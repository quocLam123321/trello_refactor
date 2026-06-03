import { Button } from "~/components/ui/button"
import { Bell } from "lucide-react"

export default function Notification() {
	return (
		<Button
			variant="ghost"
			size="icon"
			className="relative text-white hover:bg-white/60 rounded-full h-8 w-8 cursor-pointer"
		>
			<Bell className="h-5 w-5 rotate-0 scale-100 transition-all" />
			{/* Badge chấm đỏ thông báo nhỏ giống Trello */}
			<span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-1 ring-white" />
		</Button>
	)
}