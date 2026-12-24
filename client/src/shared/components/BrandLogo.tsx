import Image from 'next/image';

interface BrandLogoProps {
  text?: string;
  className?: string;
  iconClassName?: string;
  imageClassName?: string;
  textClassName?: string;
}

export function BrandLogo({
  text = 'Technically',
  className = '',
  iconClassName = '',
  imageClassName = '',
  textClassName = '',
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span
        className={`w-9 h-9 flex items-center justify-center shrink-0 ${iconClassName}`}
      >
        <Image
          src="/icon.svg"
          alt=""
          width={64}
          height={64}
          className={`w-3/4 h-3/4 object-contain ${imageClassName}`}
        />
      </span>
      {text && (
        <span
          className={`font-headline-sm text-headline-sm text-foreground tracking-tight ${textClassName}`}
        >
          {text}
        </span>
      )}
    </span>
  );
}
