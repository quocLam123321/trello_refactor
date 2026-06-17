
export const capitalizeFirstLetter = (val) => {
  if (!val) return ''
  return `${val.charAt(0).toUpperCase()}${val.slice(1)}`
}

export const generatePlaceholderCard = (column) => {
  return {
    _id: `${column._id}-placeholder-card`,
    boardId: column.boardId,
    columnId: column._id,
    FE_placeholderCard: true
  }
}

// Kỹ thuật dùng css pointer-event để chặn user spam click tại bất kỳ chỗ nào có hành động click gọi api
// Đây là một kỹ thuật rất hay tận dụng Axios Interceptors và CSS Pointer-events để chỉ phải viết code xử lý một lần cho toàn bộ dự án
// Cách sử dụng: Với tất cả các link hoặc button mà có hành động gọi api thì thêm class "interceptor-loading" cho nó là xong.
export const interceptorLoadingElements = (calling) => {
  // DOM lấy ra toàn bộ phần tử trên page hiện tại có className là 'interceptor-loading'
  const elements = document.querySelectorAll('.interceptor-loading')
  for (let i = 0; i < elements.length; i++) {
    if (calling) {
      // Nếu đang trong thời gian chờ gọi API (calling === true) thì sẽ làm mờ phần tử và chặn click bằng css pointer-events
      elements[i].style.opacity = '0.5'
      elements[i].style.pointerEvents = 'none'
    } else {
      // Ngược lại thì trả về như ban đầu, không làm gì cả
      elements[i].style.opacity = 'initial'
      elements[i].style.pointerEvents = 'initial'
    }
  }
}

// Hàm phân trang custom sliding window (trượt theo current page)
export const generatePagination = (currentPage, totalPages) => {
  // Nếu tổng số trang ít (<= 7) thì in ra hết
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  // Trường hợp 1: Chạm ngưỡng gần cuối (ví dụ đang ở 13, 14, 15, 16)
  // Fix cứng 7 số cuối cùng để không bị lỗi đè số hay hiện ... vô lý
  if (currentPage >= totalPages - 3) {
    return [
      totalPages - 6,
      totalPages - 5,
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages
    ]
  }

  // Trường hợp 2: Khúc đầu và khúc giữa trượt theo currentPage
  // Đẩy startLeft lùi lại 2 bước so với currentPage (để curr nằm ở vị trí số 3)
  // Dùng Math.max(1, ...) để đảm bảo nó không bao giờ bị lùi xuống số 0 hay số âm.
  const startLeft = Math.max(1, currentPage - 2)

  return [
    startLeft, // Vị trí 1
    startLeft + 1, // Vị trí 2
    startLeft + 2, // Vị trí 3 (Thường sẽ là currentPage)
    startLeft + 3, // Vị trí 4 (Trang tiếp theo)
    '...',
    totalPages - 1, // Kế cuối (15)
    totalPages // Cuối cùng (16)
  ]
}

/**
 * Tối ưu hóa chất lượng và dung lượng ảnh từ Cloudinary
 * f_auto: tự động chọn định dạng ảnh tối ưu nhất cho trình duyệt (webp, avif,...)
 * q_auto: tự động tối ưu hóa dung lượng mà không làm suy giảm chất lượng ảnh đáng kể
 * w_<width>,c_scale: thu nhỏ kích thước chiều rộng ảnh về mức cần thiết (tránh load ảnh gốc 4K cho box nhỏ)
 */
export const optimizeCloudinaryUrl = (url, width) => {
  if (!url) return ''
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url
  }

  // Nếu url đã có chứa các thông số tối ưu, trả về luôn để tránh cộng dồn thừa
  if (url.includes('f_auto') || url.includes('q_auto')) {
    return url
  }

  let params = 'f_auto,q_auto'
  if (width) {
    params += `,w_${width},c_scale`
  }

  return url.replace('/upload/', `/upload/${params}/`)
}

