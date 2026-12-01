import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="relative grid min-h-[80dvh] place-items-center overflow-hidden px-4 pt-32 pb-20 text-center">
      <div className="relative">
        <p className="font-display text-[8rem] leading-none font-bold text-gold-400/80 sm:text-[12rem]">404</p>
        <h1 className="mt-2 font-display text-3xl font-semibold">This step doesn&apos;t exist.</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">The page you&apos;re looking for may have moved. Let&apos;s guide you back.</p>
        <ButtonLink href="/" className="mt-8">
          <ArrowLeft className="size-4" /> Back to home
        </ButtonLink>
      </div>
    </section>
  );
}
