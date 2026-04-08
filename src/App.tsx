import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'

import { Toaster } from '@/components/ui/sonner'
import Layout from './Layout'
import { NotFound } from './pages/NotFound'
import Login from './pages/Login'
import PrivateRoute from './pages/PrivateRoute'
import RoleRoute from './pages/RoleRoute'
import Classes from './pages/Classes' // Vì là homepage nên không lazy load
import OrderPayment from './pages/OrderPayment'

const Users = React.lazy(() => import('./pages/Users'))
const ClassDetail = React.lazy(() => import('./pages/Classes/ClassDetail'))
const AddClass = React.lazy(() => import('./pages/Classes/AddClass'))
const Exams = React.lazy(() => import('./pages/Exams'))
const AddExam = React.lazy(() => import('./pages/Exams/AddExam'))
const ExamDetail = React.lazy(() => import('./pages/Exams/ExamDetail'))
const ClassPayment = React.lazy(() => import('./pages/ClassPayment'))
const UserDetail = React.lazy(() => import('./pages/Users/UserDetail'))
const ClassRegistrations = React.lazy(() => import('./pages/Classes/ClassRegistrations'))
const ExamRegistrations = React.lazy(() => import('./pages/Exams/ExamRegistrations'))
const EditClass = React.lazy(() => import('./pages/Classes/EditClass'))
const EditExam = React.lazy(() => import('./pages/Exams/EditExam'))
const Profile = React.lazy(() => import('./pages/Profile'))
const ExamPayment = React.lazy(() => import('./pages/ExamPayment'))

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PrivateRoute />}>
          <Route path="/" element={<Layout />}>
            {/* Dashboard */}
            <Route index element={<Classes />} />

            {/* Lớp khai giảng */}
            <Route path="/lop-khai-giang" element={<Classes />} />
            <Route path="/lop-khai-giang/them-lop" element={<AddClass />} />
            <Route path="/lop-khai-giang/:id/chinh-sua-lop" element={<EditClass />} />
            <Route path="/lop-khai-giang/:id/hoc-vien" element={<ClassRegistrations />} />
            <Route path="/lop-khai-giang/:id" element={<ClassDetail />} />

            {/* Ca thi */}
            <Route path="/ca-thi" element={<Exams />} />
            <Route path="/ca-thi/them-ca-thi" element={<AddExam />} />
            <Route path="/ca-thi/:id/chinh-sua-ca-thi" element={<EditExam />} />
            <Route path="/ca-thi/:id" element={<ExamDetail />} />
            <Route path="/ca-thi/:id/thi-sinh" element={<ExamRegistrations />} />

            {/* Quản lý tài khoản → chỉ moderator + admin mới vào được */}
            <Route element={<RoleRoute allowedRoles={['ADMIN', 'MODERATOR']} />}>
              <Route path="/quan-ly-tai-khoan" element={<Users />} />
              <Route path="/quan-ly-tai-khoan/:id" element={<UserDetail />} />
            </Route>

            {/* Thanh toán + profile → ai cũng vào được */}
            <Route path="/thanh-toan-lop-hoc" element={<ClassPayment />} />
            <Route path="/thanh-toan-ca-thi" element={<ExamPayment />} />
            <Route path="/tai-khoan" element={<Profile />} />

            {/* Quản lý thanh toan → chỉ accountant mới vào được */}
            <Route element={<RoleRoute allowedRoles={['ACCOUNTANT']} />}>  
              <Route path="/thanh-toan" element={<OrderPayment />} />
            </Route>
          </Route>
        </Route>

        {/* Public routes */}
        <Route path="/dang-nhap" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster position="top-right" richColors />
    </BrowserRouter>
  )
}

export default App
