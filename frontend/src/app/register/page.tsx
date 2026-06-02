'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

// Auth removed — redirect to dashboard
export default function RegisterPage() {
  const router = useRouter()
  useEffect(() => { router.replace('/dashboard') }, [])
  return null
}
