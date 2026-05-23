import { Navigate, useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import { verifyUserAPI } from '~/apis'

function AccountVerification() {
  // lấy email và token từ url
  const [searchParams] = useSearchParams()
  const { email, token } = Object.fromEntries([...searchParams])
  // console.log('🚀 ~ AccountVerification ~ token:', token)
  // console.log('🚀 ~ AccountVerification ~ email:', email)

  // tạo biến state cho verification
  const [verified, setVerified] = useState(false)

  // call api verify account
  useEffect(() => {
    if (email && token) {
      verifyUserAPI({ email, token })
        .then(() => setVerified(true))
    }
  }, [email, token])

  // nếu ko có email hoặc token thì đá sang 404 luôn
  if (!email || !token) {
    return <Navigate to="/404" />
  }

  // nếu chưa verify xong thì hiển thị loading
  if (!verified) {
    return <PageLoadingSpinner caption="Verifying your account..." />
  }

  // cuối cùng nếu không gặp vấn đề gì + verify thành công thì điều hướng về login cùng với giá trị verifiedEmail
  return <Navigate to={`/login?verifiedEmail=${email}`} />
}

export default AccountVerification
