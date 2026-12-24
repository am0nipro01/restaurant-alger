import { useEffect, useState } from 'react'
import { Check, Clock, Info, MapPin, Phone, Save, Store } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import pb from '../../lib/pocketbase'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Card } from '../../components/ui/card'
import { Input, Label } from '../../components/ui/input'
import { Switch } from '../../components/ui/switch'

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
const JOURS_LABELS = {
  lundi: 'Lundi', mardi: 'Mardi', mercredi: 'Mercredi',
  jeudi: 'Jeudi', vendredi: 'Vendredi', samedi: 'Samedi', dimanche: 'Dimanche',
}

const DEFAUT = {
  nom_restaurant:     '',
  adresse:            '',
  ville:              '',
  telephone:          '',
  whatsapp:           '',
  email_contact:      '',
  email_reservations: '',
  instagram:          '',
  facebook:           '',
  google_maps_url:    '',
  horaires: {
    lundi:    { ouvert: true,  midi: '', soir: '19:00 — 23:00' },
    mardi:    { ouvert: true,  midi: '', soir: '19:00 — 23:00' },
    mercredi: { ouvert: true,  midi: '', soir: '19:00 — 23:00' },
    jeudi:    { ouvert: true,  midi: '', soir: '19:00 — 23:00' },
    vendredi: { ouvert: true,  midi: '', soir: '19:00 — 23:00' },
    samedi:   { ouvert: true,  midi: '', soir: '19:00 — 23:00' },
    dimanche: { ouvert: false, midi: '', soir: '' },
  },
  dress_code:      '',
  parking:         '',
  accessibilite:   '',
  moyens_paiement: '',
  note_fermeture:  '',
}

