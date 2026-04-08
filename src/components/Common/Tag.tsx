const Tag = ({ name, variant }: { name: string; variant: 'default' | 'destructive' | 'warning' }) => {
  return (
    <span
      className={`rounded-full px-2 py-1 text-xs ${
        variant === 'default'
          ? 'bg-green-100 text-green-800'
          : variant === 'destructive'
            ? 'bg-yellow-100 text-yellow-800'
            : variant === 'warning'
              ? 'bg-red-100 text-red-800'
              : 'bg-gray-100 text-gray-800'
      }`}
    >
      {name}
    </span>
  )
}

export default Tag
