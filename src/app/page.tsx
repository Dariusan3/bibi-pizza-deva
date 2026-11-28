import SmoothScroll from "@/components/SmoothScroll";
import Loader from "@/components/Loader";
import Nav from "@/components/Nav";
import MobileOrderBar from "@/components/MobileOrderBar";
import HeroStory from "@/components/sections/HeroStory";
import Menu from "@/components/sections/Menu";
import Signature from "@/components/sections/Signature";
import Reviews from "@/components/sections/Reviews";
import Order from "@/components/sections/Order";
import Delivery from "@/components/sections/Delivery";
import SocialStrip from "@/components/sections/SocialStrip";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Loader />
      <Nav />
      <main>
        <HeroStory />
        <Menu />
        <Signature />
        <Reviews />
        <Order />
        <Delivery />
        <SocialStrip />
        <Contact />
      </main>
      <Footer />
      <MobileOrderBar />
      <div className="grain" aria-hidden />
    </>
  );
}
