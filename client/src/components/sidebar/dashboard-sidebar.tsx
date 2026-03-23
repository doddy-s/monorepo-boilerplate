import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  Sidebar as UISidebar,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Link, useMatches, useMatchRoute } from '@tanstack/react-router'
import { useMemo } from 'react'
import LogoDark from '/logo-dark.png'

import {
  createDashboardSidebarConfig,
  type SidebarItem,
} from '@/components/sidebar/sidebar-config'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { PERMISSIONS } from '@mono/shared/constants'
import { PermissionMapType } from '@mono/shared/types'
import { useAuth } from '../auth/use-auth'
import { MobileBottombar } from '../bottombar'

function isItemWithChildren(
  item: SidebarItem,
): item is Extract<SidebarItem, { children: Array<SidebarItem> }> {
  return 'children' in item
}

function OpenNavItem({ item, depth }: { item: SidebarItem; depth: number }) {
  const matchRoute = useMatchRoute()
  const { isMobile, setOpenMobile } = useSidebar()

  if (!item.isAccessible) return null

  const ItemComp = depth === 0 ? SidebarMenuItem : SidebarMenuSubItem
  const ButtonComp = depth === 0 ? SidebarMenuButton : SidebarMenuSubButton

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  if (isItemWithChildren(item)) {
    return (
      <ItemComp>
        <Collapsible defaultOpen={false} className="group/collapsible">
          <CollapsibleTrigger asChild>
            <ButtonComp
              className="cursor-pointer"
              aria-label={`Toggle ${item.title} menu`}
            >
              {item.icon && <item.icon />}
              <span>{item.title}</span>
              <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
            </ButtonComp>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.children.map(
                (child) =>
                  !child.disabled && (
                    <OpenNavItem
                      key={child.title}
                      item={child}
                      depth={depth + 1}
                    />
                  ),
              )}
            </SidebarMenuSub>
          </CollapsibleContent>
        </Collapsible>
      </ItemComp>
    )
  }

  return (
    <ItemComp>
      <ButtonComp asChild isActive={!!matchRoute({ to: item.url })}>
        <Link to={item.url} onClick={handleLinkClick}>
          {item.icon && <item.icon />}
          <span>{item.title}</span>
        </Link>
      </ButtonComp>
    </ItemComp>
  )
}

function CollapsedTopLevelItem({ item }: { item: SidebarItem }) {
  const matchRoute = useMatchRoute()
  const { isMobile, setOpenMobile } = useSidebar()

  if (!item.isAccessible) return null

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  return (
    <SidebarMenuItem>
      {isItemWithChildren(item) ? (
        <DropdownMenu>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton aria-label={`${item.title} menu`}>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent side="right">{item.title}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <DropdownMenuContent side="right" align="start" className="min-w-48">
            {item.children.map(
              (child) =>
                !child.disabled &&
                renderDropdownEntry(child, isMobile, setOpenMobile),
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarMenuButton
                asChild
                aria-label={item.title}
                isActive={!!matchRoute({ to: item.url })}
              >
                <Link to={item.url} onClick={handleLinkClick}>
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </TooltipTrigger>
            <TooltipContent side="right">{item.title}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </SidebarMenuItem>
  )
}

function renderDropdownEntry(
  item: SidebarItem,
  isMobile: boolean,
  setOpenMobile: (open: boolean) => void,
): React.ReactNode {
  if (!item.isAccessible) return null

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  if (isItemWithChildren(item)) {
    return (
      <DropdownMenu key={item.title}>
        <DropdownMenuTrigger asChild>
          <DropdownMenuItem
            className="cursor-pointer"
            onSelect={(e) => e.preventDefault()}
            aria-label={`Open ${item.title} menu`}
          >
            {item.icon && <item.icon className="mr-2 h-4 w-4" />}
            {item.title}
            <ChevronRightIcon className="ml-auto h-4 w-4" />
          </DropdownMenuItem>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start" className="min-w-48">
          {item.children.map((child) =>
            renderDropdownEntry(child, isMobile, setOpenMobile),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <DropdownMenuItem key={item.title} asChild>
      <Link to={item.url} className="cursor-pointer" onClick={handleLinkClick}>
        {item.icon && <item.icon className="mr-2 h-4 w-4" />}
        {item.title}
      </Link>
    </DropdownMenuItem>
  )
}

function AppSidebar() {
  const auth = useAuth()
  const { open, toggleSidebar } = useSidebar()

  const sidebarItems = useMemo(
    () =>
      createDashboardSidebarConfig(
        auth.authInfo.permissions as Record<PERMISSIONS, PermissionMapType>,
      ),
    [auth.authInfo.permissions],
  )

  const accessibleItems = useMemo(
    () => sidebarItems.filter((item) => item.isAccessible),
    [sidebarItems],
  )

  const isMobile = useIsMobile()

  return (
    <UISidebar collapsible="icon">
      <SidebarHeader>
        <img
          src={LogoDark}
          alt="logo-dark"
          className="w-24 h-auto object-contain px-1 py-4"
        />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {open
                ? accessibleItems.map((item) => (
                    <OpenNavItem key={item.title} item={item} depth={0} />
                  ))
                : accessibleItems.map((item) => (
                    <CollapsedTopLevelItem key={item.title} item={item} />
                  ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="space-y-2">
          {open && (
            <p className="text-xs">
              App Version: {import.meta.env.VITE_VERSION}
              <br />
              Last Update: {import.meta.env.VITE_VERSION_TIME}
            </p>
          )}
        </div>
      </SidebarFooter>

      <div
        className={cn('absolute -right-4 top-6 z-20', isMobile && 'right-4')}
      >
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 rounded-full bg-card shadow-md hover:bg-accent"
          onClick={toggleSidebar}
          aria-label="Buka/tutup sidebar"
          aria-expanded={open}
        >
          {open ? (
            <ChevronLeftIcon className="h-4 w-4" />
          ) : (
            <ChevronRightIcon className="h-4 w-4" />
          )}
        </Button>
      </div>
    </UISidebar>
  )
}

function Header() {
  const matches = useMatches()

  const title = matches
    .map((m) => (m.staticData as { title: string | undefined }).title || '')
    .filter(Boolean)
    .at(-1)

  return (
    <header className="bg-card h-16 m-4 rounded-sm flex items-center px-6">
      <h1 className="text-xl font-semibold text-foreground">{title}</h1>
    </header>
  )
}

export default function DashboardSidebarLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Header />
        <main className="flex-1 p-4 pb-20 md:pb-4">{children}</main>
      </SidebarInset>
      <MobileBottombar />
    </SidebarProvider>
  )
}
