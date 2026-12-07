/**
 * Centralized illustrative catalog images mapped to local files in /public/images/catalog.
 * All photos are generic stock photography from Unsplash (Unsplash License) — NOT official
 * Max Ice Cream product photographs. Replace any `imageUrl` in `src/data/*` or via the
 * Management Dashboard when official photography is supplied.
 */
const base = '/images/catalog'

export const catalogImages = {
  heroDesserts: `${base}/hero-desserts.jpg`,
  regularIceCream: `${base}/regular-ice-cream.jpg`,
  vanillaIceCream: `${base}/vanilla-ice-cream.jpg`,
  chocolateIceCream: `${base}/chocolate-ice-cream.jpg`,
  strawberryIceCream: `${base}/strawberry-ice-cream.jpg`,
  mangoIceCream: `${base}/mango-ice-cream.jpg`,
  butterscotchIceCream: `${base}/butterscotch-ice-cream.jpg`,
  premiumIceCream: `${base}/premium-ice-cream.jpg`,
  naturalFruitIceCream: `${base}/natural-fruit-ice-cream.jpg`,
  iceCreamSandwich: `${base}/ice-cream-sandwich.jpg`,
  specialTreat: `${base}/special-treat.jpg`,
  kulfiStick: `${base}/kulfi-stick.jpg`,
  sundae: `${base}/sundae.jpg`,
  cone: `${base}/cone.jpg`,
  milkshake: `${base}/milkshake.jpg`,
  chocoShake: `${base}/choco-shake.jpg`,
  sandwich: `${base}/sandwich.jpg`,
  burger: `${base}/burger.jpg`,
  pizza: `${base}/pizza.jpg`,
  pastry: `${base}/pastry.jpg`,
  chickenSnacks: `${base}/chicken-snacks.jpg`,
} as const

export const IMAGE_DISCLAIMER =
  'Product and category images are illustrative stock photographs (Unsplash) and are not official Max Ice Cream photographs.'
