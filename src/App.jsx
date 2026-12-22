import { BrowserRouter, Routes, Route } from 'react-router'
import { AuthProvider } from './context/AuthProvider.jsx'
import { CartProvider } from './context/CartProvider.jsx'
import { FavouritesProvider } from './features/favourites/FavouritesProvider.jsx' // Favourites · 2415455
import FavouritesPage from './features/favourites/FavouritesPage.jsx' // Favourites · 2415455
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import VendorPage from './pages/VendorPage.jsx'
import CartPage from './pages/CartPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import SeedPage from './pages/SeedPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import SurplusPage from './features/surplus/SurplusPage.jsx' // Surplus · 2411067

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavouritesProvider>{/* Favourites · 2415455 */}
        <CartProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="vendor/:id" element={<VendorPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              {/* Everything inside ProtectedRoute needs a signed-in user */}
              <Route element={<ProtectedRoute />}>
                <Route path="cart" element={<CartPage />} />
                <Route path="orders" element={<OrdersPage />} />
                {/* Vendors/admins only (the page checks the role) */}
                <Route path="seed" element={<SeedPage />} />
                <Route path="favourites" element={<FavouritesPage />} />{/* Favourites · 2415455 */}
                <Route path="surplus" element={<SurplusPage />} />{/* Surplus · 2411067 */}
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </CartProvider>
        </FavouritesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
