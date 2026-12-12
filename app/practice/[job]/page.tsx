import { notFound } from "next/navigation";
import { Practice } from "@/components/quiz/practice";
import { getBank, getBanks } from "@/lib/quiz/banks";

// Static export: only the slugs from generateStaticParams exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getBanks().map((bank) => ({ job: bank.slug }));
}

export default async function PracticePage({
  params,
}: PageProps<"/practice/[job]">) {
  const { job } = await params;
  const bank = getBank(job);
  if (!bank) notFound();

  return <Practice bank={bank} />;
}
