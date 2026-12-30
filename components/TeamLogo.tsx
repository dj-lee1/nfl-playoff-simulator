interface TeamLogoProps {
  abbr: string;
  size?: number;
  className?: string;
}

export function TeamLogo({ abbr, size = 28, className = "" }: TeamLogoProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/logos/${abbr}.png`}
        alt=""
        width={size}
        height={size}
        className="h-full w-full object-contain dark:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/logos-dark/${abbr}.png`}
        alt=""
        width={size}
        height={size}
        className="hidden h-full w-full object-contain dark:block"
      />
    </span>
  );
}
