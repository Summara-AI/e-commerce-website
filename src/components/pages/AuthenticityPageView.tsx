import Link from "next/link";
import { Breadcrumb } from "@/components/common/Breadcrumb";
import { CtaBlock } from "@/components/common/CtaBlock";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { AUTHENTICITY_PAGE } from "@/content/authenticity";

export function AuthenticityPageView() {
  const { pillars, science, closing } = AUTHENTICITY_PAGE;

  return (
    <div data-shopify-section="authenticity-page">
      <Section spacing="default" className="bg-page" aria-labelledby="auth-heading">
        <Container width="content">
          <Breadcrumb
            items={[
              { label: "Our Story", href: "/pages/our-story" },
              { label: "Authenticity" },
            ]}
            className="mb-8 flex justify-center"
          />
          <SectionHeading
            id="auth-heading"
            as="h1"
            align="center"
            eyebrow={AUTHENTICITY_PAGE.eyebrow}
            title={AUTHENTICITY_PAGE.title}
            description={AUTHENTICITY_PAGE.description}
          />
          <p className="mx-auto mt-6 max-w-2xl text-center font-display text-xl font-light italic text-foreground">
            {AUTHENTICITY_PAGE.heroLead}
          </p>
        </Container>
      </Section>

      <Section spacing="lux" className="bg-blush" aria-labelledby="auth-pillars-heading">
        <Container width="content">
          <div className="mx-auto max-w-3xl text-center">
            <SectionHeading
              id="auth-pillars-heading"
              align="center"
              eyebrow="How we protect you"
              title="Verification at every calm step"
            />
            <ul className="mt-10 space-y-8">
              {pillars.map((pillar) => (
                <li key={pillar.id} className="border-t border-border-subtle pt-6">
                  <h3 className="font-display text-lg font-light text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-foreground-secondary">
                    {pillar.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      <Section spacing="default" className="bg-page" aria-labelledby="auth-science-heading">
        <Container width="content">
          <SectionHeading
            id="auth-science-heading"
            align="center"
            eyebrow={science.eyebrow}
            title={science.title}
            description={science.lead}
          />
          <ul className="mx-auto mt-10 grid max-w-4xl gap-8 tablet:grid-cols-3">
            {science.points.map((point) => (
              <li key={point.id} className="text-center">
                <h3 className="font-display text-lg font-light text-foreground">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                  {point.description}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex justify-center">
            <Button asChild variant="text" className="px-0">
              <Link href="/pages/real-vs-fake">Learn how to spot fakes</Link>
            </Button>
          </div>
        </Container>
      </Section>

      <Section spacing="default" className="bg-pearl">
        <Container width="content">
          <CtaBlock
            title={closing.title}
            description={closing.description}
            primaryLabel={closing.primaryLabel}
            primaryHref={closing.primaryHref}
            secondaryLabel={closing.secondaryLabel}
            secondaryHref={closing.secondaryHref}
          />
        </Container>
      </Section>
    </div>
  );
}
