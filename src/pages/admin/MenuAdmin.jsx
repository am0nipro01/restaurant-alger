import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import {
  Check,
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
  Upload,
  UtensilsCrossed,
} from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import pb from '../../lib/pocketbase'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Card } from '../../components/ui/card'
import { Input, Label, Textarea } from '../../components/ui/input'
import { Switch } from '../../components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog'
import { EASE_LUXURY } from '../../components/motion/MotionPrimitives'

const platVide = { nom: '', description: '', prix: '', categorie: '', disponible: true }

export default function MenuAdmin() {
  const [categories, setCategories]           = useState([])
  const [items, setItems]                     = useState([])
  const [loading, setLoading]                 = useState(true)
  const [erreurConnexion, setErreurConnexion] = useState(false)
  const [catActive, setCatActive]             = useState(null)

  const [nouvelleCategorie, setNouvelleCategorie] = useState('')
  const [showAddCat, setShowAddCat]               = useState(false)
  const [erreurCat, setErreurCat]                 = useState('')
  const [erreurPlat, setErreurPlat]               = useState('')
  const [platForm, setPlatForm]                   = useState(platVide)
  const [platModal, setPlatModal]                 = useState(null) // null | 'add' | 'edit'
  const [editId, setEditId]                       = useState(null)
  const [fichierPhoto, setFichierPhoto]           = useState(null)
  const [previewPhoto, setPreviewPhoto]           = useState(null)

  const charger = async () => {
    setLoading(true)
    setErreurConnexion(false)
    try {
      const [cats, plats] = await Promise.all([
        pb.collection('menu_categories').getFullList({ sort: 'ordre', requestKey: null }),
        pb.collection('menu_items').getFullList({ sort: 'ordre', requestKey: null }),
      ])
      setCategories(cats)
      setItems(plats)
      if (cats.length > 0 && !catActive) setCatActive(cats[0].id)
    } catch (e) {
      console.error(e)
      setErreurConnexion(true)
    }
    setLoading(false)
  }

  useEffect(() => { charger() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const ajouterCategorie = async (e) => {
    e.preventDefault()
    if (!nouvelleCategorie.trim()) return
    setErreurCat('')
    try {
      await pb.collection('menu_categories').create({
        nom: nouvelleCategorie.trim(),
        ordre: categories.length + 1,
      })
      setNouvelleCategorie('')
      setShowAddCat(false)
      charger()
    } catch (err) {
      console.error(err)
      setErreurCat(err?.message || 'Erreur lors de la création')
    }
  }

  const supprimerCategorie = async (id) => {
    if (!confirm('Supprimer cette catégorie ?')) return
    try {
      await pb.collection('menu_categories').delete(id)
      if (catActive === id) setCatActive(null)
      charger()
    } catch (err) {
      console.error(err)
    }
  }

  const getPhotoUrl = (item) =>
    item.photo ? `${pb.baseURL}/api/files/${item.collectionId}/${item.id}/${item.photo}` : null

  const ouvrirAjout = () => {
    setPlatForm({ ...platVide, categorie: catActive || categories[0]?.id || '' })
    setEditId(null)
    setFichierPhoto(null)
    setPreviewPhoto(null)
    setErreurPlat('')
    setPlatModal('add')
  }

  const ouvrirEdit = (plat) => {
    setPlatForm({
      nom: plat.nom,
      description: plat.description || '',
      prix: plat.prix,
      categorie: plat.categorie,
      disponible: plat.disponible,
    })
    setEditId(plat.id)
    setFichierPhoto(null)
    setPreviewPhoto(plat.photo ? getPhotoUrl(plat) : null)
    setErreurPlat('')
    setPlatModal('edit')
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setFichierPhoto(file)
    setPreviewPhoto(URL.createObjectURL(file))
  }

  const soumettreFormPlat = async (e) => {
    e.preventDefault()
    if (!platForm.categorie) {
      setErreurPlat('Veuillez sélectionner une catégorie.')
      return
    }
    setErreurPlat('')
    try {
      const fd = new FormData()
      fd.append('nom', platForm.nom)
      fd.append('description', platForm.description)
      fd.append('prix', parseFloat(platForm.prix))
      fd.append('categorie', platForm.categorie)
      fd.append('disponible', platForm.disponible)
      if (fichierPhoto) fd.append('photo', fichierPhoto)

      if (platModal === 'add') {
        fd.append('ordre', items.length + 1)
        await pb.collection('menu_items').create(fd)
      } else {
        await pb.collection('menu_items').update(editId, fd)
      }
      setPlatModal(null)
      charger()
    } catch (err) {
      console.error(err)
      setErreurPlat(err?.message || "Erreur lors de l'enregistrement")
    }
  }

  const supprimerPlat = async (id) => {
    if (!confirm('Supprimer ce plat ?')) return
    try {
      await pb.collection('menu_items').delete(id)
      charger()
    } catch (err) {
      console.error(err)
    }
  }

  const toggleDisponible = async (id, actuel) => {
    try {
      await pb.collection('menu_items').update(id, { disponible: !actuel })
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, disponible: !actuel } : i)))
    } catch (err) {
      console.error(err)
    }
  }

  const cat = categories.find((c) => c.id === catActive)
  const platsCat = items.filter((i) => i.categorie === catActive)
  const actifsCount = platsCat.filter((i) => i.disponible).length

  return (
    <AdminLayout>
      {/* ── Header sombre arrondi ── */}
      <div className="rounded-[28px] bg-[#141210] text-white px-7 sm:px-10 py-8 mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-editorial">
        <div>
          <Badge variant="darkGlass" className="mb-3">
            <UtensilsCrossed className="w-3 h-3 text-[#c3af9a]" />
            {categories.length} catégories · {items.length} créations
          </Badge>
          <h2 className="font-editorial text-4xl sm:text-5xl font-light leading-tight">
            Carte &amp; <em className="italic text-[#c3af9a]">Menu</em>
          </h2>
          <p className="text-sm text-white/60 mt-1.5 font-light">
            Gérez vos sections, tarifs, descriptions et disponibilités en temps réel.
          </p>
        </div>

        <Button type="button" variant="light" size="lg" onClick={ouvrirAjout}>
          <Plus className="w-4 h-4" />
          Ajouter un plat
        </Button>
      </div>

      {erreurConnexion && categories.length === 0 && (
        <div className="rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm px-6 py-4 mb-6">
          Impossible de joindre le serveur PocketBase pour charger le menu.
        </div>
      )}

      {loading ? (
        <Card className="p-16 text-center text-xs uppercase tracking-[0.2em] text-[#6e6a65]">
          Chargement de la carte…
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* ── Panneau gauche : Catégories ── */}
          <div className="lg:col-span-4 rounded-[24px] bg-[#ecece9]/75 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl text-[#141413]">Catégories</h3>
              <Button
                type="button"
                variant="outline"
                size="iconSm"
                onClick={() => setShowAddCat((v) => !v)}
                aria-label="Ajouter une catégorie"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {showAddCat && (
              <form onSubmit={ajouterCategorie} className="flex items-center gap-2">
                <Input
                  autoFocus
                  value={nouvelleCategorie}
                  onChange={(e) => setNouvelleCategorie(e.target.value)}
                  placeholder="Nom de la catégorie"
                  className="h-10 bg-white text-xs"
                />
                <Button type="submit" size="sm" className="h-10 px-4">
                  <Check className="w-3.5 h-3.5" />
                </Button>
              </form>
            )}

            {erreurCat && <p className="text-red-600 text-xs">{erreurCat}</p>}

            <div className="space-y-2">
              {categories.map((c) => {
                const active = c.id === catActive
                const count = items.filter((i) => i.categorie === c.id).length
                return (
                  <div
                    key={c.id}
                    onClick={() => setCatActive(c.id)}
                    className={`group flex items-center justify-between rounded-2xl px-4 py-3.5 cursor-pointer transition-all duration-200 ${
                      active
                        ? 'bg-[#141413] text-white shadow-sm'
                        : 'bg-white text-[#141413] hover:bg-white/80 border border-black/[0.04]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{c.nom}</p>
                      <p className={`text-[11px] mt-0.5 ${active ? 'text-white/60' : 'text-[#6e6a65]'}`}>
                        {count} plat{count > 1 ? 's' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); supprimerCategorie(c.id) }}
                      className={`p-1.5 rounded-full transition-all cursor-pointer ${
                        active
                          ? 'text-white/50 hover:text-red-300 hover:bg-white/10'
                          : 'opacity-0 group-hover:opacity-100 text-[#6e6a65] hover:text-red-600 hover:bg-red-50'
                      }`}
                      title="Supprimer la catégorie"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )
              })}
              {categories.length === 0 && (
                <p className="text-xs text-[#6e6a65] italic text-center py-6">Aucune catégorie</p>
              )}
            </div>
          </div>

          {/* ── Panneau droit : Plats ── */}
          <Card className="lg:col-span-8 p-6 sm:p-8 min-h-[540px]">
            {cat ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-black/[0.06]">
                  <div>
                    <h4 className="font-editorial text-3xl sm:text-4xl text-[#141413]">{cat.nom}</h4>
                    {cat.description && (
                      <p className="text-xs sm:text-sm text-[#6e6a65] mt-1.5 max-w-lg font-light">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="linen">{actifsCount} actifs</Badge>
                    <Badge variant="taupe">Publié</Badge>
                  </div>
                </div>

                {platsCat.length === 0 ? (
                  <div className="rounded-2xl bg-[#faf9f7] border border-dashed border-black/10 p-12 text-center space-y-4">
                    <p className="text-sm text-[#6e6a65]">Aucun plat dans cette catégorie.</p>
                    <Button type="button" size="sm" onClick={ouvrirAjout}>
                      <Plus className="w-3.5 h-3.5" />
                      Ajouter le premier plat
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {platsCat.map((plat) => {
                      const photo = getPhotoUrl(plat)
                      return (
                        <motion.article
                          key={plat.id}
                          layout
                          transition={{ duration: 0.25, ease: EASE_LUXURY }}
                          className={`group rounded-2xl bg-[#faf9f7] hover:bg-white border border-black/[0.06] hover:border-black/[0.12] hover:shadow-sm p-5 flex flex-col sm:flex-row gap-5 items-start transition-all ${
                            !plat.disponible ? 'opacity-60' : ''
                          }`}
                        >
                          {/* Miniature photo */}
                          <div className="w-20 h-20 rounded-2xl bg-[#ecece9] flex-shrink-0 overflow-hidden flex items-center justify-center">
                            {photo ? (
                              <img
                                src={photo}
                                alt={plat.nom}
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.style.display = 'none' }}
                              />
                            ) : (
                              <ImageIcon className="w-5 h-5 text-[#6e6a65]/40" />
                            )}
                          </div>

                          {/* Détails */}
                          <div className="flex-1 min-w-0 w-full">
                            <div className="flex items-start justify-between gap-4">
                              <h5 className="font-editorial text-2xl text-[#141413] leading-snug">
                                {plat.nom}
                              </h5>
                              <span className="shrink-0 rounded-full bg-white border border-black/[0.07] px-3.5 py-1 text-xs font-semibold text-[#141413]">
                                {Number(plat.prix).toLocaleString('fr-DZ')} DA
                              </span>
                            </div>

                            {plat.description && (
                              <p className="text-xs sm:text-[13px] text-[#6e6a65] leading-relaxed mt-1.5 max-w-2xl font-light">
                                {plat.description}
                              </p>
                            )}

                            {/* Switch Shadcn disponibilité + actions */}
                            <div className="flex items-center justify-between gap-4 mt-4 pt-3.5 border-t border-black/[0.05]">
                              <div className="flex items-center gap-2.5">
                                <Switch
                                  checked={Boolean(plat.disponible)}
                                  onCheckedChange={() => toggleDisponible(plat.id, plat.disponible)}
                                  aria-label={`Disponibilité ${plat.nom}`}
                                />
                                <span className={`text-[11px] font-medium uppercase tracking-wider ${plat.disponible ? 'text-[#141413]' : 'text-red-600'}`}>
                                  {plat.disponible ? 'Disponible' : 'Épuisé'}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="iconSm"
                                  onClick={() => ouvrirEdit(plat)}
                                  className="h-8 w-8"
                                  title="Modifier"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="iconSm"
                                  onClick={() => supprimerPlat(plat.id)}
                                  className="h-8 w-8 hover:text-red-600 hover:border-red-200"
                                  title="Supprimer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </motion.article>
                      )
                    })}
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center h-64 text-sm text-[#6e6a65]">
                Sélectionnez une catégorie à gauche.
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ── Modal Shadcn Dialog : Ajout / Modification d'un plat ── */}
      <Dialog open={Boolean(platModal)} onOpenChange={(open) => { if (!open) setPlatModal(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {platModal === 'add' ? 'Ajouter un plat' : 'Modifier le plat'}
            </DialogTitle>
            <DialogDescription>
              Les modifications sont publiées immédiatement sur la carte publique.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={soumettreFormPlat} className="space-y-5 mt-2">
            <div>
              <Label>Nom du plat *</Label>
              <Input
                required
                placeholder="Ex : Couscous Royal à l'Agneau Confit"
                value={platForm.nom}
                onChange={(e) => setPlatForm((p) => ({ ...p, nom: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Prix (DA) *</Label>
                <Input
                  type="number"
                  required
                  min="0"
                  step="1"
                  placeholder="3800"
                  value={platForm.prix}
                  onChange={(e) => setPlatForm((p) => ({ ...p, prix: e.target.value }))}
                />
              </div>

              <div>
                <Label>Catégorie *</Label>
                <Select
                  value={platForm.categorie}
                  onValueChange={(val) => setPlatForm((p) => ({ ...p, categorie: val }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                rows={3}
                placeholder="Ingrédients, cuisson et notes aromatiques…"
                value={platForm.description}
                onChange={(e) => setPlatForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>

            <div>
              <Label>Photo du plat</Label>
              <div className="flex gap-4 items-center">
                {previewPhoto && (
                  <div className="w-20 h-20 rounded-2xl flex-shrink-0 overflow-hidden bg-[#ecece9]">
                    <img src={previewPhoto} alt="Aperçu" className="w-full h-full object-cover" />
                  </div>
                )}
                <label className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-dashed border-black/15 hover:border-[#141413] bg-[#faf9f7] transition-colors cursor-pointer py-5 px-4 text-center">
                  <Upload className="w-4 h-4 text-[#845325] mb-1.5" />
                  <span className="text-xs font-medium text-[#141413]">
                    {fichierPhoto ? fichierPhoto.name : previewPhoto ? 'Remplacer la photo' : 'Choisir une image'}
                  </span>
                  <span className="text-[11px] text-[#6e6a65] mt-0.5">JPG, PNG, WebP — max 5 MB</span>
                  <input type="file" accept="image/*" className="sr-only" onChange={handlePhotoChange} />
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#faf9f7] px-4 py-3 border border-black/[0.05]">
              <div>
                <p className="text-xs font-semibold text-[#141413]">Afficher sur la carte</p>
                <p className="text-[11px] text-[#6e6a65]">
                  {platForm.disponible ? 'Visible et commandable' : 'Masqué (marqué épuisé)'}
                </p>
              </div>
              <Switch
                checked={Boolean(platForm.disponible)}
                onCheckedChange={(checked) => setPlatForm((p) => ({ ...p, disponible: checked }))}
              />
            </div>

            {erreurPlat && (
              <p className="text-red-600 text-xs text-center">{erreurPlat}</p>
            )}

            <Button type="submit" size="lg" className="w-full">
              {platModal === 'add' ? 'Enregistrer le plat' : 'Mettre à jour'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  )
}
