import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight, Calendar, LayoutGrid } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { StarburstIcon } from '../motion/MotionPrimitives'
import { Button } from '../ui/button'

export default function Footer() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { role, switchRole } = useAuth()

  const handleOpenDashboard = () => {
    if (role !== 'admin') switchRole('admin')
    navigate('/admin/reservations')
  }

  return (
    <footer className="bg-white border-t border-black/[0.06] pt-16 pb-12 px-4 md:px-8">
      <div className="max-w-[1380px] mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10 md:gap-8 pb-14">

          {/* Col 1 — La Maison */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-editorial text-lg font-medium text-[#141413] mb-5">
              {t('footer.nav_titre')}
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#6e6a65]">
              <li>
                <Link to="/" className="hover:text-[#141413] transition-colors">
                  {t('nav.accueil')}
                </Link>
              </li>
              <li>
                <Link to="/notre-histoire" className="hover:text-[#141413] transition-colors">
                  {t('nav.histoire')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#141413] transition-colors">
                  {t('nav.contact')}
                </Link>
              </li>
              <li>
                <Link to="/reservation" className="hover:text-[#141413] transition-colors">
                  {t('nav.reserver')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2 — La Carte */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="font-editorial text-lg font-medium text-[#141413] mb-5">
              {t('footer.carte_titre')}
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#6e6a65]">
              <li>
                <Link to="/menu" className="hover:text-[#141413] transition-colors">
                  Entrées
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-[#141413] transition-colors">
                  Plats Signatures
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-[#141413] transition-colors">
                  Couscous &amp; Tajines
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-[#141413] transition-colors">
                  Desserts &amp; Thés
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3 — Informations */}
          <div className="col-span-2 md:col-span-4">
            <h3 className="font-editorial text-lg font-medium text-[#141413] mb-5">
              {t('footer.infos_titre')}
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#6e6a65]">
              <li>{t('contact.horaires_jours')} {t('contact.horaires_detail')}</li>
              <li>{t('contact.horaires_ferme')}</li>
              <li>{t('contact.adresse')} {t('contact.adresse_ville')}</li>
              <li>{t('footer.resa_texte')}</li>
            </ul>
          </div>

          {/* Col 4 — Actions rapides (style badges sombres de la maquette, adaptés au restaurant) */}
          <div className="col-span-2 md:col-span-4 flex flex-col md:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto md:min-w-[220px]">
              <Button asChild className="justify-between px-5 h-11 rounded-2xl">
                <Link to="/reservation">
                  <span className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    {t('footer.resa_btn')}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleOpenDashboard}
                className="justify-between px-5 h-11 rounded-2xl"
              >
                <span className="flex items-center gap-2">
                  <LayoutGrid className="w-3.5 h-3.5" />
                  {t('nav.dashboard')}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Ligne finale marque & droits */}
        <div className="pt-8 border-t border-black/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <StarburstIcon className="w-4 h-4 text-[#c3af9a]" />
            <span className="font-modern text-[11px] font-semibold tracking-[0.22em] uppercase text-[#141413]">
              ALGIERS.GASTRONOMY
            </span>
          </div>
          <p className="text-[12px] text-[#6e6a65]">
            {t('footer.droits')}
          </p>
        </div>
      </div>
    </footer>
  )
}
