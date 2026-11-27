import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Discover from './pages/Discover.jsx'
import Compare from './pages/Compare.jsx'
import TryOn from './pages/TryOn.jsx'
import Categories from './pages/Categories.jsx'
import About from './pages/About.jsx'
import Seller from './pages/Seller.jsx'
import SellerRegister from './pages/SellerRegister.jsx'
import Saved from './pages/Saved.jsx'
import Local from './pages/Local.jsx'
import TailorRegister from './pages/TailorRegister.jsx'
import MeeraChat from './components/MeeraChat.jsx'
import { SavedProvider } from './context/SavedContext.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <SavedProvider>
      <div className="app-shell">
        <ScrollToTop />
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/compare/:id" element={<Compare />} />
            <Route path="/try-on" element={<TryOn />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/about" element={<About />} />
            <Route path="/seller" element={<Seller />} />
            <Route path="/seller/register" element={<SellerRegister />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/local" element={<Local />} />
            <Route path="/local/register" element={<TailorRegister />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
        <MeeraChat />
      </div>
    </SavedProvider>
  )
}
