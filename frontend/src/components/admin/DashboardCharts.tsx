import { useMemo, useState } from "react";
import {
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	Pie,
	PieChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { Award, BarChart3, Building2, PieChart as PieChartIcon, UserCheck } from "lucide-react";
import type { EstadoPedidos, ProductoMasVendido, VentaSucursal, VentaVendedor } from "../../types/dashboard";
import { formatLempira } from "../../lib/format";

interface DashboardChartsProps {
	estadoPedidos: EstadoPedidos;
	ventasPorSucursal: VentaSucursal[];
	ventasPorVendedor: VentaVendedor[];
	productosMasVendidos: ProductoMasVendido[];
}

const CHART_COLORS = ["#7270ec", "#10b981", "#f59e0b", "#38bdf8", "#ec4899", "#a855f7", "#f97316"];

const STATUS_COLORS: Record<string, string> = {
	pendiente: "#f59e0b",
	procesando: "#38bdf8",
	"en proceso": "#38bdf8",
	enviado: "#a855f7",
	completado: "#10b981",
	entregado: "#10b981",
	cancelado: "#ef4444",
};

function getStatusColor(estado: string, index: number): string {
	return STATUS_COLORS[estado.trim().toLowerCase()] ?? CHART_COLORS[index % CHART_COLORS.length];
}

function truncateLabel(text: string, maxLen = 18): string {
	return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
}

function formatCompactAxis(value: number): string {
	if (value >= 1_000_000) return `L.${(value / 1_000_000).toFixed(1)}M`;
	if (value >= 1_000) return `L.${(value / 1_000).toFixed(0)}k`;
	return `L.${value}`;
}

interface TooltipItem {
	name?: string;
	value?: number;
	color?: string;
	payload?: Record<string, unknown>;
}

interface CustomTooltipProps {
	active?: boolean;
	payload?: TooltipItem[];
	label?: string;
	mode?: "currency" | "units";
}

function ChartTooltip({ active, payload, label, mode = "currency" }: CustomTooltipProps) {
	if (!active || !payload || payload.length === 0) return null;

	const first = payload[0];
	const raw = first.payload ?? {};
	const title = typeof raw.fullName === "string" ? raw.fullName : label || first.name || "Detalle";
	const value = Number(first.value ?? 0);
	const facturas = typeof raw.facturas === "number" ? raw.facturas : null;
	const unidades = typeof raw.unidades === "number" ? raw.unidades : null;
	const categoria = typeof raw.categoria === "string" ? raw.categoria : null;
	const percent = typeof raw.percent === "number" ? raw.percent : null;

	return (
		<div className="bg-[#1b1b26] border border-brand-primary/40 rounded-xl px-3.5 py-2.5 shadow-2xl text-xs space-y-1 max-w-60">
			<p className="font-semibold text-brand-white leading-snug">{title}</p>
			{categoria && <p className="text-[11px] text-brand-muted">{categoria}</p>}
			<p className="font-mono font-bold text-brand-primary">
				{mode === "currency" ? formatLempira(value) : `${value} uds.`}
				{percent !== null && (
					<span className="text-brand-muted font-normal ml-1.5">({percent.toFixed(1)}%)</span>
				)}
			</p>
			{facturas !== null && (
				<p className="text-[11px] text-brand-muted">
					Facturas emitidas: <span className="text-brand-white font-semibold">{facturas}</span>
				</p>
			)}
			{mode === "currency" && unidades !== null && (
				<p className="text-[11px] text-brand-muted">
					Unidades vendidas: <span className="text-emerald-400 font-semibold">{unidades}</span>
				</p>
			)}
		</div>
	);
}

function EmptyChart({ message }: { message: string }) {
	return (
		<div className="h-64 flex flex-col items-center justify-center text-brand-muted text-xs gap-2 border border-dashed border-brand-divider rounded-xl bg-brand-bg/30">
			<BarChart3 size={22} className="opacity-40" />
			<span>{message}</span>
		</div>
	);
}

export function DashboardCharts({
	estadoPedidos,
	ventasPorSucursal,
	ventasPorVendedor,
	productosMasVendidos,
}: DashboardChartsProps) {
	const [productMetric, setProductMetric] = useState<"ganancias" | "unidades">("ganancias");

	const statusChartData = useMemo(() => {
		const entries = Object.entries(estadoPedidos ?? {})
			.map(([name, val]) => ({ name, value: Number(val ?? 0) }))
			.filter((item) => item.value > 0);

		const total = entries.reduce((acc, item) => acc + item.value, 0);

		return entries.map((item, idx) => ({
			...item,
			fullName: item.name,
			color: getStatusColor(item.name, idx),
			percent: total > 0 ? (item.value / total) * 100 : 0,
		}));
	}, [estadoPedidos]);

	const branchChartData = useMemo(
		() =>
			(ventasPorSucursal ?? []).map((suc, idx) => ({
				name: `Suc. #${suc.sucursal_id}`,
				fullName: `Sucursal #${suc.sucursal_id} · RTN ${suc.rtn_sucursal}`,
				ventas: Number(suc.total_ventas ?? 0),
				facturas: Number(suc.total_facturas ?? 0),
				color: CHART_COLORS[idx % CHART_COLORS.length],
			})),
		[ventasPorSucursal],
	);

	const sellerChartData = useMemo(
		() =>
			(ventasPorVendedor ?? []).slice(0, 8).map((vend, idx) => {
				const fullName = `${vend.nombre_vendedor} ${vend.apellido_vendedor}`.trim();
				return {
					name: truncateLabel(fullName, 16),
					fullName,
					ventas: Number(vend.total_ventas ?? 0),
					facturas: Number(vend.total_facturas ?? 0),
					color: CHART_COLORS[idx % CHART_COLORS.length],
				};
			}),
		[ventasPorVendedor],
	);

	const topProductsChartData = useMemo(
		() =>
			(productosMasVendidos ?? []).slice(0, 8).map((prod) => ({
				name: truncateLabel(prod.modelo_producto, 16),
				fullName: prod.modelo_producto,
				categoria: prod.nombre_categoria,
				ganancias: Number(prod.ganancias_totales ?? 0),
				unidades: Number(prod.cantidades_vendidas ?? 0),
			})),
		[productosMasVendidos],
	);

	return (
		<div className="space-y-6">
			{/* Fila 1: Pedidos por Estado + Ventas por Sucursal */}
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
				{/* Pedidos por Estado (Donut) */}
				<div className="lg:col-span-5 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="text-base font-bold text-brand-white flex items-center gap-2">
							<PieChartIcon size={18} className="text-brand-primary" /> Pedidos por Estado
						</h2>
						<span className="text-xs text-brand-muted">Distribución</span>
					</div>

					{statusChartData.length > 0 ? (
						<>
							<div className="h-56 w-full">
								<ResponsiveContainer width="100%" height="100%">
									<PieChart>
										<Pie
											data={statusChartData}
											dataKey="value"
											nameKey="name"
											cx="50%"
											cy="50%"
											innerRadius={56}
											outerRadius={86}
											paddingAngle={3}
											stroke="none"
										>
											{statusChartData.map((entry) => (
												<Cell key={entry.name} fill={entry.color} />
											))}
										</Pie>
										<Tooltip content={<ChartTooltip mode="currency" />} />
									</PieChart>
								</ResponsiveContainer>
							</div>

							<div className="grid grid-cols-2 gap-2 pt-1">
								{statusChartData.map((item) => (
									<div
										key={item.name}
										className="flex items-center justify-between gap-2 bg-brand-bg/50 border border-brand-glass rounded-xl px-3 py-2 text-xs"
									>
										<span className="flex items-center gap-2 min-w-0">
											<span
												className="w-2.5 h-2.5 rounded-full shrink-0"
												style={{ backgroundColor: item.color }}
											/>
											<span className="text-brand-white truncate">{item.name}</span>
										</span>
										<span className="font-mono text-brand-muted shrink-0">
											{item.percent.toFixed(0)}%
										</span>
									</div>
								))}
							</div>
						</>
					) : (
						<EmptyChart message="Sin montos de pedidos para graficar." />
					)}
				</div>

				{/* Ventas por Sucursal (Barras Verticales) */}
				<div className="lg:col-span-7 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="text-base font-bold text-brand-white flex items-center gap-2">
							<Building2 size={18} className="text-brand-primary" /> Ventas por Sucursal
						</h2>
						<span className="text-xs text-brand-muted">Ingresos facturados</span>
					</div>

					{branchChartData.length > 0 ? (
						<div className="h-64 w-full">
							<ResponsiveContainer width="100%" height="100%">
								<BarChart data={branchChartData} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
									<CartesianGrid strokeDasharray="3 3" stroke="#7a7b8f28" vertical={false} />
									<XAxis
										dataKey="name"
										tick={{ fill: "#9ca3af", fontSize: 12 }}
										axisLine={{ stroke: "#7a7b8f30" }}
										tickLine={false}
									/>
									<YAxis
										tickFormatter={formatCompactAxis}
										tick={{ fill: "#9ca3af", fontSize: 11 }}
										axisLine={false}
										tickLine={false}
										width={62}
									/>
									<Tooltip
										cursor={{ fill: "#7270ec18" }}
										content={<ChartTooltip mode="currency" />}
									/>
									<Bar dataKey="ventas" radius={[8, 8, 0, 0]} maxBarSize={54}>
										{branchChartData.map((entry) => (
											<Cell key={entry.name} fill={entry.color} />
										))}
									</Bar>
								</BarChart>
							</ResponsiveContainer>
						</div>
					) : (
						<EmptyChart message="Sin datos de ventas por sucursal." />
					)}
				</div>
			</div>

			{/* Fila 2: Ventas por Vendedor + Top Productos */}
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
				{/* Ventas por Vendedor (Barras Horizontales) */}
				<div className="lg:col-span-6 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<div className="flex items-center justify-between">
						<h2 className="text-base font-bold text-brand-white flex items-center gap-2">
							<UserCheck size={18} className="text-brand-primary" /> Ventas por Vendedor
						</h2>
						<span className="text-xs text-brand-muted">Top {sellerChartData.length}</span>
					</div>

					{sellerChartData.length > 0 ? (
						<div className="h-64 w-full">
							<ResponsiveContainer width="100%" height="100%">
								<BarChart
									data={sellerChartData}
									layout="vertical"
									margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
								>
									<CartesianGrid strokeDasharray="3 3" stroke="#7a7b8f28" horizontal={false} />
									<XAxis
										type="number"
										tickFormatter={formatCompactAxis}
										tick={{ fill: "#9ca3af", fontSize: 11 }}
										axisLine={false}
										tickLine={false}
									/>
									<YAxis
										type="category"
										dataKey="name"
										tick={{ fill: "#feffff", fontSize: 11 }}
										axisLine={false}
										tickLine={false}
										width={110}
									/>
									<Tooltip
										cursor={{ fill: "#7270ec18" }}
										content={<ChartTooltip mode="currency" />}
									/>
									<Bar dataKey="ventas" radius={[0, 8, 8, 0]} maxBarSize={26}>
										{sellerChartData.map((entry) => (
											<Cell key={entry.fullName} fill={entry.color} />
										))}
									</Bar>
								</BarChart>
							</ResponsiveContainer>
						</div>
					) : (
						<EmptyChart message="Sin datos de ventas por vendedor." />
					)}
				</div>

				{/* Top Productos Más Vendidos (con toggle Ganancias / Unidades) */}
				<div className="lg:col-span-6 bg-brand-surface/40 border border-brand-divider rounded-2xl p-6 shadow-xl space-y-4">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h2 className="text-base font-bold text-brand-white flex items-center gap-2">
							<Award size={18} className="text-brand-primary" /> Top Productos
						</h2>

						<div className="inline-flex items-center rounded-full bg-brand-bg border border-brand-glass p-0.5 text-[11px]">
							<button
								type="button"
								onClick={() => setProductMetric("ganancias")}
								className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
									productMetric === "ganancias"
										? "bg-brand-primary text-brand-white"
										: "text-brand-muted hover:text-brand-white"
								}`}
							>
								Ganancias (L.)
							</button>
							<button
								type="button"
								onClick={() => setProductMetric("unidades")}
								className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
									productMetric === "unidades"
										? "bg-emerald-500 text-brand-white"
										: "text-brand-muted hover:text-brand-white"
								}`}
							>
								Unidades
							</button>
						</div>
					</div>

					{topProductsChartData.length > 0 ? (
						<div className="h-64 w-full">
							<ResponsiveContainer width="100%" height="100%">
								<BarChart
									data={topProductsChartData}
									layout="vertical"
									margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
								>
									<CartesianGrid strokeDasharray="3 3" stroke="#7a7b8f28" horizontal={false} />
									<XAxis
										type="number"
										tickFormatter={(v: number) =>
											productMetric === "ganancias" ? formatCompactAxis(v) : `${v}`
										}
										tick={{ fill: "#9ca3af", fontSize: 11 }}
										axisLine={false}
										tickLine={false}
									/>
									<YAxis
										type="category"
										dataKey="name"
										tick={{ fill: "#feffff", fontSize: 11 }}
										axisLine={false}
										tickLine={false}
										width={118}
									/>
									<Tooltip
										cursor={{ fill: "#7270ec18" }}
										content={
											<ChartTooltip mode={productMetric === "ganancias" ? "currency" : "units"} />
										}
									/>
									<Bar
										dataKey={productMetric}
										fill={productMetric === "ganancias" ? "#7270ec" : "#10b981"}
										radius={[0, 8, 8, 0]}
										maxBarSize={26}
									/>
								</BarChart>
							</ResponsiveContainer>
						</div>
					) : (
						<EmptyChart message="Sin datos de productos vendidos." />
					)}
				</div>
			</div>
		</div>
	);
}
