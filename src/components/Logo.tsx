import Image from "next/image";

/**
 * Official Bibi's Pizza logo (cropped from /public/logo_bibi-pizza.jpeg).
 *  - "wordmark": Bibi's Pizza + "pizza cu suflet pentru toți"
 *  - "banner":   full artwork with the chef
 */
export default function Logo({
  variant = "wordmark",
  className = "",
  priority = false,
}: {
  variant?: "wordmark" | "banner";
  className?: string;
  priority?: boolean;
}) {
  if (variant === "banner") {
    return (
      <Image
        src="/brand/banner.webp"
        alt="Bibi's Pizza: pizza cu suflet pentru toți"
        width={1080}
        height={408}
        priority={priority}
        className={`h-auto w-full rounded-[1.5rem] ${className}`}
      />
    );
  }
  return (
    <Image
      src="/brand/logo-wordmark.webp"
      alt="Bibi's Pizza"
      width={600}
      height={404}
      priority={priority}
      sizes="(max-width: 768px) 120px, 160px"
      className={`h-auto rounded-xl shadow-[0_0_0_1px_oklch(0.95_0.03_85/0.08)] ${className}`}
    />
  );
}
