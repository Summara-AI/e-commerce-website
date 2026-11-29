import { Alex_Brush } from "next/font/google";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/common/ButtonGroup";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { MediaImage } from "@/components/common/MediaImage";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SHOP_BREADCRUMB, SHOP_HERO } from "@/content/shop";
import { cn } from "@/lib/utils";

/**
 * Brittany substitute — signature script closest to the supplied lockup.
 * Swap to the licensed Brittany file via --font-brittany when supplied.
 */
const brittany = Alex_Brush({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-brittany",
  preload: true,
});

/**
 * Shop landing hero — "Authentic SCYNCARE" lockup beside the editorial banner.
 */
export function ShopLandingHero({ className }: { className?: string }) {
  return (
    <Section
      spacing="default"
      topSpacing="compact"
      aria-labelledby="shop-hero-heading"
      className={cn("relative overflow-hidden bg-page", brittany.variable, className)}
    >
      {/* Soft atmosphere under both panels */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
        data-shopify-setting="shop_hero_banner"
      >
        <div className="h-full w-full bg-[linear-gradient(165deg,var(--color-canvas)_0%,var(--color-blush)_55%,var(--color-pearl)_100%)]" />
      </div>

      <Container width="max" className="relative">
        <Breadcrumb items={[...SHOP_BREADCRUMB]} className="mb-4 tablet:mb-6" />

        <div className="grid gap-6 laptop:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] laptop:items-stretch laptop:gap-8">
          {/* Left — pink lockup panel */}
          <div
            className={cn(
              "relative flex min-h-[26rem] flex-col justify-between overflow-hidden rounded-card",
              "border border-border-subtle bg-pink-mist/70 px-5 py-8 tablet:min-h-[34rem] tablet:px-10 tablet:py-10 desktop:min-h-[40rem]",
            )}
          >
            <div className="relative min-h-[15rem] flex-1 tablet:min-h-[20rem]" aria-hidden="true">
              <span
                className="absolute left-[2%] top-[10%] -rotate-[13deg] whitespace-nowrap leading-none text-ink"
                style={{
                  fontFamily: "var(--font-brittany)",
                  fontSize: "clamp(4.5rem, 11.4vw, 10.25rem)",
                }}
              >
                Authentic
              </span>
              <span
                className="absolute left-[4%] top-[34%] h-px w-[82%] -rotate-[13deg] bg-ink"
                aria-hidden="true"
              />
              <span
                className="absolute left-[7%] top-[46%] -rotate-[12deg] whitespace-nowrap font-sans font-light uppercase text-ink"
                style={{
                  fontSize: "clamp(2rem, 6vw, 5.45rem)",
                  letterSpacing: "0.14em",
                }}
              >
                SCYNCARE
              </span>
            </div>

            <div className="relative z-[1]">
              <p className="text-overline font-medium uppercase tracking-[0.14em] text-power-pink">
                {SHOP_HERO.eyebrow}
              </p>
              <h1
                id="shop-hero-heading"
                className="mt-2 font-display text-h1 font-light italic tracking-[-0.02em] text-foreground"
              >
                {SHOP_HERO.title}
              </h1>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-foreground-secondary tablet:text-base">
                {SHOP_HERO.description}
              </p>
              <ButtonGroup className="mt-5" stackedOnMobile>
                <Button asChild size="lg">
                  <Link href={SHOP_HERO.primaryCta.href}>
                    {SHOP_HERO.primaryCta.label}
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href={SHOP_HERO.secondaryCta.href}>
                    {SHOP_HERO.secondaryCta.label}
                  </Link>
                </Button>
              </ButtonGroup>
            </div>
          </div>

          {/* Right — editorial product banner */}
          <div
            className="relative min-h-[22rem] overflow-hidden rounded-card border border-border-subtle bg-pearl tablet:min-h-[34rem] desktop:min-h-[40rem]"
            role="img"
            aria-label="Shop landing editorial banner — curated collection atmosphere"
            data-image-spec="shop-hero-banner"
          >
            <MediaImage
              alt="Curated collection atmosphere — authentic Korean skincare editorial"
              fill
              sizes="(max-width: 1023px) 90vw, 45vw"
              src="/media/products/collections.shopall. main pic.png"
              className="object-cover"
            />
          </div>
        </div>

        <nav
          aria-label="Popular shopping paths"
          className="mt-10 border-t border-border-subtle pt-7 tablet:mt-12"
        >
          <p className="text-caption font-medium uppercase tracking-[0.12em] text-foreground-muted">
            Start here
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-1 gap-y-2">
            {SHOP_HERO.categoryOverview.map((item, index) => (
              <li key={item.id} className="inline-flex items-center">
                {index > 0 ? (
                  <span className="mx-2 text-foreground-muted/50" aria-hidden="true">
                    ·
                  </span>
                ) : null}
                <Link
                  href={item.href}
                  className="text-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-power-pink hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </Section>
  );
}
