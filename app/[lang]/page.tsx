import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return {
    title: words[lang].name,
    description: words[lang].description,
    alternates: alternates(lang, ""),
  };
}

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return (
    <main>
      <h1>{words[lang].name}</h1>
      <p>{words[lang].comingSoon}</p>
    </main>
  );
}
