// OSCAR brand: the emblem (a crisp vector trace of the original logo, so it
// stays sharp at any size) next to the wordmark.
export function LogoMark({ className = "h-9 w-9", white = false }: { className?: string; white?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={white ? "/logo-mark-white.svg" : "/logo-mark.svg"}
      alt=""
      width={206}
      height={206}
      className={`${className} select-none object-contain`}
    />
  );
}

export function Logo({ size = "md" }: { size?: "sm" | "md" }) {
  const small = size === "sm";
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap leading-none">
      <LogoMark className={small ? "h-8 w-8" : "h-10 w-10"} />
      <span className="flex flex-col gap-1">
        <span className={`font-brand font-extrabold uppercase tracking-[-0.01em] text-ink ${small ? "text-base" : "text-xl"}`}>
          Oscar
        </span>
        <span className="font-brand text-[8.5px] font-semibold uppercase tracking-[0.32em] text-violet-soft">Gaming Images</span>
      </span>
    </span>
  );
}
