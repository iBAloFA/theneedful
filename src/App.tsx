import { Link, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Admin from './pages/Admin'
import ColdRoom from './pages/ColdRoom'
import Contact from './pages/Contact'
import Home from './pages/Home'
import Pantry from './pages/Pantry'
import ProductPage from './pages/ProductPage'
import Shipping from './pages/Shipping'

function NotFound() {
  return (
    <section className="section container empty-page">
      <p className="eyebrow">
        <span className="eyebrow__dot" aria-hidden="true" />
        404
      </p>
      <h1>That page is not in the pantry.</h1>
      <p>The link may be old. The pantry, cold room and shipping pages are all one click away.</p>
      <div className="empty-page__ctas">
        <Link to="/" className="btn btn--primary">
          Back home
        </Link>
        <Link to="/pantry" className="btn btn--ghost">
          Browse the pantry
        </Link>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin" element={<Admin />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/pantry" element={<Pantry />} />
        <Route path="/pantry/:id" element={<ProductPage />} />
        <Route path="/cold-room" element={<ColdRoom />} />
        <Route path="/shipping" element={<Shipping />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/rentals" element={<Navigate to="/cold-room#rentals" replace />} />
        <Route path="/ice" element={<Navigate to="/cold-room" replace />} />
        <Route path="/faq" element={<Navigate to="/shipping#faq" replace />} />
        <Route path="/about" element={<Navigate to="/contact#about" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
