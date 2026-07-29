import type { LucideIcon } from 'lucide-react'
import { Files, Tag, Users } from 'lucide-react'

type AppNavItem = {
  to: string
  label: string
  icon: LucideIcon
}

const appNavItems: AppNavItem[] = [
  { to: '/documents', label: 'Documents', icon: Files },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/tags', label: 'Tags', icon: Tag },
]

export type { AppNavItem }
export { appNavItems }
