/**
 * "All Boost Sales Features" — conversion features shipped with Pixel Template themes.
 * `wide` cards span two columns on desktop.
 */

// Product photos from the Koto theme demo store (Shopify CDN, resized on the fly)
const CDN = 'https://cdn.shopify.com/s/files/1/0662/9425/1720/files/'
const photo = (file) => ({
  src: `${CDN}${file}.webp?width=240`,
  srcSet: `${CDN}${file}.webp?width=240 240w, ${CDN}${file}.webp?width=480 480w`,
})

export const PRODUCTS = {
  peachSweat: { name: 'Oversized Sweatshirt', price: '$42', ...photo('6_3620ed7e-09d8-4c3d-a3f7-3b114cffbb3c') },
  printSweat: { name: 'Printed Pullover', price: '$48', ...photo('4_49196700-f66b-409b-9aa0-d12ccf2b5f68') },
  blackSweat: { name: 'Long Sleeve Sweatshirt', price: '$39', ...photo('3_0da0d1a2-d4d5-4372-9ad5-98991d530a04') },
  denimJacket: { name: 'Denim Jacket', price: '$65', ...photo('1_f5018f71-2321-491e-b25e-41ce598a86f0') },
  utilityJacket: { name: 'Utility Jacket', price: '$72', ...photo('1_0bfd46c3-f645-41eb-9a65-d6dab5e4d42e') },
  floralDress: { name: 'A-Line Dress', price: '$58', ...photo('6_7a9171f5-c28b-4eeb-8fc8-d2e7f52b7839') },
  midiDress: { name: 'Longline Midi Dress', price: '$54', ...photo('10_7fe904a2-c7e2-4f4b-a262-0208f596790f') },
  denimSkirt: { name: 'Denim Mini Skirt', price: '$32', ...photo('1_aa242c3e-4ac9-4d9f-81ce-e383ba80000c') },
  jeans: { name: 'Regular Fit Jeans', price: '$45', ...photo('6_0f3a9923-2381-4106-9e4d-81878d6b8a96') },
  linenShorts: { name: 'Linen Shorts', price: '$29', ...photo('1_aebb26e3-8324-42cb-8215-b3c96e1fc924') },
  blazer: { name: 'Grey Wool Blazer', price: '$89', ...photo('4_afc6e557-27e3-4583-a39b-30213d5e40f9') },
  jumper: { name: 'Cable Knit Jumper', price: '$49', ...photo('5_a1ee5ca3-2c97-4f62-9d32-15cf60f4ad14') },
  sweatShorts: { name: 'Sweat Shorts', price: '$27', ...photo('2_5ea73538-988c-4e75-8c55-1d6ef3dc78c4') },
  leatherCoat: { name: 'Leather Coat', price: '$120', ...photo('5_a686841b-efae-49b8-b5ba-3de3c1f7e2b4') },
  leopardDress: { name: 'Animal Print Dress', price: '$62', ...photo('5_6f29d7d7-0c66-4a61-a757-2ab00a756755') },
  hoodie: { name: 'Printed Hoodie', price: '$52', ...photo('4_917eb0f4-1cec-4afa-84b1-26f8cc619fca') },
}
