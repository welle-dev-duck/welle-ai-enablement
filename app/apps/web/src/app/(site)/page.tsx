import { LandingPage, metadataFor } from "@/features/landing/page";

export const generateMetadata = () => metadataFor("index");
export default function Home() {
  return <LandingPage slug="index" />;
}
