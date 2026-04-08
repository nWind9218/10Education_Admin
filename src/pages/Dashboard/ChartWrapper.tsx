// import { useState } from 'react'
// import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
// import {
//   PieChart,
//   Pie,
//   Cell,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   Legend,
//   LineChart,
//   Line,
//   ResponsiveContainer,
//   CartesianGrid,
// } from 'recharts'

// const COLORS = ['#525252', '#a8a8a8', '#6b6b6b', '#c2c2c2']

// interface ChartWrapperProps {
//   title: string
//   data: unknown[]
//   xKey?: string // key cho X-axis (nếu có, thường dùng cho bar/line)
//   dataKeys: string[] // list keys muốn vẽ (vd: ['Bac','Nam'])
//   availableTypes?: ('Cột' | 'Đường' | 'Tròn' | 'Donut')[]
// }

// export default function ChartWrapper({
//   title,
//   data,
//   xKey,
//   dataKeys,
//   availableTypes = ['Cột', 'Đường', 'Tròn', 'Donut'],
// }: ChartWrapperProps) {
//   const [chartType, setChartType] = useState<(typeof availableTypes)[number]>(availableTypes[0])

//   // gom tổng cho pie/donut
//   const aggregatedData =
//     dataKeys.length === 1
//       ? data
//       : dataKeys.map((key) => ({
//           name: key,
//           value: data.reduce((sum, d) => sum + (d[key] as number || 0), 0),
//         }))

//   return (
//     <Card className="border-[#dcdcdc] bg-white">
//       <CardHeader className="flex items-center justify-between">
//         <CardTitle className="text-base font-medium text-[#383838]">{title}</CardTitle>

//         <Select onValueChange={(val) => setChartType(val as (typeof availableTypes)[number])} defaultValue={availableTypes[0]}>
//           <SelectTrigger className="w-[150px]">
//             <SelectValue placeholder="Chọn biểu đồ" />
//           </SelectTrigger>
//           <SelectContent>
//             {availableTypes.map((t) => (
//               <SelectItem key={t} value={t}>
//                 {t.toUpperCase()}
//               </SelectItem>
//             ))}
//           </SelectContent>
//         </Select>
//       </CardHeader>

//       <CardContent className="flex flex-col items-center justify-center">
//         {chartType === 'Cột' && (
//           <ResponsiveContainer className="mx-auto w-[200px] lg:w-[300px] xl:w-[400px]!" height={300}>
//             <BarChart data={data}>
//               {xKey && <XAxis dataKey={xKey} />}
//               <CartesianGrid strokeDasharray="3 3" />

//               <YAxis />
//               <Tooltip />
//               <Legend />
//               {dataKeys.map((key, idx) => (
//                 <Bar key={key} dataKey={key} fill={COLORS[idx % COLORS.length]} />
//               ))}
//             </BarChart>
//           </ResponsiveContainer>
//         )}

//         {chartType === 'Đường' && (
//           <ResponsiveContainer width="100%" height={300}>
//             <LineChart data={data}>
//               {xKey && <XAxis dataKey={xKey} />}
//               <CartesianGrid strokeDasharray="3 3" />

//               <YAxis />
//               <Tooltip />
//               <Legend />
//               {dataKeys.map((key, idx) => (
//                 <Line
//                   key={key}
//                   type="monotone"
//                   dataKey={key}
//                   stroke={COLORS[idx % COLORS.length]}
//                   activeDot={{ r: 8 }}
//                 />
//               ))}
//             </LineChart>
//           </ResponsiveContainer>
//         )}

//         {chartType === 'Tròn' && (
//           <ResponsiveContainer width="100%" height={300}>
//             <PieChart>
//               <Pie data={aggregatedData} dataKey="value" nameKey="name" outerRadius={100} label>
//                 <CartesianGrid strokeDasharray="3 3" />

//                 {aggregatedData.map((entry, idx) => (
//                   <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
//                 ))}
//               </Pie>
//               <Legend />
//               <Tooltip />
//             </PieChart>
//           </ResponsiveContainer>
//         )}

//         {chartType === 'Donut' && (
//           <ResponsiveContainer width="100%" height={300}>
//             <PieChart>
//               <Pie data={aggregatedData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} label>
//                 <CartesianGrid strokeDasharray="3 3" />

//                 {aggregatedData.map((entry, idx) => (
//                   <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
//                 ))}
//               </Pie>
//               <Legend />
//               <Tooltip />
//             </PieChart>
//           </ResponsiveContainer>
//         )}
//       </CardContent>
//     </Card>
//   )
// }
export function ChartWrapper() {
  return <div>Enter</div>
}

export default ChartWrapper
