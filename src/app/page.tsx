import { Footer } from "@/components/footer";
import { HomeSections } from "@/components/home-sections";
import { Navbar } from "@/components/navbar";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HomeSections />
      </main>
      <Footer />
    </div>
  );
}
