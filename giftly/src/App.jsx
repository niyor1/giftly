import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import CookieBanner from "./components/CookieBanner";
import PageTransition from "./components/PageTransition";
import Home from "./pages/Home";
import Occasions from "./pages/Occasions";
import Results from "./pages/Results";
import Wishlist from "./pages/Wishlist";
import HowItWorks from "./pages/HowItWorks";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <PageTransition>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/occasions" element={<Occasions />} />
              <Route path="/results" element={<Results />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageTransition>
          <BackToTop />
          <CookieBanner />
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
