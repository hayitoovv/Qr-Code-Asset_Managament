"use client"

import { createContext, useContext, useState, useCallback, useEffect } from "react"
import type { User, UserRole } from "@/lib/data"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (user: User) => void
  logout: () => void
  hasRole: (...roles: UserRole[]) => boolean
  canEdit: boolean
  canManageUsers: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

const STORAGE_KEY = "assettrack_user"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY)
      if (stored) {
        setUser(JSON.parse(stored))
      }
    } catch {
      // ignore parse errors
    }
    setIsLoading(false)
  }, [])

  const login = useCallback((u: User) => {
    setUser(u)
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(u))
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    sessionStorage.removeItem(STORAGE_KEY)
  }, [])

  const hasRole = useCallback(
    (...roles: UserRole[]) => {
      if (!user) return false
      return roles.includes(user.role)
    },
    [user]
  )

  const canEdit = user?.role === "admin" || user?.role === "operator"
  const canManageUsers = user?.role === "admin"

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, hasRole, canEdit, canManageUsers }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
