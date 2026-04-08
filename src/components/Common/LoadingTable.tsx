import { Loader2 } from 'lucide-react'

const LoadingTable = () => {
  return (
    <div className="border-gray-2 m-6 flex-1 rounded-lg border bg-white p-6">
      <div className="flex items-center justify-center">
        <Loader2 className="h-4 w-4 animate-spin" />
      </div>
    </div>
  )
}

export default LoadingTable
