import { Container } from "./Container";

export function InfoPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <div className="bg-brand-gradient border-b border-gold/15">
        <Container className="py-10">
          <h1 className="text-navy text-3xl font-bold sm:text-4xl">{title}</h1>
        </Container>
      </div>
      <Container className="max-w-3xl py-10">
        <div className="space-y-5 leading-relaxed text-gray-700 [&_h2]:text-navy [&_h2]:pt-2 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc">
          {children}
        </div>
      </Container>
    </>
  );
}
