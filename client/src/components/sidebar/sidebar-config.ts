import {
  DatabaseIcon,
  LayoutDashboardIcon,
  UserIcon,
  UsersIcon,
} from 'lucide-react'

import type { FileRoutesByTo } from '@/routeTree.gen'
import { PermissionMapType } from '@mono/shared/types'
import { PERMISSIONS } from '@mono/shared/constants'

export type PermissionMap = Record<PERMISSIONS, PermissionMapType | undefined>

type SidebarItemBase = {
  title: string
  icon?: React.ElementType
  isAccessible: boolean
  disabled?: boolean
}

type SidebarItemWithUrl = SidebarItemBase & {
  url: keyof FileRoutesByTo
  children?: never
}

type SidebarItemWithChildren = SidebarItemBase & {
  url?: never
  children: Array<SidebarItem>
}

export type SidebarItem = SidebarItemWithUrl | SidebarItemWithChildren

export function createDashboardSidebarConfig(
  permission: PermissionMap,
): Array<SidebarItem> {
  return [
    {
      title: 'Dashboard',
      url: '/dashboard',
      icon: LayoutDashboardIcon,
      isAccessible: permission['dashboard']?.do ?? false,
    },
    {
      title: 'Karyawan',
      url: '/employee',
      icon: UsersIcon,
      isAccessible: permission['employee']?.read ?? false,
    },
    {
      title: 'Master',
      icon: DatabaseIcon,
      isAccessible: permission['role']?.read ?? false,
      children: [{ title: 'Role', url: '/master/role', isAccessible: true }],
    },
    {
      title: 'Profil',
      url: '/profile',
      icon: UserIcon,
      isAccessible: true,
    },
  ]
}
