import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { HeroSlider } from "../components/HeroSlider";
import PromosSection from "../components/PromosSection";
import { ProductCarousel } from "../components/ProductCarousel";
import { useHome } from "../hooks/useHome";

export function HomePage() {
	const { heroProducts, promoProducts, newProducts, featuredProducts, loading, error, recargar } = useHome();

	if (loading) {
		return (
			<section className="max-w-300 mx-auto px-5 py-28 flex flex-col items-center justify-center text-brand-muted gap-3">
				<Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
				<p className="text-sm">Cargando productos y promociones...</p>
			</section>
		);
	}

	if (error) {
		return (
			<section className="max-w-300 mx-auto px-5 py-20">
				<div className="max-w-lg mx-auto p-6 rounded-2xl bg-red-500/10 border border-red-500/30 text-center space-y-4">
					<AlertCircle size={32} className="mx-auto text-red-400" />
					<p className="text-sm text-red-300">{error}</p>
					<button
						type="button"
						onClick={recargar}
						className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-primary hover:bg-brand-primary-hover text-xs text-brand-white font-semibold cursor-pointer"
					>
						<RefreshCw size={14} /> Reintentar
					</button>
				</div>
			</section>
		);
	}

	return (
		<>
			{heroProducts.length > 0 && <HeroSlider products={heroProducts} />}

			{promoProducts.length > 0 && (
				<>
					<hr className="border-brand-divider" />
					<PromosSection products={promoProducts} />
				</>
			)}

			{newProducts.length > 0 && (
				<>
					<hr className="border-brand-divider" />
					<ProductCarousel title="Nuevos Productos" products={newProducts} />
				</>
			)}

			{featuredProducts.length > 0 && (
				<>
					<hr className="border-brand-divider" />
					<ProductCarousel title="Productos Destacados" products={featuredProducts} />
				</>
			)}
		</>
	);
}
