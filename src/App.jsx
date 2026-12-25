import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AnnouncementBar from './components/AnnouncementBar'
import CartDrawer from './components/CartDrawer'
import Catalog from './components/Catalog'
import CategoryTiles from './components/CategoryTiles'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import ModelFinder from './components/ModelFinder'
import ModelSheet from './components/ModelSheet'
import Offers from './components/Offers'
import ProductModal from './components/ProductModal'
import Reviews from './components/Reviews'
import SearchOverlay from './components/SearchOverlay'
import Toast from './components/Toast'
import TrustRow from './components/TrustRow'
import {
  CATEGORIES,
  MODEL_BY_ID,
  PRODUCTS,
  PRODUCT_BY_ID,
  inCategory,
  modelName,
  productFitsModel,
} from './data/catalog'
import useHideOnScroll from './hooks/useHideOnScroll'
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, inr } from './lib/format'

const LS_PHONE = 'casened.phone'
const LS_CART = 'casened.cart'

const COUPONS = {
  CASENEW10: { code: 'CASENEW10', pct: 10, cap: 300, min: 799 },
}

const ADDON_ID = 'magsafe-ring-grip'
const BUNDLES = PRODUCTS.filter((p) => p.category === 'bundles')

function readStored(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function sortProducts(list, sort) {
  const sorted = [...list]
  switch (sort) {
    case 'newest':
      return sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.rank - b.rank)
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price || a.rank - b.rank)
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price || a.rank - b.rank)
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
    case 'bestselling':
    default:
      return sorted.sort((a, b) => a.rank - b.rank)
  }
}

