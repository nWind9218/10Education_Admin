// sidebarLinks.ts
import { School, Calendar, CreditCard, Users, User } from 'lucide-react'

export const sidebarLinks = [
  {
    id: 1,
    label: 'Lớp khai giảng',
    link: '/lop-khai-giang',
    icon: School,
    roles: ['ADMIN', 'SALE', 'MODERATOR'], // chỉ những role này mới thấy
  },
  {
    id: 2,
    label: 'Ca thi',
    link: '/ca-thi',
    icon: Calendar,
    roles: ['ADMIN', 'SALE', 'MODERATOR'], // chỉ những role này mới thấy
  },
  {
    id: 3,
    label: 'Thanh toán lớp học',
    link: '/thanh-toan-lop-hoc',
    icon: CreditCard,
    roles: ['ADMIN', 'SALE', 'MODERATOR'], // chỉ những role này mới thấy
  },
  {
    id: 4,
    label: 'Thanh toán ca thi',
    link: '/thanh-toan-ca-thi',
    icon: CreditCard,
    roles: ['ADMIN', 'SALE', 'MODERATOR'], // chỉ những role này mới thấy
  },

  {
    id: 5,
    label: 'Quản lý tài khoản',
    link: '/quan-ly-tai-khoan',
    icon: Users,
    roles: ['ADMIN', 'MODERATOR'], // chỉ admin + moderator
  },
  {
    id: 6,
    label: 'Tài khoản của tôi',
    link: '/tai-khoan',
    icon: User,
    roles: ['ADMIN', 'SALE', 'MODERATOR', 'ACCOUNTANT'], // chỉ những role này mới thấy
  },
  {
    id: 7,
    label: 'Quản lý thanh toán',
    link: '/thanh-toan',
    icon: CreditCard,
    roles: ['ACCOUNTANT'], // chỉ những role này mới thấy
  },
]
