import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Add className="reveal" to elements you want to animate.
export default function useScrollAnimation() {
  useEffect(() => {
    const elements = gsap.utils.toArray('.reveal')
    const animations = elements.map((element) => gsap.fromTo(element,
      { y: 36, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 85%', once: true } },
    ))
    return () => animations.forEach((animation) => animation.scrollTrigger?.kill())
  }, [])
}