export default function App() {
  const [announcementOpen, setAnnouncementOpen] = useState(true)

  // Remembered phone (localStorage) — preselects models everywhere.
  const [rememberedId, setRememberedId] = useState(() => {
    const stored = readStored(LS_PHONE, null)
    return stored && MODEL_BY_ID[stored] ? stored : null
  })

  // Bag (localStorage): [{ key, productId, modelId, colorName, qty }]
  const [cart, setCart] = useState(() => {
    const stored = readStored(LS_CART, [])
    if (!Array.isArray(stored)) return []
    return stored
      .filter((item) => item && PRODUCT_BY_ID[item.productId] && item.qty > 0)
      .map((item) => ({
        key: `${item.productId}|${item.modelId ?? 'universal'}|${item.colorName ?? ''}`,
        productId: item.productId,
        modelId: item.modelId && MODEL_BY_ID[item.modelId] ? item.modelId : null,
        colorName: item.colorName ?? '',
        qty: Math.min(10, Math.max(1, Math.round(item.qty))),
      }))
  })

  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('bestselling')

  const [searchOpen, setSearchOpen] = useState(false)
  const [sheetProduct, setSheetProduct] = useState(null)
  const [modalProduct, setModalProduct] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [cartStage, setCartStage] = useState('bag')
  const [coupon, setCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [toast, setToast] = useState(null)

  const toastTimer = useRef(null)
  const headerHidden = useHideOnScroll(140)

  const showToast = useCallback((text) => {
    setToast({ id: Date.now(), text })
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2800)
  }, [])

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    },
    []
  )

  // Persist the remembered phone and the bag.
  useEffect(() => {
    try {
      window.localStorage.setItem(LS_PHONE, JSON.stringify(rememberedId))
    } catch {
      /* storage unavailable — the demo still works in memory */
    }
  }, [rememberedId])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        LS_CART,
        JSON.stringify(cart.map(({ productId, modelId, colorName, qty }) => ({ productId, modelId, colorName, qty })))
      )
    } catch {
      /* storage unavailable — the demo still works in memory */
    }
  }, [cart])

  const anyOverlay = searchOpen || Boolean(sheetProduct) || Boolean(modalProduct) || cartOpen

  // Lock page scroll while a sheet, dialog or drawer is open.
  useEffect(() => {
    if (!anyOverlay) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [anyOverlay])

  // Escape closes the topmost overlay.
  useEffect(() => {
    if (!anyOverlay) return undefined
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      if (sheetProduct) setSheetProduct(null)
      else if (searchOpen) setSearchOpen(false)
      else if (cartOpen) {
        setCartOpen(false)
        setCartStage('bag')
      } else if (modalProduct) setModalProduct(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [anyOverlay, sheetProduct, searchOpen, cartOpen, modalProduct])

  const remembered = rememberedId ? MODEL_BY_ID[rememberedId] : null

  const items = useMemo(
    () => cart.map((item) => ({ ...item, product: PRODUCT_BY_ID[item.productId] })),
    [cart]
  )
  const cartCount = items.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0)
  const couponDef = coupon ? COUPONS[coupon.code] : null
  const discount = couponDef && subtotal >= couponDef.min ? Math.min(couponDef.cap, Math.round((subtotal * couponDef.pct) / 100)) : 0
  const effectiveSubtotal = subtotal - discount
  const shipping = items.length === 0 ? 0 : effectiveSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = effectiveSubtotal + shipping

  const categoryCounts = useMemo(
    () => Object.fromEntries(CATEGORIES.map((cat) => [cat.id, PRODUCTS.filter((p) => inCategory(p, cat.id)).length])),
    []
  )

  const scopedProducts = useMemo(
    () => (remembered ? PRODUCTS.filter((p) => productFitsModel(p, remembered.id)) : PRODUCTS),
    [remembered]
  )

  const catalogProducts = useMemo(
    () => sortProducts(scopedProducts.filter((p) => inCategory(p, category)), sort),
    [scopedProducts, category, sort]
  )

  const addonProduct =
    cart.length > 0 && !cart.some((item) => item.productId === ADDON_ID) ? PRODUCT_BY_ID[ADDON_ID] : null

  const scrollToId = (id) => {
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  // ── Model selection (finder, search, header chip, model bar) ──────────────
  function selectModel(modelId) {
    if (!MODEL_BY_ID[modelId]) return
    setRememberedId(modelId)
    setCategory('all')
    setSearchOpen(false)
    showToast(`Saved — showing what fits the ${modelName(modelId)}`)
    scrollToId('shop')
  }

  function openModelFinder() {
    scrollToId('finder')
    window.setTimeout(() => document.getElementById('brand-select')?.focus({ preventScroll: true }), 450)
  }

  function handleCategorySelect(catId) {
    setCategory(catId)
    scrollToId('shop')
  }

  function handleShopCases() {
    setCategory('cases')
    scrollToId('shop')
  }

  // ── Bag ──────────────────────────────────────────────────────────────────
  const addItem = useCallback((product, { modelId, colorName, qty }) => {
    const key = `${product.id}|${modelId ?? 'universal'}|${colorName ?? ''}`
    setCart((previous) => {
      const found = previous.find((item) => item.key === key)
      if (found) {
        return previous.map((item) =>
          item.key === key ? { ...item, qty: Math.min(10, item.qty + qty) } : item
        )
      }
      return [...previous, { key, productId: product.id, modelId: modelId ?? null, colorName: colorName ?? '', qty }]
    })
  }, [])

  function openBag() {
    setCartStage('bag')
    setCartOpen(true)
  }

  function closeBag() {
    setCartOpen(false)
    setCartStage('bag')
  }

  function handleQuickAdd(product) {
    if (rememberedId && productFitsModel(product, rememberedId)) {
      addItem(product, { modelId: rememberedId, colorName: product.colors[0]?.name ?? '', qty: 1 })
      openBag()
      showToast(`Added — ${modelName(rememberedId)}`)
      return
    }
    // No remembered phone, or it does not fit this product: pick a model first.
    setSheetProduct(product)
  }

  function handleSheetConfirm({ product, modelId }) {
    addItem(product, { modelId, colorName: product.colors[0]?.name ?? '', qty: 1 })
    if (!rememberedId) setRememberedId(modelId)
    setSheetProduct(null)
    openBag()
    showToast(`Added — ${modelName(modelId)}`)
  }

  function handleModalAdd({ product, modelId, colorName, qty, buyNow }) {
    addItem(product, { modelId, colorName, qty })
    if (!rememberedId) setRememberedId(modelId)
    setModalProduct(null)
    setCartStage(buyNow ? 'checkout' : 'bag')
    setCartOpen(true)
    showToast(`Added — ${modelName(modelId)}`)
  }

  function updateQty(key, next) {
    setCart((previous) =>
      previous.map((item) => (item.key === key ? { ...item, qty: Math.max(1, Math.min(10, next)) } : item))
    )
  }

  function removeItem(key) {
    setCart((previous) => previous.filter((item) => item.key !== key))
    showToast('Removed from bag')
  }

  function handleAddAddon(product) {
    addItem(product, { modelId: null, colorName: product.colors[0]?.name ?? '', qty: 1 })
    showToast('Add-on added — MagSafe Ring Grip')
  }

  function applyCoupon(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase()
    const def = COUPONS[code]
    if (!def) {
      setCouponError('That code isn’t valid.')
      return { ok: false }
    }
    if (subtotal < def.min) {
      setCouponError(`Add ${inr(def.min - subtotal)} more to use this code.`)
      return { ok: false }
    }
    setCouponError('')
    setCoupon({ code })
    showToast(`${code} applied — 10% off, up to ${inr(def.cap)}`)
    return { ok: true }
  }

  function handleFindCase() {
    closeBag()
    openModelFinder()
  }

  // ── Search ──────────────────────────────────────────────────────────────
  function handlePickProduct(product) {
    setSearchOpen(false)
    setModalProduct(product)
  }

  function handlePickPage(href) {
    setSearchOpen(false)
    const id = href.replace('#', '')
    window.setTimeout(() => scrollToId(id), 80)
  }

  function handleFooterInfo(label) {
    showToast(`Concept Demo — the “${label}” page isn’t part of this showcase.`)
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      {announcementOpen && <AnnouncementBar onDismiss={() => setAnnouncementOpen(false)} />}

      <Header
        hidden={headerHidden && !anyOverlay}
        rememberedModel={remembered}
        cartCount={cartCount}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={openBag}
        onAccount={() => showToast('Account — demo only. One-time-code sign-in is planned for Phase 2.')}
        onPhoneChip={openModelFinder}
      />

      <main>
        <Hero onShopCases={handleShopCases} />

        <ModelFinder selectedModel={remembered} onSelectModel={selectModel} />

        <CategoryTiles active={category} counts={categoryCounts} onSelect={handleCategorySelect} />

        <Catalog
          products={catalogProducts}
          totalCount={scopedProducts.length}
          model={remembered}
          category={category}
          sort={sort}
          onCategory={setCategory}
          onSort={setSort}
          onOpenProduct={setModalProduct}
          onQuickAdd={handleQuickAdd}
          onChangeModel={openModelFinder}
        />

        <Offers
          bundles={BUNDLES}
          onOpenProduct={setModalProduct}
          onQuickAdd={handleQuickAdd}
          onShopBundles={() => handleCategorySelect('bundles')}
        />

        <TrustRow />

        <Reviews />
      </main>

      <Footer onSelectCategory={handleCategorySelect} onInfo={handleFooterInfo} />

      {searchOpen && (
        <SearchOverlay
          onClose={() => setSearchOpen(false)}
          onPickModel={selectModel}
          onPickProduct={handlePickProduct}
          onPickPage={handlePickPage}
        />
      )}

      {modalProduct && (
        <ProductModal
          key={modalProduct.id}
          product={modalProduct}
          rememberedModelId={rememberedId}
          onClose={() => setModalProduct(null)}
          onAddToBag={handleModalAdd}
        />
      )}

      {sheetProduct && (
        <ModelSheet
          key={sheetProduct.id}
          product={sheetProduct}
          rememberedModelId={rememberedId}
          onClose={() => setSheetProduct(null)}
          onConfirm={handleSheetConfirm}
        />
      )}

      {cartOpen && (
        <CartDrawer
          stage={cartStage}
          setStage={setCartStage}
          items={items}
          subtotal={subtotal}
          discount={discount}
          shipping={shipping}
          total={total}
          effectiveSubtotal={effectiveSubtotal}
          coupon={coupon}
          couponError={couponError}
          onApplyCoupon={applyCoupon}
          onRemoveCoupon={() => {
            setCoupon(null)
            setCouponError('')
          }}
          onQty={updateQty}
          onRemove={removeItem}
          addonProduct={addonProduct}
          onAddAddon={handleAddAddon}
          onClose={closeBag}
          onFindCase={handleFindCase}
        />
      )}

      <Toast toast={toast} />
    </div>
  )
}
