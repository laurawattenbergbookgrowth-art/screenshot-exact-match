import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CONTACT_EMAIL, LEGAL_PAGES, RESOURCE_CATEGORIES, SOCIAL_LINKS } from "@/lib/site";
import { Logo } from "./Logo";
import { siteSettingsQuery } from "@/lib/queries";

export function SiteFooter() {
  const { data: settings } = useQuery(siteSettingsQuery);
  const configuredSocials = (settings?.social_links as { label: string; url: string }[] | null) ?? [];
  const socials = configuredSocials.length ? configuredSocials : SOCIAL_LINKS;
  const contactEmail = settings?.contact_email || CONTACT_EMAIL;
  return (
    <footer className="bg-navy-deep text-navy-foreground">
      <div className="container-editorial grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo className="h-24" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-navy-muted">
            Bravonic Coreteam helps authors understand publishing opportunities, assess their submission readiness and explore
            suitable pathways. We are an author-support service, not a literary agency or publisher.
          </p>
          {contactEmail && (
            <a href={`mailto:${contactEmail}`} className="mt-4 inline-block break-all text-sm text-gold hover:underline">
              {contactEmail}
            </a>
          )}
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-4 text-sm">
              {socials.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="text-navy-muted hover:text-gold">{s.label}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className="eyebrow">Services</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-muted">
            <li><Link to="/free-assessment" className="hover:text-gold">Free Book Assessment</Link></li>
            <li><Link to="/agent-research" className="hover:text-gold">Literary-Agent Research</Link></li>
            <li><Link to="/specialist-support" className="hover:text-gold">Specialist Introductions</Link></li>
            <li><Link to="/kdp-support" className="hover:text-gold">Amazon KDP Support</Link></li>
            <li><Link to="/author-services" className="hover:text-gold">All Author Services</Link></li>
            <li><Link to="/portal" className="hover:text-gold">Client Portal</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="eyebrow">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-muted">
            <li><Link to="/literary-agents" className="hover:text-gold">Literary Agents</Link></li>
            <li><Link to="/publishers" className="hover:text-gold">Publishers</Link></li>
            <li><Link to="/publishing-opportunities" className="hover:text-gold">Publishing Opportunities</Link></li>
            <li><Link to="/authors" className="hover:text-gold">Publishing Journeys</Link></li>
            {RESOURCE_CATEGORIES.slice(0, 3).map((c) => (
              <li key={c.slug}><Link to="/resources/$category" params={{ category: c.slug }} className="hover:text-gold">{c.name}</Link></li>
            ))}
            <li><Link to="/about" className="hover:text-gold">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-gold">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="eyebrow">Policies</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-muted">
            {LEGAL_PAGES.map((p) => (
              <li key={p.slug}><Link to="/legal/$slug" params={{ slug: p.slug }} className="hover:text-gold">{p.title}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="container-editorial flex flex-col gap-3 py-6 text-xs text-navy-muted md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Bravonic Coreteam. All rights reserved.</p>
          <p className="max-w-2xl md:text-right">
            Bravonic Coreteam is not a literary agency and does not guarantee representation, publishing contracts or sales.
            Featured agents and publishers are independent third parties.
          </p>
        </div>
      </div>
    </footer>
  );
}
