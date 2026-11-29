// Background of the home hero: tilted columns of real skin cards from the shop
// slowly scrolling behind the emblem, toned down and faded out towards the
// text so it stays readable.
export function HeroBackdrop({ images }: { images: string[] }) {
  const columns = 4;
  const cols = Array.from({ length: columns }, (_, c) => images.filter((_, i) => i % columns === c));
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">

      {images.length >= columns ? (
        <div className="hero-mosaic absolute inset-x-0 top-0 h-[30rem] md:inset-y-0 md:left-auto md:h-auto md:w-[56%] lg:w-[60%]">
          <div className="absolute left-1/2 top-1/2 flex h-[170%] w-[120%] -translate-x-1/2 -translate-y-1/2 -rotate-12 justify-center gap-3 sm:gap-4">
            {cols.map((list, c) => (
              <div key={c} className="w-24 shrink-0 overflow-hidden sm:w-32 lg:w-36">
                {/* Each column holds its cards twice so the scroll loops without a jump. */}
                <div className={`flex flex-col gap-3 sm:gap-4 motion-reduce:animate-none ${c % 2 ? "animate-scroll-down" : "animate-scroll-up"}`}>
                  {[...list, ...list].map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={i}
                      src={src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="aspect-[5/7] w-full rounded-xl object-cover"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
          {/* Tint the art toward the page colour so the emblem stands out */}
          <div className="absolute inset-0 bg-bg/65" />
        </div>
      ) : null}
    </div>
  );
}
