import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./index.css";
import ClientLayout from "./components/ClientLayout";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { VerifyEmailPage } from "./pages/VerifyEmailPage";
import { GuestRoute } from "./components/auth/GuestRoute";
import { RegisterPage } from "./pages/RegisterPage";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { CatalogPage } from "./pages/CatalogPage";
import { AdminCategoriesPage } from "./pages/admin/AdminCategoriesPage";
import { AdminCountriesPage } from "./pages/admin/AdminCountriesPage";
import { AdminBrandsPage } from "./pages/admin/AdminBrandsPage";
import { AdminDepartmentsPage } from "./pages/admin/AdminDepartmentsPage";
import { AdminCitiesPage } from "./pages/admin/AdminCitiesPage";
import { AdminAddressesPage } from "./pages/admin/AdminAddressesPage";
import { AdminClientsPage } from "./pages/admin/AdminClientsPage";
import { AdminClientAddressesPage } from "./pages/admin/AdminClientAddressesPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";
import { AdminLayout } from "./layouts/AdminLayout";
import { ALL_ADMIN_NAV_ITEMS } from "./config/adminNav";
import { AdminModulePlaceholderPage } from "./pages/admin/AdminModulePlaceholderPage";
import { AdminSpecificationsPage } from "./pages/admin/AdminSpecificationsPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { AdminPromotionTypesPage } from "./pages/admin/AdminPromotionTypesPage";
import { AdminPromotionsPage } from "./pages/admin/AdminPromotionsPage";
import { AdminPromotionProductsPage } from "./pages/admin/AdminPromotionProductsPage";
import { LoginPage } from "./pages/LoginPage";
import { MyAccountPage } from "./pages/MyAccountPage";
import { CartPage } from "./pages/CartPage";
import { AdminDeliveryCompaniesPage } from "./pages/admin/AdminDeliveryCompaniesPage";
import { AdminDeliveryDriversPage } from "./pages/admin/AdminDeliveryDriversPage";
import { AdminShipmentsPage } from "./pages/admin/AdminShipmentsPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";
import { AdminSellersPage } from "./pages/admin/AdminSellersPage";
import { AdminBranchesPage } from "./pages/admin/AdminBranchesPage";
import { AdminTaxReceiptsPage } from "./pages/admin/AdminTaxReceiptsPage";
import { AdminSuppliersPage } from "./pages/admin/AdminSuppliersPage";
import { AdminWarrantiesPage } from "./pages/admin/AdminWarrantiesPage";
import { AdminPurchasesPage } from "./pages/admin/AdminPurchasesPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { ConfirmModal } from "./components/ui/ConfirmModal";
import { ToastContainer } from "./components/ui/ToastContainer";
import { AdminPaymentMethodsPage } from "./pages/admin/AdminPaymentMethodsPage";
import { AdminPaymentsPage } from "./pages/admin/AdminPaymentsPage";
import { AdminCardsPage } from "./pages/admin/AdminCardsPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { OrderConfirmationPage } from "./pages/OrderConfirmationPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { AdminInvoicesPage } from "./pages/admin/AdminInvoicesPage";

function App() {
	return (
		<BrowserRouter>
			<ConfirmModal />
			<ToastContainer />
			<Routes>
				<Route element={<ClientLayout />}>
					{/* Public routes */}
					<Route path="/" element={<HomePage />} />
					<Route path="/catalogo" element={<CatalogPage />} />
					<Route path="/carrito" element={<CartPage />} />
					<Route path="/verificar-cuenta" element={<VerifyEmailPage />} />
					<Route path="/producto/:id" element={<ProductDetailPage />} />

					{/* Visitors not logged in only */}
					<Route element={<GuestRoute />}>
						<Route path="/login" element={<LoginPage />} />
						<Route path="/registro" element={<RegisterPage />} />
					</Route>

					{/* Protected routes (require a session) */}
					<Route element={<ProtectedRoute />}>
						<Route path="/mi-cuenta" element={<MyAccountPage />} />
						<Route path="/checkout" element={<CheckoutPage />} />
						<Route path="/checkout/confirmacion" element={<OrderConfirmationPage />} />
					</Route>

					{/* Administrator-only routes */}
					<Route element={<ProtectedRoute requireAdmin />}>
						<Route path="/admin" element={<AdminLayout />}>
							<Route index element={<Navigate to="/admin/dashboard" replace />} />

							{/* MODULOS CONSTRUIDOS */}
							{/* Inventario */}
							<Route path="productos" element={<AdminProductsPage />} />
							<Route path="especificaciones" element={<AdminSpecificationsPage />} />
							<Route path="categorias" element={<AdminCategoriesPage />} />
							<Route path="marcas" element={<AdminBrandsPage />} />
							<Route path="garantias" element={<AdminWarrantiesPage />} />
							{/* Promociones */}
							<Route path="tipos-promocion" element={<AdminPromotionTypesPage />} />
							<Route path="promociones" element={<AdminPromotionsPage />} />
							<Route path="promociones-productos" element={<AdminPromotionProductsPage />} />
							{/* Ventas */}
							<Route path="pedidos" element={<AdminOrdersPage />} />
							<Route path="facturas" element={<AdminInvoicesPage />} />
							<Route path="metodos-pago" element={<AdminPaymentMethodsPage />} />
							<Route path="pagos" element={<AdminPaymentsPage />} />
							<Route path="tarjetas" element={<AdminCardsPage />} />
							{/* Operaciones */}
							<Route path="envios" element={<AdminShipmentsPage />} />
							<Route path="empresas-repartidoras" element={<AdminDeliveryCompaniesPage />} />
							<Route path="repartidores" element={<AdminDeliveryDriversPage />} />
							<Route path="comprobantes-fiscales" element={<AdminTaxReceiptsPage />} />
							<Route path="proveedores" element={<AdminSuppliersPage />} />
							<Route path="compras" element={<AdminPurchasesPage />} />
							{/* Personas */}
							<Route path="clientes" element={<AdminClientsPage />} />
							<Route path="direcciones-clientes" element={<AdminClientAddressesPage />} />
							<Route path="vendedores" element={<AdminSellersPage />} />
							<Route path="sucursales" element={<AdminBranchesPage />} />
							<Route path="usuarios" element={<AdminUsersPage />} />
							{/* Ubicaciones */}
							<Route path="paises" element={<AdminCountriesPage />} />
							<Route path="departamentos" element={<AdminDepartmentsPage />} />
							<Route path="ciudades" element={<AdminCitiesPage />} />
							<Route path="direcciones" element={<AdminAddressesPage />} />
							{/*Resumen*/}
							<Route path="dashboard" element={<AdminDashboardPage />} />

							{/* Rutas Placeholder para  modulos pendientes */}
							{ALL_ADMIN_NAV_ITEMS.filter((item) => item.status === "pending").map((item) => (
								<Route
									key={item.path}
									path={item.path}
									element={<AdminModulePlaceholderPage module={item} />}
								/>
							))}
						</Route>
					</Route>
					{/* 404 Error */}
					<Route path="*" element={<NotFoundPage />} />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}

export default App;
