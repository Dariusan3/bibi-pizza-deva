import type { Metadata } from "next";
import ReviewFlow from "./ReviewFlow";

export const metadata: Metadata = {
  title: "Lasă-ne o părere",
  description: "Spune-ne cum a fost la Bibi's Pizza Deva.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/recenzie" },
};

export default function ReviewPage() {
  return <ReviewFlow />;
}
