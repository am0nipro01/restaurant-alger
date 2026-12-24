import { useEffect, useState } from 'react'
import {
  BookOpen,
  Check,
  FileText,
  Globe,
  Megaphone,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import pb from '../../lib/pocketbase'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Card } from '../../components/ui/card'
import { Input, Label, Textarea } from '../../components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs'

const LANGUES = [
  { code: 'fr', label: 'FR', dir: 'ltr' },
  { code: 'en', label: 'EN', dir: 'ltr' },
  { code: 'ar', label: 'AR', dir: 'rtl' },
]

const SECTIONS = [
  { key: 'hero',      label: 'Hero',       icon: Sparkles },
  { key: 'editorial', label: 'Éditoriale', icon: BookOpen },
  { key: 'equipe',    label: 'Équipe',     icon: Users },
  { key: 'cta',       label: 'CTA',        icon: Megaphone },
]

const EMPTY_DATA = {
  hero_label: '', hero_titre: '',
  intro_citation: '', intro_p1: '', intro_p2: '',
  modernite_titre: '', modernite_p1: '', modernite_p2: '',
  collectif_label: '', collectif_titre: '', collectif_desc: '',
  membres: [],
  cta_titre: '', cta_desc: '', cta_btn: '',
}

function SectionHeading({ title, description }) {
  return (
    <div className="pb-5 mb-6 border-b border-black/[0.06]">
      <h3 className="font-editorial text-3xl text-[#141413]">{title}</h3>
      {description && <p className="text-xs text-[#6e6a65] mt-1">{description}</p>}
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-[11px] text-[#6e6a65] mt-1.5">{hint}</p>}
    </div>
  )
}

export default function Contenu() {
  const [data, setData] = useState({
    fr: { ...EMPTY_DATA },
    en: { ...EMPTY_DATA },
    ar: { ...EMPTY_DATA },
  })
  const [ids, setIds]         = useState({ fr: null, en: null, ar: null })
  const [langue, setLangue]   = useState('fr')
  const [section, setSection] = useState('hero')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [statut, setStatut]   = useState(null) // null | 'ok' | 'erreur'

  useEffect(() => {
    const charger = async () => {
      setLoading(true)
      try {
        const records = await pb.collection('pages_contenu').getFullList({
          filter: 'page = "histoire"',
          requestKey: null,
        })
        const newData = {
          fr: { ...EMPTY_DATA },
          en: { ...EMPTY_DATA },
          ar: { ...EMPTY_DATA },
        }
        const newIds = { fr: null, en: null, ar: null }

        records.forEach((r) => {
          if (!['fr', 'en', 'ar'].includes(r.langue)) return
          newIds[r.langue] = r.id
          try {
            const raw = r.contenu_json || r.contenu
            const parsed = typeof raw === 'string' ? JSON.parse(raw) : (raw || {})
            newData[r.langue] = { ...EMPTY_DATA, ...parsed }
          } catch {
            // garde les valeurs vides
          }
        })

        setData(newData)
        setIds(newIds)
      } catch (e) {
        console.error(e)
      }
      setLoading(false)
    }
    charger()
  }, [])

  const setField = (field, value) => {
    setData((prev) => ({
      ...prev,
      [langue]: { ...prev[langue], [field]: value },
    }))
  }

  const setMembre = (index, field, value) => {
    const membres = [...(data[langue].membres || [])]
    membres[index] = { ...membres[index], [field]: value }
    setField('membres', membres)
  }

  const addMembre = () => {
    setField('membres', [...(data[langue].membres || []), { nom: '', role: '', bio: '' }])
  }

  const removeMembre = (index) => {
    setField('membres', (data[langue].membres || []).filter((_, i) => i !== index))
  }

  const sauvegarder = async () => {
    setSaving(true)
    setStatut(null)
    try {
      const contenu_json = data[langue]
      if (ids[langue]) {
        await pb.collection('pages_contenu').update(ids[langue], { contenu_json })
      } else {
        const record = await pb.collection('pages_contenu').create({
          page: 'histoire',
          langue,
          contenu_json,
        })
        setIds((prev) => ({ ...prev, [langue]: record.id }))
      }
      setStatut('ok')
      setTimeout(() => setStatut(null), 3000)
    } catch (e) {
      console.error(e)
      setStatut('erreur')
    }
    setSaving(false)
  }

  const d   = data[langue]
  const dir = langue === 'ar' ? 'rtl' : 'ltr'

  return (
    <AdminLayout>
      {/* ── Header sombre arrondi ── */}
      <div className="rounded-[28px] bg-[#141210] text-white px-7 sm:px-10 py-8 mb-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-editorial">
        <div>
          <Badge variant="darkGlass" className="mb-3">
            <FileText className="w-3 h-3 text-[#c3af9a]" />
            Éditeur multilingue · {langue.toUpperCase()}
          </Badge>
          <h2 className="font-editorial text-4xl sm:text-5xl font-light leading-tight">
            Notre <em className="italic text-[#c3af9a]">Histoire</em>
          </h2>
          <p className="text-sm text-white/60 mt-1.5 font-light">
            Personnalisez le récit, la vision et l'équipe affichés sur la page publique.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Sélecteur langue — Shadcn Tabs */}
          <Tabs value={langue} onValueChange={setLangue}>
            <TabsList variant="dark">
              {LANGUES.map((l) => (
                <TabsTrigger key={l.code} value={l.code} variant="dark" className="px-4">
                  {l.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {statut === 'ok' && (
            <Badge variant="darkGlass" className="text-emerald-300 border-emerald-400/30">
              <Check className="w-3.5 h-3.5" />
              Enregistré
            </Badge>
          )}
          {statut === 'erreur' && (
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
          Chargement du contenu…
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* ── Sidebar sections ── */}
          <div className="lg:col-span-3 space-y-5">
            <div className="rounded-[24px] bg-[#ecece9]/75 p-5 space-y-2">
              <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6e6a65] px-2 pb-1">
                Sections
              </p>
              {SECTIONS.map((s) => {
                const Icon = s.icon
                const active = section === s.key
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setSection(s.key)}
                    className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[#141413] text-white shadow-sm'
                        : 'bg-white/80 text-[#6e6a65] hover:bg-white hover:text-[#141413]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{s.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="rounded-[24px] bg-white border border-black/[0.06] p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141413]">
                <Globe className="w-4 h-4 text-[#845325]" />
                Conseil d'édition
              </div>
              <p className="text-xs text-[#6e6a65] leading-relaxed">
                {langue === 'ar'
                  ? 'Le mode RTL est automatiquement appliqué. Vérifiez le rendu sur la page publique après sauvegarde.'
                  : `Les champs laissés vides utilisent automatiquement les textes par défaut en ${langue === 'fr' ? 'français' : 'anglais'}.`}
              </p>
            </div>
          </div>

          {/* ── Éditeur principal ── */}
          <Card className="lg:col-span-9 p-6 sm:p-10" dir={dir}>
            {section === 'hero' && (
              <div className="space-y-6">
                <SectionHeading
                  title="Hero"
                  description="Bannière d'ouverture de la page Notre Histoire."
                />
                <Field
                  label="Label / Chapeau"
                  hint="Affiché en badge discret au-dessus du titre."
                >
                  <Input
                    value={d.hero_label}
                    onChange={(e) => setField('hero_label', e.target.value)}
                    placeholder="Ex : L'Héritage"
                    dir={dir}
                  />
                </Field>
                <Field label="Titre principal">
                  <Input
                    value={d.hero_titre}
                    onChange={(e) => setField('hero_titre', e.target.value)}
                    placeholder="Ex : Notre Histoire"
                    className="h-14 font-editorial text-2xl"
                    dir={dir}
                  />
                </Field>
              </div>
            )}

            {section === 'editorial' && (
              <div className="space-y-6">
                <SectionHeading
                  title="Section Éditoriale"
                  description="Citation d'introduction, récit de la maison et vision contemporaine."
                />
                <Field
                  label="Citation d'introduction"
                  hint="Affichée en grande typographie éditoriale."
                >
                  <Textarea
                    rows={3}
                    value={d.intro_citation}
                    onChange={(e) => setField('intro_citation', e.target.value)}
                    placeholder="Ex : Au cœur d'Alger la Blanche…"
                    dir={dir}
                  />
                </Field>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Field label="Paragraphe 1">
                    <Textarea
                      rows={4}
                      value={d.intro_p1}
                      onChange={(e) => setField('intro_p1', e.target.value)}
                      dir={dir}
                    />
                  </Field>
                  <Field label="Paragraphe 2">
                    <Textarea
                      rows={4}
                      value={d.intro_p2}
                      onChange={(e) => setField('intro_p2', e.target.value)}
                      dir={dir}
                    />
                  </Field>
                </div>

                <div className="pt-4 border-t border-black/[0.06] space-y-5">
                  <Badge variant="linen">Sous-section Modernité</Badge>
                  <Field label="Titre de la sous-section">
                    <Input
                      value={d.modernite_titre}
                      onChange={(e) => setField('modernite_titre', e.target.value)}
                      placeholder="Ex : L'Essence de la Modernité"
                      dir={dir}
                    />
                  </Field>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field label="Paragraphe 1">
                      <Textarea
                        rows={4}
                        value={d.modernite_p1}
                        onChange={(e) => setField('modernite_p1', e.target.value)}
                        dir={dir}
                      />
                    </Field>
                    <Field label="Paragraphe 2">
                      <Textarea
                        rows={4}
                        value={d.modernite_p2}
                        onChange={(e) => setField('modernite_p2', e.target.value)}
                        dir={dir}
                      />
                    </Field>
                  </div>
                </div>
              </div>
            )}

            {section === 'equipe' && (
              <div className="space-y-6">
                <SectionHeading
                  title="L'Équipe"
                  description="Présentation des chefs et artisans de la maison."
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Label / Chapeau">
                    <Input
                      value={d.collectif_label}
                      onChange={(e) => setField('collectif_label', e.target.value)}
                      placeholder="Ex : Le Collectif"
                      dir={dir}
                    />
                  </Field>
                  <Field label="Titre de la section">
                    <Input
                      value={d.collectif_titre}
                      onChange={(e) => setField('collectif_titre', e.target.value)}
                      placeholder="Ex : Une Vision Partagée"
                      dir={dir}
                    />
                  </Field>
                </div>

                <Field label="Description de l'équipe">
                  <Textarea
                    rows={3}
                    value={d.collectif_desc}
                    onChange={(e) => setField('collectif_desc', e.target.value)}
                    dir={dir}
                  />
                </Field>

                <div className="pt-6 border-t border-black/[0.06] space-y-5">
                  <div className="flex items-center justify-between">
                    <Badge variant="linen">Membres ({(d.membres || []).length})</Badge>
                    <Button type="button" variant="outline" size="sm" onClick={addMembre}>
                      <Plus className="w-3.5 h-3.5" />
                      Ajouter un membre
                    </Button>
                  </div>

                  {(d.membres || []).length === 0 && (
                    <div className="rounded-2xl bg-[#faf9f7] border border-dashed border-black/10 p-8 text-center text-xs text-[#6e6a65]">
                      Aucun membre personnalisé — le site affiche l'équipe par défaut (Yasmine Amara, Malik Benali, Samy Khelil).
                    </div>
                  )}

                  {(d.membres || []).map((m, i) => (
                    <div key={i} className="rounded-2xl bg-[#faf9f7] border border-black/[0.06] p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">Membre {i + 1}</Badge>
                        <Button
                          type="button"
                          variant="outline"
                          size="iconSm"
                          onClick={() => removeMembre(i)}
                          className="h-8 w-8 hover:text-red-600 hover:border-red-200"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Nom</Label>
                          <Input
                            className="bg-white"
                            value={m.nom}
                            onChange={(e) => setMembre(i, 'nom', e.target.value)}
                            placeholder="Prénom Nom"
                            dir={dir}
                          />
                        </div>
                        <div>
                          <Label>Rôle / Titre</Label>
                          <Input
                            className="bg-white"
                            value={m.role}
                            onChange={(e) => setMembre(i, 'role', e.target.value)}
                            placeholder="Chef de Cuisine"
                            dir={dir}
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Courte biographie</Label>
                        <Textarea
                          rows={2}
                          className="bg-white"
                          value={m.bio}
                          onChange={(e) => setMembre(i, 'bio', e.target.value)}
                          dir={dir}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === 'cta' && (
              <div className="space-y-6">
                <SectionHeading
                  title="Appel à l'Action"
                  description="Bannière sombre de bas de page invitant à réserver."
                />
                <Field label="Titre">
                  <Input
                    value={d.cta_titre}
                    onChange={(e) => setField('cta_titre', e.target.value)}
                    placeholder="Ex : Venez nous rendre visite"
                    className="h-14 font-editorial text-2xl"
                    dir={dir}
                  />
                </Field>
                <Field label="Description">
                  <Textarea
                    rows={3}
                    value={d.cta_desc}
                    onChange={(e) => setField('cta_desc', e.target.value)}
                    dir={dir}
                  />
                </Field>
                <Field
                  label="Texte du bouton"
                  hint="Dirige le visiteur vers la page /reservation."
                >
                  <Input
                    value={d.cta_btn}
                    onChange={(e) => setField('cta_btn', e.target.value)}
                    placeholder="Ex : Réserver une table"
                    dir={dir}
                  />
                </Field>
              </div>
            )}
          </Card>
        </div>
      )}
    </AdminLayout>
  )
}
