import Hero from '../sections/Hero'
import LogoSlider from '../sections/LogoSlider'
import ThemeCollection from '../sections/ThemeCollection'
import ThemeShowcase from '../sections/ThemeShowcase'
import StoreSetup from '../sections/StoreSetup'
import Services from '../sections/Services'
import Mission from '../sections/Mission'
import RecentWorks from '../sections/RecentWorks'
import StoreShowcase from '../sections/StoreShowcase'
import SalesFeatures from '../sections/SalesFeatures'
import Testimonials from '../sections/Testimonials'
import VideoTestimonials from '../sections/VideoTestimonials'
import ContactBanner from '../sections/ContactBanner'
/** `texts`: getHome() in src/server/site.js. Client sections get theirs with useContent(). */
export default function Home({ texts, stores, reviews }) {
  return <main><Hero/><LogoSlider/><ThemeCollection reviews={reviews}/><ThemeShowcase copy={texts.whyUs}/><StoreSetup/><Services/><Mission/><RecentWorks copy={texts.portfolio}/><SalesFeatures/><StoreShowcase stores={stores} copy={texts.showcase}/><VideoTestimonials/><Testimonials/><ContactBanner/></main>
}
