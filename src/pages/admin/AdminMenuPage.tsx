import { Edit3, Eye, EyeOff, Plus, Search, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { useCatalogStore } from '@/store/catalogStore'
import { useUIStore } from '@/store/uiStore'
import { DietaryBadge } from '@/components/ui/DietaryBadge'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { catalogImages } from '@/data/images'
import type { Category, CategoryGroup, DietaryType, Product } from '@/types'

export default function AdminMenuPage() {
  const products = useCatalogStore((s) => s.products)
  const categories = useCatalogStore((s) => s.categories)
  const updateProduct = useCatalogStore((s) => s.updateProduct)
  const addProduct = useCatalogStore((s) => s.addProduct)
  const removeProduct = useCatalogStore((s) => s.removeProduct)
  const toggleProductAvailability = useCatalogStore((s) => s.toggleProductAvailability)
  const updateCategory = useCatalogStore((s) => s.updateCategory)
  const addCategory = useCatalogStore((s) => s.addCategory)
  const toggleCategoryVisibility = useCatalogStore((s) => s.toggleCategoryVisibility)
  const toast = useUIStore((s) => s.toast)

  const [section, setSection] = useState<'products' | 'categories'>('products')
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [pName, setPName] = useState('')
  const [pCatId, setPCatId] = useState(categories[0]?.id ?? 'regular-ice-creams')
  const [pDesc, setPDesc] = useState('')
  const [pServing, setPServing] = useState('')
  const [pDietary, setPDietary] = useState<DietaryType>('veg')
  const [pPrice, setPPrice] = useState('')
  const [pImageUrl, setPImageUrl] = useState<string>(catalogImages.regularIceCream)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)

  // Category modal
  const [catModalOpen, setCatModalOpen] = useState(false)
  const [editingCat, setEditingCat] = useState<Category | null>(null)
  const [cName, setCName] = useState('')
  const [cDesc, setCDesc] = useState('')
  const [cGroup, setCGroup] = useState<CategoryGroup>('ice-creams')
  const [cImage, setCImage] = useState<string>(catalogImages.regularIceCream)

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]))
  const countByCat = products.reduce<Record<string, number>>((acc, p) => {
    acc[p.categoryId] = (acc[p.categoryId] ?? 0) + 1
    return acc
  }, {})

  const filteredProducts = products.filter((p) => {
    if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false
    const q = query.trim().toLowerCase()
    if (q && !p.name.toLowerCase().includes(q)) return false
    return true
  })

  const openNewProduct = () => {
    setEditingProduct(null)
    setPName('')
    setPCatId(categories[0]?.id ?? 'regular-ice-creams')
    setPDesc('')
    setPServing('')
    setPDietary('veg')
    setPPrice('')
    setPImageUrl(catalogImages.regularIceCream)
    setProductModalOpen(true)
  }

  const openEditProduct = (p: Product) => {
    setEditingProduct(p)
    setPName(p.name)
    setPCatId(p.categoryId)
    setPDesc(p.description)
    setPServing(p.servingInfo ?? '')
    setPDietary(p.dietary)
    setPPrice(p.price !== null ? String(p.price) : '')
    setPImageUrl(p.imageUrl)
    setProductModalOpen(true)
  }

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>, setter: (url: string) => void) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result)
        toast('Image loaded for preview')
      }
    }
    reader.readAsDataURL(file)
  }

  const saveProduct = (e: React.FormEvent) => {
    e.preventDefault()
    if (!pName.trim()) return
    const parsed = pPrice.trim() ? Math.max(0, Math.round(Number(pPrice))) : null
    const validPrice = parsed !== null && !Number.isNaN(parsed) ? parsed : null

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: pName.trim(),
        categoryId: pCatId,
        description: pDesc.trim(),
        servingInfo: pServing.trim() || null,
        dietary: pDietary,
        price: validPrice,
        imageUrl: pImageUrl.trim() || editingProduct.imageUrl,
      })
      toast(`Updated "${pName.trim()}"`)
    } else {
      const slug = `${pName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`
      addProduct({
        id: slug,
        slug,
        name: pName.trim(),
        categoryId: pCatId,
        description: pDesc.trim() || 'Added via Menu Management.',
        servingInfo: pServing.trim() || null,
        dietary: pDietary,
        price: validPrice,
        available: true,
        featured: false,
        imageUrl: pImageUrl.trim() || catalogImages.regularIceCream,
        availabilityNote: 'Availability may vary by Hyderabad outlet',
      })
      toast(`Added "${pName.trim()}" to menu`)
    }
    setProductModalOpen(false)
  }

  const openNewCat = () => {
    setEditingCat(null)
    setCName('')
    setCDesc('')
    setCGroup('ice-creams')
    setCImage(catalogImages.regularIceCream)
    setCatModalOpen(true)
  }

  const openEditCat = (c: Category) => {
    setEditingCat(c)
    setCName(c.name)
    setCDesc(c.description)
    setCGroup(c.group)
    setCImage(c.imageUrl)
    setCatModalOpen(true)
  }

  const saveCategory = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cName.trim()) return
    if (editingCat) {
      updateCategory(editingCat.id, {
        name: cName.trim(),
        description: cDesc.trim(),
        group: cGroup,
        imageUrl: cImage.trim() || editingCat.imageUrl,
      })
      toast(`Updated category "${cName.trim()}"`)
    } else {
      const slug = `${cName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-3)}`
      addCategory({
        id: slug,
        slug,
        name: cName.trim(),
        description: cDesc.trim() || 'Added in Menu Management.',
        group: cGroup,
        imageUrl: cImage.trim() || catalogImages.regularIceCream,
        visible: true,
        sortOrder: categories.length + 1,
      })
      toast(`Added category "${cName.trim()}"`)
    }
    setCatModalOpen(false)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-widest text-berry-600 uppercase">Menu Management</p>
          <h1 className="font-display-title text-cocoa-950">Products &amp; Categories</h1>
          <p className="mt-1 text-sm text-cocoa-600">
            Add, edit or remove items, adjust prices inline, upload images and toggle availability.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSection('products')}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold ${
              section === 'products' ? 'bg-cocoa-950 text-white' : 'bg-white text-cocoa-800 ring-1 ring-cocoa-200'
            }`}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('categories')}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold ${
              section === 'categories' ? 'bg-cocoa-950 text-white' : 'bg-white text-cocoa-800 ring-1 ring-cocoa-200'
            }`}
          >
            Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={section === 'products' ? openNewProduct : openNewCat}
            className="inline-flex items-center gap-1.5 rounded-xl bg-berry-500 px-4 py-2 text-xs font-extrabold text-white shadow-float hover:bg-berry-600"
          >
            <Plus className="size-4" />
            {section === 'products' ? 'Add Product' : 'Add Category'}
          </button>
        </div>
      </div>

      {section === 'products' ? (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5">
            <div className="flex min-w-52 flex-1 items-center gap-2 rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2">
              <Search className="size-4 text-cocoa-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search menu items..."
                className="w-full bg-transparent text-xs font-medium outline-none"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded-xl border border-cocoa-200 bg-ivory-100 px-3 py-2 text-xs font-bold text-cocoa-800 outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-cocoa-950/5">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-ivory-100 text-[11px] font-bold text-cocoa-600 uppercase">
                  <tr>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Dietary</th>
                    <th className="px-4 py-3">Price (₹)</th>
                    <th className="px-4 py-3">Availability</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cocoa-950/5">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-ivory-100/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.imageUrl} alt="" className="size-10 shrink-0 rounded-xl object-cover" />
                          <div>
                            <p className="font-extrabold text-cocoa-950">{p.name}</p>
                            <p className="text-[11px] text-cocoa-400">{p.servingInfo ?? 'Standard'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-cocoa-800">
                        {categoryMap.get(p.categoryId) ?? p.categoryId}
                      </td>
                      <td className="px-4 py-3">
                        <DietaryBadge dietary={p.dietary} showLabel />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          value={p.price ?? ''}
                          placeholder="Price TBC"
                          aria-label={`Price for ${p.name}`}
                          onChange={(e) => {
                            const raw = e.target.value.trim()
                            if (!raw) return updateProduct(p.id, { price: null })
                            const n = Number(raw)
                            if (!Number.isNaN(n) && n >= 0) updateProduct(p.id, { price: Math.round(n) })
                          }}
                          className="w-24 rounded-lg border border-cocoa-200 bg-ivory-100 px-2.5 py-1.5 text-xs font-bold text-cocoa-950 outline-none focus:border-berry-500 focus:bg-white"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            toggleProductAvailability(p.id)
                            toast(`${p.name} marked ${p.available ? 'unavailable' : 'available'}`)
                          }}
                          className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                            p.available
                              ? 'bg-pistachio-50 text-pistachio-600'
                              : 'bg-ivory-200 text-cocoa-600'
                          }`}
                        >
                          {p.available ? 'Available' : 'Unavailable'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="inline-flex items-center gap-1 rounded-xl bg-ivory-200 px-2.5 py-1.5 text-xs font-bold text-cocoa-950 hover:bg-cocoa-950 hover:text-white"
                          >
                            <Edit3 className="size-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            aria-label={`Remove ${p.name}`}
                            className="grid size-8 place-items-center rounded-xl bg-berry-50 text-berry-700 hover:bg-berry-600 hover:text-white"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <article
              key={cat.id}
              className={`flex flex-col rounded-3xl bg-white p-4 shadow-soft ring-1 ring-cocoa-950/5 ${
                !cat.visible ? 'opacity-65' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <img src={cat.imageUrl} alt="" className="size-16 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <span className="rounded-full bg-ivory-200 px-2 py-0.5 text-[10px] font-bold text-cocoa-800">
                    {countByCat[cat.id] ?? 0} products
                  </span>
                  <h2 className="mt-1 truncate text-sm font-extrabold text-cocoa-950">{cat.name}</h2>
                  <p className="mt-0.5 line-clamp-2 text-xs text-cocoa-600">{cat.description}</p>
                </div>
              </div>

              <div className="mt-auto flex items-center gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => openEditCat(cat)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-ivory-200 px-3 py-1.5 text-xs font-bold text-cocoa-950 hover:bg-cocoa-950 hover:text-white"
                >
                  <Edit3 className="size-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleCategoryVisibility(cat.id)
                    toast(`${cat.name} ${cat.visible ? 'hidden' : 'visible'} on storefront`)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                    cat.visible ? 'bg-pistachio-50 text-pistachio-600' : 'bg-berry-50 text-berry-600'
                  }`}
                >
                  {cat.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                  {cat.visible ? 'Visible' : 'Hidden'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Product Add/Edit Modal */}
      <Modal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? `Edit: ${editingProduct.name}` : 'Add Menu Product'}
      >
        <form onSubmit={saveProduct} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-bold text-cocoa-800">
              Product Name *
              <input
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
              />
            </label>
            <label className="block text-xs font-bold text-cocoa-800">
              Category
              <select
                value={pCatId}
                onChange={(e) => setPCatId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-xs font-bold text-cocoa-800">
            Description
            <textarea
              rows={2}
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-xs font-bold text-cocoa-800">
              Price (₹, blank = TBC)
              <input
                type="number"
                min={0}
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                placeholder="Price TBC"
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
              />
            </label>
            <label className="block text-xs font-bold text-cocoa-800">
              Serving / Pack
              <input
                value={pServing}
                onChange={(e) => setPServing(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
              />
            </label>
            <label className="block text-xs font-bold text-cocoa-800">
              Dietary
              <select
                value={pDietary}
                onChange={(e) => setPDietary(e.target.value as DietaryType)}
                className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
              >
                <option value="veg">Veg</option>
                <option value="non-veg">Non-Veg</option>
              </select>
            </label>
          </div>

          <div className="space-y-2 rounded-2xl bg-white p-3 ring-1 ring-cocoa-200">
            <p className="text-xs font-bold text-cocoa-800">Product Image (Upload File or Paste URL)</p>
            <div className="flex flex-wrap items-center gap-3">
              <img src={pImageUrl} alt="" className="size-14 rounded-xl object-cover" />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-ivory-200 px-3 py-2 text-xs font-bold text-cocoa-950 hover:bg-cocoa-950 hover:text-white">
                <Upload className="size-3.5" /> Upload Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageFile(e, setPImageUrl)}
                />
              </label>
              <input
                value={pImageUrl}
                onChange={(e) => setPImageUrl(e.target.value)}
                placeholder="Or image URL..."
                className="min-w-48 flex-1 rounded-xl border border-cocoa-200 px-3 py-2 text-xs outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setProductModalOpen(false)}
              className="rounded-xl bg-ivory-200 px-4 py-2 text-xs font-bold text-cocoa-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-berry-500 px-5 py-2 text-xs font-extrabold text-white hover:bg-berry-600"
            >
              Save Product
            </button>
          </div>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCat ? `Edit: ${editingCat.name}` : 'Add Menu Category'}
      >
        <form onSubmit={saveCategory} className="space-y-4">
          <label className="block text-xs font-bold text-cocoa-800">
            Category Name *
            <input
              required
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
            />
          </label>
          <label className="block text-xs font-bold text-cocoa-800">
            Group
            <select
              value={cGroup}
              onChange={(e) => setCGroup(e.target.value as CategoryGroup)}
              className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
            >
              <option value="ice-creams">Ice Creams</option>
              <option value="desserts-drinks">Desserts &amp; Milkshakes</option>
              <option value="cafe-bakery">Café, Bakery &amp; Snacks</option>
            </select>
          </label>
          <label className="block text-xs font-bold text-cocoa-800">
            Description
            <textarea
              rows={2}
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-cocoa-200 bg-white px-3 py-2 text-sm outline-none focus:border-berry-500"
            />
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCatModalOpen(false)}
              className="rounded-xl bg-ivory-200 px-4 py-2 text-xs font-bold text-cocoa-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-berry-500 px-5 py-2 text-xs font-extrabold text-white"
            >
              Save Category
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Remove Product from Menu?"
        message={`Are you sure you want to remove "${deleteTarget?.name}" from the demo menu? You can restore it anytime via Reset Demo Data.`}
        confirmLabel="Remove Product"
        onConfirm={() => {
          if (deleteTarget) {
            removeProduct(deleteTarget.id)
            toast(`Removed "${deleteTarget.name}"`)
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
