import { Input } from "~/components/ui/input"
import { Search } from "lucide-react"

export default function SearchBoard() {
	return (
		<div className="relative w-full max-w-62.5 sm:max-w-75">
			<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500 dark:text-slate-400" />
			<Input
				type="search"
				placeholder="Tìm kiếm..."
				className="w-full pl-9 h-9 bg-[#22272b] hover:bg-[#2c333a] focus-visible:bg-white focus-visible:text-black border border-[#454f59] text-slate-200"
			/>
		</div>
	)
}