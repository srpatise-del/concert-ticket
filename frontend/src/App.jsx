import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import ConcertsPage from './pages/ConcertsPage'
import SeatsPage from './pages/SeatsPage'
import CartPage from './pages/CartPage'
import PaymentPage from './pages/PaymentPage'
import AccountPage from './pages/AcoountPage'
import OrderSuccessPage from './pages/OrderSuccessPage'
export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="content">
        <Routes>
          <Route path="/" element={<ConcertsPage />} />
          <Route path="/seats/:concertId" element={<SeatsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}