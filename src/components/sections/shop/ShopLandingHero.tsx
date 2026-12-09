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
 * Shop landing hero — "Authentic SCYNCARE" lockup beside the editorial banner.
 */
export function ShopLandingHero({ className }: { className?: string }) {
  return (
    <Section
      spacing="default"
      topSpacing="compact"
      aria-labelledby="shop-hero-heading"
      className={cn("relative overflow-hidden bg-page", className)}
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
              "border border-border-subtle bg-[#fff6f9] px-5 py-8 tablet:min-h-[34rem] tablet:px-10 tablet:py-10 desktop:min-h-[40rem]",
            )}
          >
            {/* Supplied artwork — exact Brittany (164) / ALTA (87.2) lockup */}
            <div className="relative min-h-[18rem] flex-1 tablet:min-h-[24rem] desktop:min-h-[28rem]">
              <MediaImage
                src="/media/brand/authentic syncare.jpeg"
                alt="Authentic SCYNCARE"
                fill
                priority
                sizes="(max-width: 1023px) 90vw, 45vw"
                spec="shop-hero-lockup"
                className="object-contain"
              />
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
          className="mt-14 border-t border-border-subtle pb-8 pt-10 tablet:mt-16 tablet:pb-12"
        >
          <p className="text-caption font-medium uppercase tracking-[0.12em] text-foreground-muted">
            Start here
          </p>
          <ul className="mt-10 flex flex-wrap gap-x-2 gap-y-3 tablet:mt-12">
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
