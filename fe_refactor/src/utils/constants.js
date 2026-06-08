// export const API_ENDPOINT = 'http://localhost:8017'
// export const API_ENDPOINT = 'https://trello-api-0t50.onrender.com'
// let api_endpoint = ''
// if (process.env.BUILD_MODE === 'production') {
//   api_endpoint = 'https://trello-api-0t50.onrender.com'
// }
// if (process.env.BUILD_MODE === 'dev') {
//   api_endpoint = 'http://localhost:8017'
// }
let ApiRoots = ''
if (import.meta.env.VITE_BUILD_MODE === 'dev') {
  ApiRoots = 'http://localhost:8017'
}
if (import.meta.env.VITE_BUILD_MODE === 'production') {
  ApiRoots = 'link deploy fe'
}
export const API_ENDPOINT = ApiRoots;
export const DEFAULT_PAGE = 1
export const DEFAULT_ITEMS_PER_PAGE = 12

export const CARD_MEMBER_ACTIONS = {
  ADD: 'ADD',
  REMOVE: 'REMOVE'
}

export const BOARD_TYPES = {
  PUBLIC: 'public',
  PRIVATE: 'private'
}
