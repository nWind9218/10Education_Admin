export default function Loading() {
  return (
    <div className="flex h-screen flex-col items-center justify-center space-y-2 text-center">
      <div className="flex flex-col items-center space-y-4">
        <div className="border-secondary border-t-primary h-12 w-12 animate-spin rounded-full border-4" />
        <h1 className="text-2xl font-semibold">Đang tải dữ liệu...</h1>
        <p className="text-muted-foreground">Vui lòng đợi trong giây lát.</p>
      </div>
    </div>
  )
}
