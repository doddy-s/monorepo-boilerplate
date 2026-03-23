import { Link, useMatchRoute } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useMemo } from 'react'
import { useSidebar } from '@/components/ui/sidebar'
import {
  createBottombarConfig,
  type BottombarItem,
} from '@/components/bottombar/bottombar-config'

function isItemWithAction(
  item: BottombarItem,
): item is Extract<BottombarItem, { action: () => void }> {
  return 'action' in item && typeof item.action === 'function'
}

function BottombarItemComponent({ item }: { item: BottombarItem }) {
  const matchRoute = useMatchRoute()
  const { openMobile, setOpenMobile } = useSidebar()

  if (!item.isAccessible) return null

  const handleClick = () => {
    if (openMobile && item.closeSidebarOnClick) {
      setOpenMobile(false)
    }
  }

  if (isItemWithAction(item)) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          handleClick()
          item.action()
        }}
        className="flex flex-col items-center justify-center gap-1 h-auto py-2 px-3 rounded-lg hover:bg-accent"
        aria-label={item.title}
      >
        {item.icon && <item.icon className="h-5 w-5" />}
        <span className="text-xs">{item.title}</span>
      </Button>
    )
  }

  const isActive = !!matchRoute({ to: item.url })

  return (
    <Link to={item.url} onClick={handleClick}>
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          'flex flex-col items-center justify-center gap-1 h-auto py-2 px-3 rounded-lg hover:bg-accent',
          isActive && 'bg-accent text-accent-foreground',
        )}
        aria-label={item.title}
      >
        {item.icon && <item.icon className="h-5 w-5" />}
        <span className="text-xs">{item.title}</span>
      </Button>
    </Link>
  )
}

export default function MobileBottombar() {
  const { toggleSidebar, isMobile } = useSidebar()

  const bottombarItems = useMemo(
    () => createBottombarConfig(toggleSidebar),
    [toggleSidebar],
  )

  const accessibleItems = useMemo(
    () => bottombarItems.filter((item) => item.isAccessible),
    [bottombarItems],
  )

  if (!isMobile) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 md:hidden z-10">
      <nav className="bg-card border-t border-border shadow-lg">
        <div className="flex items-center justify-around px-2 py-2">
          {accessibleItems.map((item) => (
            <BottombarItemComponent key={item.title} item={item} />
          ))}
        </div>
      </nav>
    </div>
  )
}
