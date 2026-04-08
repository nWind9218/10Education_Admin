// import { BookOpen, ClipboardList, Users, Target } from 'lucide-react'
// import StatsCards from './StatsCards'
// import ChartWrapper from './ChartWrapper'

// const ageRegisterData = [
//   { name: '18-25 tuổi', value: 40 },
//   { name: '26-35 tuổi', value: 30 },
//   { name: '36-45 tuổi', value: 20 },
//   { name: '46+ tuổi', value: 10 },
// ]

// const ageExamData = [
//   { name: '18-25 tuổi', value: 35 },
//   { name: '26-35 tuổi', value: 25 },
//   { name: '36-45 tuổi', value: 25 },
//   { name: '46+ tuổi', value: 15 },
// ]

// const regionStudyData = [
//   { month: 'Thg 2', Bac: 60, Nam: 40 },
//   { month: 'Thg 3', Bac: 70, Nam: 50 },
//   { month: 'Thg 4', Bac: 65, Nam: 55 },
//   { month: 'Thg 5', Bac: 80, Nam: 60 },
//   { month: 'Thg 6', Bac: 75, Nam: 65 },
//   { month: 'Thg 7', Bac: 90, Nam: 70 },
//   { month: 'Thg 8', Bac: 85, Nam: 60 },
// ]

// const regionExamData = [
//   { month: 'Thg 2', Bac: 55, Nam: 45 },
//   { month: 'Thg 3', Bac: 65, Nam: 35 },
//   { month: 'Thg 4', Bac: 50, Nam: 50 },
//   { month: 'Thg 5', Bac: 70, Nam: 60 },
//   { month: 'Thg 6', Bac: 60, Nam: 55 },
//   { month: 'Thg 7', Bac: 75, Nam: 65 },
//   { month: 'Thg 8', Bac: 80, Nam: 70 },
// ]

// const statsData = [
//   {
//     title: 'Lớp đang mở',
//     value: 128,
//     icon: BookOpen,
//     iconBg: 'bg-blue-100',
//     iconColor: 'text-blue-600',
//   },
//   {
//     title: 'Ca thi đang mở',
//     value: 45,
//     icon: ClipboardList,
//     iconBg: 'bg-yellow-100',
//     iconColor: 'text-yellow-600',
//   },
//   {
//     title: 'Tổng số học viên',
//     value: 1520,
//     trend: { type: 'up', value: '120 trong tháng này' },
//     icon: Users,
//     iconBg: 'bg-green-100',
//     iconColor: 'text-green-600',
//   },
//   {
//     title: 'Học viên đăng ký thi',
//     value: 980,
//     trend: { type: 'down', value: '30 so với tháng trước' },
//     icon: Target,
//     iconBg: 'bg-purple-100',
//     iconColor: 'text-purple-600',
//   },
// ]

// export default function Dashboard() {
//   return (
//     <main className="flex-1 space-y-6 p-6">
//       <StatsCards statsData={statsData} />
//       <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
//         <ChartWrapper title="Độ tuổi đăng ký học" data={ageRegisterData} dataKeys={['value']} xKey="name" />
//         <ChartWrapper title="Độ tuổi đăng ký thi" data={ageExamData} dataKeys={['value']} xKey="name" />
//       </div>

//       <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
//         <ChartWrapper title="Tỉ lệ đăng ký học Bắc/Nam" data={regionStudyData} dataKeys={['Bac', 'Nam']} xKey="month" />
//         <ChartWrapper title="Tỉ lệ đăng ký thi Bắc/Nam" data={regionExamData} dataKeys={['Bac', 'Nam']} xKey="month" />
//       </div>
//     </main>
//   )
// }
const Dashboard = () => {
  return <div>Dashboard</div>
}

export default Dashboard
