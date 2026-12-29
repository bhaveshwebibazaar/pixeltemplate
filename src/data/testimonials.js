// Decorative portrait wall: free-licence photos from Unsplash (unsplash.com/license),
// served from Unsplash's image CDN, cropped around the face. These are NOT the reviewers.
const UNSPLASH = 'https://images.unsplash.com/photo-'
const crop = (id, w) => `${UNSPLASH}${id}?w=${w}&h=${Math.round(w * 1.25)}&fit=crop&crop=faces&auto=format&q=70`
export const WALL_PHOTOS = [
  '1573497019940-1c28c88b4f3e',
  '1507003211169-0a1dd7228f2d',
  '1560250097-0b93528c311a',
  '1573496359142-b8d87734a5a2',
  '1500648767791-00dcc994a43e',
  '1556157382-97eda2d62296',
  '1580894908361-967195033215',
  '1519085360753-af0119f7cbe7',
  '1494790108377-be9c29b29330',
  '1557862921-37829c790f19',
  '1573497019236-17f8177b81e8',
  '1472099645785-5658abf4ff4e',
  '1531123897727-8f129e1688ce',
].map((id) => ({
  src: crop(id, 200),
  srcSet: `${crop(id, 200)} 200w, ${crop(id, 400)} 400w`,
}))

/** One portrait per column for the top row, which hangs partly above the section edge. */
export const WALL_TOP_PHOTOS = [
  '1438761681033-6461ffad8d80',
  '1506794778202-cad84cf45f1d',
  '1544005313-94ddf0286df2',
  '1566492031773-4f4e44671857',
  '1548142813-c348350df52b',
  '1599566150163-29194dcaad36',
  '1580489944761-15a19d654956',
  '1607990281513-2c110a25bd8c',
  '1607746882042-944635dfe10e',
].map((id) => ({
  src: crop(id, 200),
  srcSet: `${crop(id, 200)} 200w, ${crop(id, 400)} 400w`,
}))
