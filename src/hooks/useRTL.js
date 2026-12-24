import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export function useRTL() {
  const { i18n } = useTranslation()
  const { pathname } = useLocation()
  // Le dashboard admin reste toujours en français (LTR), quelle que soit la langue du site public
  const isAdminRoute = pathname.startsWith('/admin')
  const isRTL = !isAdminRoute && i18n.language.startsWith('ar')

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr'
    document.documentElement.lang = isAdminRoute ? 'fr' : i18n.language
  }, [i18n.language, isAdminRoute, isRTL])

  return { isRTL, langue: isAdminRoute ? 'fr' : i18n.language }
}
