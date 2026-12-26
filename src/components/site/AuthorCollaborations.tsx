import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { EmptyState, SectionHeading } from "./blocks";

export function AuthorCollaborations() {
  return (
    <section id="author-collaborations" aria-labelledby="author-collaborations-title" className="scroll-mt-36 bg-secondary py-20 md:py-28">
      <div className="container-editorial">
        <div id="author-collaborations-title">
          <SectionHeading eyebrow="Author collaborations" title="Authors We've Worked With, 2026" intro="Remarkable Authors. Extraordinary Stories. Meaningful Publishing Collaborations." />
        </div>
        <p className="mt-6 max-w-3xl leading-relaxed text-muted-foreground">
          This portfolio will highlight confirmed author collaborations and the specific contributions Bravonic Coreteam made to each publishing journey. Author profiles, photographs and outcomes are published only after the details and permission have been verified.
        </p>
        <div className="mt-10">
          <EmptyState title="Collaboration profiles coming soon">
            Approved profiles will appear here with book details and an accurate account of our team's contribution.
          </EmptyState>
        </div>
        <div className="mt-12 border-t border-gold/40 pt-10">
          <h3 className="text-3xl text-navy md:text-4xl">Your Publishing Journey Could Be Next.</h3>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
            Explore professional support with manuscript refinement, submission materials and literary-agent research. Tell us about your book and the next step you want to take.
          </p>
          <Button asChild variant="navy" size="lg" className="mt-6">
            <Link to="/contact">Start Your Publishing Journey</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}