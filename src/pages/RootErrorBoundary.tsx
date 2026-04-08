import React from 'react'
interface Props extends React.ComponentProps<'div'> {}

export const RootErrorBoundary = ({ ...rest }: Props) => {
  return (
    <div {...rest}>
      <h1 className="text-center text-4xl font-bold">Lỗi</h1>
      <p className="text-center text-2xl">Đã xảy ra lỗi. Vui lòng thử lại sau.</p>
    </div>
  )
}
