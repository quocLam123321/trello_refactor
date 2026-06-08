// Board detail

import { useLocation } from "react-router-dom"

const Board = () => {
  const location = useLocation()
  console.log('🚀 ~ Board ~ location:', location)
  return (
    <div>BOARD DETAIL</div>
  )
}

export default Board