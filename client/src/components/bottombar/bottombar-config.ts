import type { FileRoutesByTo } from '@/routeTree.gen'
import { MenuIcon } from 'lucide-react'

type BottombarItemBase = {
  title: string
  icon?: React.ElementType
  isAccessible: boolean
}

type BottombarItemWithUrl = BottombarItemBase & {
  url: keyof FileRoutesByTo
  action?: never
  closeSidebarOnClick?: boolean
}

type BottombarItemWithAction = BottombarItemBase & {
  url?: never
  action: () => void
  closeSidebarOnClick?: boolean
}

export type BottombarItem = BottombarItemWithUrl | BottombarItemWithAction

export function createBottombarConfig(
  onMenuClick: () => void,
): Array<BottombarItem> {
  return [
    // {
    //   title: 'Dashboard',
    //   url: '/dashboard',
    //   icon: HomeIcon,
    //   isAccessible: true,
    //   closeSidebarOnClick: true,
    // },
    // {
    //   title: 'Notifikasi',
    //   url: '/dashboard',
    //   icon: BellIcon,
    //   isAccessible: true,
    //   closeSidebarOnClick: true,
    // },
    {
      title: 'Menu',
      icon: MenuIcon,
      action: onMenuClick,
      isAccessible: true,
      closeSidebarOnClick: false,
    },
    // {
    //   title: 'Akun',
    //   url: '/dashboard',
    //   icon: UserIcon,
    //   isAccessible: true,
    //   closeSidebarOnClick: true,
    // },
  ]
}
