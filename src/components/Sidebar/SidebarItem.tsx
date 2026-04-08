import { useNavigate } from 'react-router'

export default function SidebarItem({
  icon,
  label,
  active = false,
  collapsed,
  link,
}: {
  icon: React.ElementType
  label: string
  active?: boolean
  collapsed?: boolean
  link: string
}) {
  const Icon = icon
  const navigate = useNavigate()

  const handleClick = () => {
    navigate(link)
  }

  return (
    <button
      className={[
        'flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-base transition',
        active
          ? 'text-primary bg-primary/10 font-medium' // selected -> màu primary
          : 'text-[#4f4f4f] hover:bg-[#f7f7f7] hover:text-[#383838]',
        collapsed ? 'justify-center' : '',
      ].join(' ')}
      aria-current={active ? 'page' : undefined}
      onClick={handleClick}
    >
      <span className={active ? 'text-primary' : 'text-[#4f4f4f]'}>
        <Icon />
      </span>
      {!collapsed && <span className="flex-1 text-left">{label}</span>}
    </button>
  )
}
