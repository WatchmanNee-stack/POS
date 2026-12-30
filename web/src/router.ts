import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import AppLayout from './components/AppLayout.vue'
import Dashboard from './views/Dashboard.vue'
import Placeholder from './views/Placeholder.vue'
import Settings from './views/Settings.vue'
import SignIn from './views/SignIn.vue'
import UsersPermissions from './views/UsersPermissions.vue'
import { auth, checkSession, type User } from './lib/auth'
import { whenSignedOut } from './lib/api'
import { allowedRolesForPath, navItems, type NavItem } from './lib/nav'

const pageFor = (item: NavItem) =>
  item.path === '/' ? Dashboard :
  item.path === '/settings' ? Settings :
  item.path === '/users' ? UsersPermissions :
  Placeholder

const pages: RouteRecordRaw[] = navItems.flatMap((item) => {
  const meta = {
    title: item.label, subtitle: item.subtitle, icon: item.icon, superAdminOnly: item.superAdminOnly,
    allowedRoles: allowedRolesForPath(item.path),
  }
  const children = (item.children ?? []).filter((child) => child.path !== item.path)
  return [
    { path: item.path, component: pageFor(item), meta },
    ...children.map((child) => ({
      path: child.path,
      component: Placeholder,
      meta: { ...meta, title: child.label, allowedRoles: allowedRolesForPath(child.path) },
    })),
  ]
})

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/sign-in', component: SignIn, meta: { public: true } },
    { path: '/', component: AppLayout, children: pages },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
})

router.beforeEach(async (to) => {
  if (!auth.checked) await checkSession()
  if (to.meta.public) return auth.user ? '/' : true
  if (!auth.user) return '/sign-in'
  const allowedRoles = to.meta.allowedRoles as User['role'][] | undefined
  if (allowedRoles && !allowedRoles.includes(auth.user.role)) return '/'
  return true
})

whenSignedOut(() => {
  auth.user = null
  router.push('/sign-in')
})
