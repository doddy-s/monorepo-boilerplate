import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'
import LogoLight from '/logo-light.png'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel'
import { cn } from '@/lib/utils'
import { useEffect, useState } from 'react'
import Autoplay from 'embla-carousel-autoplay'
import { getOrFetchAuthInfo } from '@/utils/get-or-fetch-auth-info.util'

const carouselImages = [
  '/highlight-1.jpg',
  '/highlight-2.jpg',
  '/highlight-3.jpg',
  '/highlight-4.jpg',
]

export const Route = createFileRoute('/(auth)')({
  component: RouteComponent,
  beforeLoad: async () => {
    const authInfo = await getOrFetchAuthInfo()
    if (authInfo) {
      throw redirect({
        to: '/dashboard',
      })
    }
  },
})

function RouteComponent() {
  const [carouselApi, setCarouselApi] = useState<CarouselApi>()
  const [currentCarouselIndex, setCurrentCarouselIndex] = useState(0)
  const [imageCount, setImageCount] = useState(0)

  useEffect(() => {
    if (!carouselApi) return

    setImageCount(carouselApi.scrollSnapList().length)
    setCurrentCarouselIndex(carouselApi.selectedScrollSnap())

    carouselApi.on('select', () => {
      setCurrentCarouselIndex(carouselApi.selectedScrollSnap())
    })
  }, [carouselApi])

  return (
    <div className="relative min-h-svh lg:grid lg:grid-cols-2">
      <div className="bg-muted relative hidden lg:block">
        <Carousel
          opts={{
            loop: true,
          }}
          plugins={[
            Autoplay({
              delay: 4000,
              stopOnInteraction: false,
              stopOnMouseEnter: true,
            }),
          ]}
          setApi={setCarouselApi}
          className="h-full w-full"
        >
          <CarouselContent className="h-screen">
            {carouselImages.map((image, index) => (
              <CarouselItem key={index} className="h-full">
                <img
                  src={image}
                  alt={`Slide ${index + 1}`}
                  className="h-full w-full object-cover brightness-50"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        {/* Dots Indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2">
          {Array.from({ length: imageCount }).map((_, index) => (
            <button
              key={index}
              className={cn(
                'h-2 w-2 rounded-full transition-all',
                currentCarouselIndex === index ? 'bg-white w-8' : 'bg-white/50',
              )}
              onClick={() => carouselApi?.scrollTo(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Logo top left */}
        <div className="absolute top-4 left-4 z-10">
          <img
            src={LogoLight}
            alt="logo-light"
            className="w-20 h-auto object-contain"
          />
        </div>
        {/* Text bottom left */}
        <div className="absolute bottom-8 left-4 z-10 text-white">
          <h2 className="text-4xl font-bold">ERP</h2>
          <p className="text-4xl font-bold">MONOLIT MONOREPO</p>
          <p className="text-sm mt-2 opacity-75">
            Version {import.meta.env.VITE_VERSION}
          </p>
        </div>
      </div>
      <div className="absolute inset-0 lg:hidden overflow-hidden">
        <Carousel
          opts={{
            loop: true,
          }}
          plugins={[
            Autoplay({
              delay: 4000,
              stopOnInteraction: false,
              stopOnMouseEnter: true,
            }),
          ]}
          className="h-full w-full"
        >
          <CarouselContent className="h-svh lg:h-screen">
            {carouselImages.map((image, index) => (
              <CarouselItem key={index} className="h-full">
                <img
                  src={image}
                  alt={`Slide ${index + 1}`}
                  className="h-full w-full object-cover brightness-50"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        {/* Logo top left mobile */}
        <div className="absolute top-4 left-4 z-10">
          <img
            src={LogoLight}
            alt="logo-light"
            className="w-16 h-auto object-contain"
          />
        </div>
        {/* Text bottom left mobile */}
        <div className="absolute bottom-8 left-4 z-10 text-white">
          <h2 className="text-2xl font-bold">ERP</h2>
          <p className="text-2xl font-bold">MONOLIT MONOREPO</p>
          <p className="text-xs mt-2 opacity-75">
            Version {import.meta.env.VITE_VERSION}
          </p>
        </div>
      </div>
      <div className="relative flex flex-col gap-4 p-6 md:p-10 w-screen h-screen lg:h-auto lg:w-auto">
        <div className="flex flex-col flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <Outlet />
          </div>
          <div></div>
        </div>
      </div>
    </div>
  )
}
