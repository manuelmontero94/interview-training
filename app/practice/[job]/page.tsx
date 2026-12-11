import { notFound } from "next/navigation";
import { Practice } from "@/components/quiz/practice";
import { getBank, getBanks } from "@/lib/quiz/banks";

// The route reads `params` at the top to answer an unknown slug with a real HTTP 404,
// so it opts out of instant-navigation validation (see specs/01, criterio "/practice/no-existe devuelve 404").
export const instant = false;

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
