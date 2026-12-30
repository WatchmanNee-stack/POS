import type { Component } from 'vue'
import type { User } from './auth'
import {
  ArrowLeftRight, BarChart3, Bell, Building2, LayoutGrid, Monitor, Package, ReceiptText, Archive,
  Shield, SlidersHorizontal, Tag, Truck, Undo2, User as UserIcon, Users, Wallet,
} from '@lucide/vue'

export interface NavItem {
  path: string
  label: string
  icon: Component
  subtitle: string
  superAdminOnly?: boolean
  children?: { path: string; label: string }[]
}

export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: 'General',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutGrid, subtitle: 'Overview' },
      { path: '/branches', label: 'Branches', icon: Building2, subtitle: 'All branches' },
    ],
  },
  {
    label: 'Sales & Customers',
    items: [
      { path: '/pos', label: 'Point of Sale', icon: Monitor, subtitle: 'Sell at the till' },
      { path: '/sales', label: 'Sales & Transactions', icon: ReceiptText, subtitle: 'Every receipt' },
      { path: '/returns', label: 'Returns & Refunds', icon: Undo2, subtitle: 'Refunds need a receipt and supervisor approval' },
      { path: '/customers', label: 'Customers', icon: UserIcon, subtitle: 'Loyalty members and account customers' },
    ],
  },
  {
    label: 'Inventory & Procurement',
    items: [
      {
        path: '/products', label: 'Products & Categories', icon: Package, subtitle: 'Prices and categories for all branches',
        children: [
          { path: '/products', label: 'All products' },
          { path: '/products/categories', label: 'Categories' },
          { path: '/products/brands', label: 'Brands' },
          { path: '/products/variants', label: 'Product variants' },
          { path: '/products/barcodes', label: 'Barcode management' },
        ],
      },
      { path: '/stock', label: 'Stock Management', icon: Archive, subtitle: 'Levels and expiry dates' },
      { path: '/transfers', label: 'Stock Transfers', icon: ArrowLeftRight, subtitle: 'Stock moving between branches' },
      { path: '/purchasing', label: 'Purchasing & Suppliers', icon: Truck, subtitle: 'Purchase orders and supplier balances' },
    ],
  },
  {
    label: 'Business Management',
    items: [
      { path: '/finance', label: 'Finance & Expenses', icon: Wallet, subtitle: 'Sales, expenses and bills' },
      { path: '/staff', label: 'Staff & HR', icon: Users, subtitle: 'Shifts, attendance and leave' },
      { path: '/reports', label: 'Reports & Analytics', icon: BarChart3, subtitle: 'How the business is doing' },
      { path: '/promotions', label: 'Promotions', icon: Tag, subtitle: 'Discounts applied at the till' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { path: '/users', label: 'Users & Permissions', icon: Shield, subtitle: 'Who can sign in and what they can do' },
      { path: '/notifications', label: 'Notifications', icon: Bell, subtitle: 'Recent alerts' },
      { path: '/settings', label: 'System Settings', icon: SlidersHorizontal, subtitle: 'Business name and logo', superAdminOnly: true },
    ],
  },
]

export const navItems = navGroups.flatMap((group) => group.items)

const allPaths = navGroups.flatMap((group) =>
  group.items.flatMap((item) => [item.path, ...(item.children ?? []).map((child) => child.path)]),
)

const rolePaths: Record<User['role'], ReadonlySet<string>> = {
  super_admin: new Set(allPaths),
  branch_manager: new Set(allPaths.filter((path) => path !== '/settings')),
  supervisor: new Set([
    '/', '/pos', '/sales', '/returns', '/customers', '/products', '/products/categories', '/products/brands',
    '/products/variants', '/products/barcodes', '/stock', '/transfers', '/purchasing', '/reports', '/notifications',
  ]),
  pharmacist: new Set([
    '/', '/pos', '/sales', '/returns', '/customers', '/products', '/products/categories', '/products/brands',
    '/products/variants', '/products/barcodes', '/stock', '/transfers', '/purchasing', '/notifications',
  ]),
  cashier: new Set(['/', '/pos', '/sales', '/customers', '/notifications', '/products', '/products/brands', '/stock', '/products/categories',]),
}

export const canAccessPath = (role: User['role'], path: string) => rolePaths[role].has(path)

export const canAccessNavItem = (role: User['role'], item: NavItem) => canAccessPath(role, item.path)

export const allowedRolesForPath = (path: string): User['role'][] =>
  (Object.keys(rolePaths) as User['role'][]).filter((role) => canAccessPath(role, path))
