import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { cn } from '@/utils/cn';

const CDN = 'https://cdn.dummyjson.com/product-images';

const SLIDES = [
  {
    id: 'welcome',
    eyebrow: 'Welcome to SpyCoders',
    title: 'Discover. Shop. Enjoy.',
    text: ['Find the best products at the best prices.', 'Fast delivery. Easy returns.'],
    cta: { label: 'Shop Now', to: '/shop' },
    images: [
      `${CDN}/mobile-accessories/apple-airpods-max-silver/1.webp`,
      `${CDN}/mobile-accessories/apple-watch-series-4-gold/1.webp`,
      `${CDN}/smartphones/iphone-13-pro/1.webp`,
    ],
    background: 'from-brand-50 via-sky-50 to-indigo-100 dark:from-slate-900 dark:via-slate-900 dark:to-brand-800/40',
  },
  {
    id: 'deals',
    eyebrow: 'Limited-time deals',
    title: 'Step up your style.',
    text: ['Sneakers, bags and more with up to 20% off.', 'New deals added every week.'],
    cta: { label: 'View Deals', to: '/deals' },
    images: [
      `${CDN}/mens-shoes/nike-air-jordan-1-red-and-black/1.webp`,
      `${CDN}/womens-bags/white-faux-leather-backpack/1.webp`,
      `${CDN}/mens-shoes/puma-future-rider-trainers/1.webp`,
    ],
    background: 'from-rose-50 via-orange-50 to-amber-100 dark:from-slate-900 dark:via-slate-900 dark:to-rose-900/30',
  },
  {
    id: 'home',
    eyebrow: 'New arrivals',
    title: 'Make your home yours.',
    text: ['Comfortable furniture and thoughtful decor.', 'Free shipping on orders over $50.'],
    cta: { label: 'Explore New Arrivals', to: '/new-arrivals' },
    images: [
      `${CDN}/furniture/annibale-colombo-sofa/1.webp`,
      `${CDN}/home-decoration/table-lamp/1.webp`,
      `${CDN}/home-decoration/plant-pot/1.webp`,
    ],
    background: 'from-emerald-50 via-teal-50 to-cyan-100 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-900/30',
  },
];

const AUTOPLAY_MS = 5000;

/**
 * Promotional hero carousel.
 * [Topic 7]  activeIndex is state; setActiveIndex(prev => …) is a FUNCTIONAL update because
 *            the next value depends on the previous one.
 * [Topic 12] setInterval in an effect + clearInterval in the cleanup. Without cleanup,
 *            every re-mount would add another interval (watch it in StrictMode!).
 * [Topic 16] isPausedRef: a mutable flag the interval reads. Hovering changes it WITHOUT
 *            causing a re-render (useState would re-render on every mouse enter/leave).
 */
export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const isPausedRef = useRef(false);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (!isPausedRef.current) setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(intervalId);
  }, []);

  const goTo = (index) => setActiveIndex((index + SLIDES.length) % SLIDES.length);
  const pause = () => (isPausedRef.current = true);
  const resume = () => (isPausedRef.current = false);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Promotions"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
      className="group relative overflow-hidden rounded-xl"
    >
      <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${activeIndex * 100}%)` }}>
        {SLIDES.map((slide, index) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${SLIDES.length}`}
            aria-hidden={index !== activeIndex}
            inert={index !== activeIndex}
            className={cn('grid w-full shrink-0 items-center bg-gradient-to-r px-6 py-8 sm:grid-cols-2 sm:px-10 md:min-h-72', slide.background)}
          >
            <div>
              <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase dark:text-brand-500">{slide.eyebrow}</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">{slide.title}</h1>
              <p className="mt-3 text-sm text-slate-600 sm:text-base dark:text-slate-300">
                {slide.text[0]}
                <br />
                {slide.text[1]}
              </p>
              <Button to={slide.cta.to} size="lg" className="mt-6">
                {slide.cta.label}
              </Button>
            </div>
            <div className="relative mt-6 hidden h-56 sm:mt-0 sm:block" aria-hidden="true">
              <img src={slide.images[0]} alt="" className="absolute top-2 left-0 h-44 w-44 object-contain drop-shadow-xl lg:h-52 lg:w-52" />
              <img src={slide.images[1]} alt="" className="absolute bottom-0 left-1/3 h-36 w-36 object-contain drop-shadow-xl lg:h-40 lg:w-40" />
              <img src={slide.images[2]} alt="" className="absolute top-0 right-0 h-52 w-40 object-contain drop-shadow-xl lg:h-56" />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => goTo(activeIndex - 1)}
        className="absolute top-1/2 left-2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-slate-700 opacity-0 shadow transition group-hover:opacity-100 focus-visible:opacity-100 dark:bg-slate-800/80 dark:text-slate-200"
        aria-label="Previous slide"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        type="button"
        onClick={() => goTo(activeIndex + 1)}
        className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-slate-700 opacity-0 shadow transition group-hover:opacity-100 focus-visible:opacity-100 dark:bg-slate-800/80 dark:text-slate-200"
        aria-label="Next slide"
      >
        <ChevronRight className="size-5" />
      </button>

      <div className="absolute right-6 bottom-4 flex gap-2">
        {SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === activeIndex}
            className={cn('h-2 rounded-full transition-all', index === activeIndex ? 'w-6 bg-brand-700' : 'w-2 bg-slate-300 hover:bg-slate-400')}
          />
        ))}
      </div>
    </section>
  );
}