function CardHeading({ icon, title, subtitle }) {
  const IconComp = icon
  return (
    <div className="flex items-start gap-3 pb-5 mb-6 border-b border-black/[0.06]">
      <div className="w-10 h-10 rounded-full bg-[#ecece9] flex items-center justify-center shrink-0">
        <IconComp className="w-4 h-4 text-[#845325]" />
      </div>
      <div>
        <h3 className="font-editorial text-2xl text-[#141413] leading-tight">{title}</h3>
        {subtitle && <p className="text-xs text-[#6e6a65] mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}

export default function AdminContact() {
  const [form, setForm]             = useState(DEFAUT)
  const [recordId, setRecordId]     = useState(null)
  const [loading, setLoading]       = useState(true)
  const [sauvegarde, setSauvegarde] = useState(null) // null | 'ok' | 'erreur'
  const [saving, setSaving]         = useState(false)

  useEffect(() => {
    const charger = async () => {
      setLoading(true)
      try {
        const records = await pb.collection('site_config').getFullList({
          filter: 'cle = "contact"',
          requestKey: null,
        })
        if (records.length > 0) {
          const rec = records[0]
          setRecordId(rec.id)
          const data = typeof rec.valeur === 'string' ? JSON.parse(rec.valeur) : rec.valeur
          setForm({ ...DEFAUT, ...data })
        }
      } catch {
        // Valeurs par défaut conservées
      }
      setLoading(false)
    }
    charger()
  }, [])

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const setHoraire = (jour, champ, val) =>
    setForm((f) => ({
      ...f,
      horaires: { ...f.horaires, [jour]: { ...f.horaires[jour], [champ]: val } },
    }))

  const sauvegarder = async () => {
    setSaving(true)
    setSauvegarde(null)
    try {
      const payload = { cle: 'contact', valeur: JSON.stringify(form) }
      if (recordId) {
        await pb.collection('site_config').update(recordId, payload)
      } else {
        const rec = await pb.collection('site_config').create(payload)
        setRecordId(rec.id)
      }
      setSauvegarde('ok')
      setTimeout(() => setSauvegarde(null), 3000)
    } catch (e) {
      console.error('[AdminContact] Erreur sauvegarde:', e)
      setSauvegarde('erreur')
    }
    setSaving(false)
  }

  return (
    <AdminLayout>
      {/* ── Header sombre arrondi ── */}
      <div className="rounded-[28px] bg-[#141210] text-white px-7 sm:px-10 py-8 mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-editorial">
        <div>
          <Badge variant="darkGlass" className="mb-3">
            <MapPin className="w-3 h-3 text-[#c3af9a]" />
            Page publique Contact &amp; SEO
          </Badge>
          <h2 className="font-editorial text-4xl sm:text-5xl font-light leading-tight">
            Informations <em className="italic text-[#c3af9a]">du Restaurant</em>
          </h2>
          <p className="text-sm text-white/60 mt-1.5 font-light">
            Coordonnées, horaires d'ouverture, réseaux sociaux et informations pratiques.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {sauvegarde === 'ok' && (
            <Badge variant="darkGlass" className="text-emerald-300 border-emerald-400/30">
              <Check className="w-3.5 h-3.5" />
              Enregistré
            </Badge>
          )}
          {sauvegarde === 'erreur' && (
            <Badge variant="darkGlass" className="text-red-300 border-red-400/30">
              Erreur
            </Badge>
          )}
          <Button type="button" variant="light" size="lg" onClick={sauvegarder} disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
        </div>
      </div>

      {loading ? (
        <Card className="p-16 text-center text-xs uppercase tracking-[0.2em] text-[#6e6a65]">
          Chargement des informations…
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Colonne gauche */}
          <div className="lg:col-span-6 space-y-6">
            <Card className="p-6 sm:p-8">
              <CardHeading icon={Store} title="Identité & Adresse" subtitle="Affichées sur la page Contact et les balises SEO" />
              <div className="space-y-5">
                <div>
                  <Label>Nom du restaurant *</Label>
                  <Input
                    placeholder="Ex : Algiers Gastronomy"
                    value={form.nom_restaurant}
                    onChange={(e) => setField('nom_restaurant', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Rue &amp; Numéro</Label>
                  <Input
                    placeholder="Ex : 12 Rue des Oliviers"
                    value={form.adresse}
                    onChange={(e) => setField('adresse', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Ville &amp; Wilaya</Label>
                  <Input
                    placeholder="Ex : Alger, Algérie"
                    value={form.ville}
                    onChange={(e) => setField('ville', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Lien Google Maps</Label>
                  <Input
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={form.google_maps_url}
                    onChange={(e) => setField('google_maps_url', e.target.value)}
                  />
                </div>
              </div>
            </Card>

            <Card className="p-6 sm:p-8">
              <CardHeading icon={Phone} title="Contacts & Réseaux" subtitle="Canaux visibles par vos clients" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <Label>Téléphone</Label>
                  <Input
                    type="tel"
                    placeholder="+213 23 45 67 89"
                    value={form.telephone}
                    onChange={(e) => setField('telephone', e.target.value)}
                  />
                </div>
                <div>
                  <Label>WhatsApp</Label>
                  <Input
                    type="tel"
                    placeholder="+213 67 89 01 23"
                    value={form.whatsapp}
                    onChange={(e) => setField('whatsapp', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Email public</Label>
                  <Input
                    type="email"
                    placeholder="contact@..."
                    value={form.email_contact}
                    onChange={(e) => setField('email_contact', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Email réservations</Label>
                  <Input
                    type="email"
                    placeholder="reservations@..."
                    value={form.email_reservations}
                    onChange={(e) => setField('email_reservations', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Instagram</Label>
                  <Input
                    placeholder="https://instagram.com/..."
                    value={form.instagram}
                    onChange={(e) => setField('instagram', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Facebook</Label>
                  <Input
                    placeholder="https://facebook.com/..."
                    value={form.facebook}
                    onChange={(e) => setField('facebook', e.target.value)}
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* Colonne droite */}
          <div className="lg:col-span-6 space-y-6">
            <Card className="p-6 sm:p-8">
              <CardHeading icon={Clock} title="Horaires d'Ouverture" subtitle="Activez ou fermez chaque jour de service" />
              <div className="space-y-3">
                {JOURS.map((jour) => {
                  const h = form.horaires[jour]
                  return (
                    <div
                      key={jour}
                      className="grid grid-cols-12 gap-3 items-center rounded-2xl bg-[#faf9f7] px-4 py-3 border border-black/[0.04]"
                    >
                      <div className="col-span-4 flex items-center gap-2.5">
                        <Switch
                          checked={Boolean(h.ouvert)}
                          onCheckedChange={(checked) => setHoraire(jour, 'ouvert', checked)}
                          aria-label={`Ouverture ${JOURS_LABELS[jour]}`}
                        />
                        <span className={`text-xs font-semibold ${h.ouvert ? 'text-[#141413]' : 'text-[#6e6a65]/50'}`}>
                          {JOURS_LABELS[jour]}
                        </span>
                      </div>

                      {h.ouvert ? (
                        <>
                          <div className="col-span-4">
                            <Input
                              className="h-9 rounded-xl bg-white text-xs px-3"
                              placeholder="Midi (opt.)"
                              value={h.midi}
                              onChange={(e) => setHoraire(jour, 'midi', e.target.value)}
                            />
                          </div>
                          <div className="col-span-4">
                            <Input
                              className="h-9 rounded-xl bg-white text-xs px-3"
                              placeholder="19:00 — 23:00"
                              value={h.soir}
                              onChange={(e) => setHoraire(jour, 'soir', e.target.value)}
                            />
                          </div>
                        </>
                      ) : (
                        <div className="col-span-8 text-right">
                          <Badge variant="linen">Fermé</Badge>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="mt-5">
                <Label>Note sur les fermetures exceptionnelles</Label>
                <Input
                  placeholder="Ex : Fermé pendant le Ramadan, ouvert les jours fériés"
                  value={form.note_fermeture}
                  onChange={(e) => setField('note_fermeture', e.target.value)}
                />
              </div>
            </Card>

            <Card className="p-6 sm:p-8">
              <CardHeading icon={Info} title="Informations Pratiques" subtitle="Détails utiles avant l'arrivée de vos convives" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <Label>Dress code</Label>
                  <Input
                    placeholder="Tenue de ville exigée"
                    value={form.dress_code}
                    onChange={(e) => setField('dress_code', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Parking</Label>
                  <Input
                    placeholder="Parking privé sur réservation"
                    value={form.parking}
                    onChange={(e) => setField('parking', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Accessibilité PMR</Label>
                  <Input
                    placeholder="Établissement accessible"
                    value={form.accessibilite}
                    onChange={(e) => setField('accessibilite', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Moyens de paiement</Label>
                  <Input
                    placeholder="Espèces, CIB, Dahabia"
                    value={form.moyens_paiement}
                    onChange={(e) => setField('moyens_paiement', e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-6 flex justify-end">
                <Button type="button" size="lg" onClick={sauvegarder} disabled={saving}>
                  <Save className="w-4 h-4" />
                  {saving ? 'Enregistrement…' : 'Publier les informations'}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
