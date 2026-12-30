import { reactive } from 'vue'
import { api, ApiError } from './api'

export interface User {
  name: string
  username: string
  role: 'super_admin' | 'branch_manager' | 'supervisor' | 'pharmacist' | 'cashier'
  branch: string
}

export const auth = reactive<{ user: User | null; checked: boolean }>({ user: null, checked: false })

export const roleLabel = (role: User['role']) =>
  ({ super_admin: 'Super Admin', branch_manager: 'Branch manager', supervisor: 'Supervisor', pharmacist: 'Pharmacist', cashier: 'Cashier' })[role]

export async function checkSession() {
  try {
    auth.user = await api<User>('/me')
    auth.checked = true
  } catch (error) {
    auth.user = null
    // Only remember a definite "not signed in"; retry after a network failure.
    auth.checked = error instanceof ApiError && error.status === 401
  }
}

export async function signIn(username: string, password: string) {
  auth.user = await api<User>('/login', { method: 'POST', body: { username, password } })
  auth.checked = true
}

export async function signOut() {
  await api('/logout', { method: 'POST' })
  auth.user = null
}
