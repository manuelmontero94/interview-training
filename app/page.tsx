import { Home } from "@/components/home";
import { getBanks } from "@/lib/quiz/banks";

export default function HomePage() {
  const banks = getBanks().map((bank) => ({
    slug: bank.slug,
    title: bank.title,
    company: bank.company,
    location: bank.location,
    topics: bank.topics,
    questionCount: bank.questions.length,
  }));

  return <Home banks={banks} />;
}
