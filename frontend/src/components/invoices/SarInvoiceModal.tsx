import { useEffect } from "react";
import { FileText, Printer, X } from "lucide-react";
import type { Invoice } from "../../types/invoice";
import { formatLempira } from "../../lib/format";

interface SarInvoiceModalProps {
	invoice: Invoice | null;
	onClose: () => void;
}

function escapeHtml(value: string | number | null | undefined): string {
	return String(value ?? "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function formatDateTimeHN(iso: string): string {
	const parsed = new Date(iso);
	if (Number.isNaN(parsed.getTime())) return iso;
	return parsed.toLocaleString("es-HN", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

function formatDateOnly(iso: string | null | undefined): string {
	if (!iso) return "N/D";
	const parts = iso.split("-");
	if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
	return iso;
}

function buildPrintableSarHtml(invoice: Invoice): string {
	const isvPct = Math.round(Number(invoice.isv ?? 0.15) * 100);
	const clienteNombre =
		invoice.cliente_info?.razon_social ||
		invoice.cliente_info?.nombre_completo ||
		`Cliente #${invoice.id_cliente ?? "N/D"}`;

	const rowsHtml = (invoice.detalles_facturas ?? [])
		.map((det) => {
			const descPct = Math.round(Number(det.descuento ?? 0) * 100);
			const descLabel = det.producto_modelo || `Producto #${det.id_producto ?? "-"}`;
			const skuLabel = det.producto_sku ? `<div class="sku">SKU: ${escapeHtml(det.producto_sku)}</div>` : "";
			const promoLabel = det.promocion_nombre
				? `<div class="promo">Promo: ${escapeHtml(det.promocion_nombre)}</div>`
				: "";

			return `
				<tr>
					<td class="center">${escapeHtml(det.cantidad)}</td>
					<td>
						<div class="prod-name">${escapeHtml(descLabel)}</div>
						${skuLabel}
						${promoLabel}
					</td>
					<td class="right mono">${escapeHtml(formatLempira(det.precio_venta))}</td>
					<td class="center mono">${descPct > 0 ? `${descPct}%` : "0%"}</td>
					<td class="right mono">${escapeHtml(formatLempira(det.monto_descuento))}</td>
					<td class="right mono bold">${escapeHtml(formatLempira(det.subtotal_descuento))}</td>
				</tr>
			`;
		})
		.join("");

	const rangoAutorizado = invoice.comprobante_fiscal_info
		? `${invoice.comprobante_fiscal_info.correlativo_minimo} al ${invoice.comprobante_fiscal_info.correlativo_maximo}`
		: "No registrado";

	const fechaLimite = formatDateOnly(invoice.comprobante_fiscal_info?.fecha_limite);

	return `<!doctype html>
<html lang="es">
<head>
	<meta charset="utf-8" />
	<title>Factura SAR ${escapeHtml(invoice.numero_factura)} - Overclock HN</title>
	<style>
		@page { size: letter; margin: 12mm; }
		* { box-sizing: border-box; }
		body {
			font-family: "Segoe UI", Arial, Helvetica, sans-serif;
			color: #111827;
			background: #ffffff;
			margin: 0;
			padding: 0;
			font-size: 12px;
			line-height: 1.45;
		}
		.sheet { max-width: 780px; margin: 0 auto; }
		.header {
			display: flex;
			justify-content: space-between;
			align-items: flex-start;
			gap: 16px;
			border-bottom: 2px solid #111827;
			padding-bottom: 14px;
			margin-bottom: 14px;
		}
		.brand { font-size: 22px; font-weight: 800; letter-spacing: 0.5px; color: #111827; }
		.brand span { color: #5b58d6; }
		.company-meta { font-size: 11px; color: #374151; margin-top: 4px; }
		.invoice-box {
			border: 1.5px solid #111827;
			border-radius: 6px;
			padding: 10px 14px;
			text-align: right;
			min-width: 245px;
		}
		.invoice-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #5b58d6; }
		.invoice-num { font-size: 15px; font-weight: 800; font-family: Consolas, monospace; margin-top: 2px; }
		.invoice-date { font-size: 11px; color: #4b5563; margin-top: 4px; }
		.sar-banner {
			background: #f3f4f6;
			border: 1px solid #d1d5db;
			border-radius: 6px;
			padding: 10px 12px;
			margin-bottom: 14px;
			font-size: 11px;
		}
		.sar-grid {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 6px 16px;
		}
		.label { font-weight: 700; color: #374151; }
		.mono { font-family: Consolas, "Courier New", monospace; }
		.client-grid {
			display: grid;
			grid-template-columns: 1.2fr 0.8fr;
			gap: 12px;
			border: 1px solid #d1d5db;
			border-radius: 6px;
			padding: 10px 12px;
			margin-bottom: 16px;
			font-size: 11.5px;
		}
		table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
		thead th {
			background: #1f2937;
			color: #ffffff;
			font-size: 10.5px;
			text-transform: uppercase;
			letter-spacing: 0.4px;
			padding: 8px 6px;
			text-align: left;
		}
		tbody td {
			border-bottom: 1px solid #e5e7eb;
			padding: 8px 6px;
			vertical-align: top;
		}
		.prod-name { font-weight: 600; color: #111827; }
		.sku { font-size: 10px; color: #6b7280; font-family: Consolas, monospace; }
		.promo { font-size: 10px; color: #059669; font-weight: 600; }
		.center { text-align: center; }
		.right { text-align: right; }
		.bold { font-weight: 700; }
		.totals-wrap {
			display: flex;
			justify-content: space-between;
			align-items: flex-end;
			gap: 16px;
			margin-top: 8px;
		}
		.legal-notes {
			flex: 1;
			font-size: 10.5px;
			color: #4b5563;
			border: 1px dashed #9ca3af;
			border-radius: 6px;
			padding: 10px;
		}
		.totals-table { width: 310px; border-collapse: collapse; margin-bottom: 0; }
		.totals-table td { padding: 5px 8px; border-bottom: 1px solid #e5e7eb; font-size: 11.5px; }
		.totals-table tr.grand-total td {
			background: #111827;
			color: #ffffff;
			font-size: 13.5px;
			font-weight: 800;
			border-bottom: none;
			padding: 8px;
		}
		.footer {
			margin-top: 24px;
			padding-top: 10px;
			border-top: 1px solid #d1d5db;
			text-align: center;
			font-size: 10.5px;
			color: #6b7280;
		}
	</style>
</head>
<body>
	<div class="sheet">
	${invoice.estado_factura === "Anulada" ? `
			<div style="background-color: #fee2e2; border: 1px solid #f87171; color: #b91c1c; padding: 10px; text-align: center; font-weight: bold; font-size: 12px; text-transform: uppercase; margin-bottom: 14px; border-radius: 6px;">
					*** FACTURA ANULADA - SIN VALOR FISCAL ***
			</div>
	` : ''}

		<div class="header">
			<div>
				<div class="brand">OVERCLOCK <span>HN</span></div>
				<div class="company-meta">
					<div><strong>Tienda Especializada en Hardware y TI</strong></div>
					<div>RTN Emisor: <span class="mono">${escapeHtml(invoice.sucursal_info?.rtn || "N/D")}</span> · Sucursal #${escapeHtml(invoice.id_sucursal ?? "N/D")}</div>
					${invoice.sucursal_info?.direccion ? `<div>Dirección: ${escapeHtml(invoice.sucursal_info.direccion)}</div>` : ""}
					${invoice.sucursal_info?.telefono || invoice.sucursal_info?.correo ? `<div>${escapeHtml([invoice.sucursal_info?.telefono, invoice.sucursal_info?.correo].filter(Boolean).join(" · "))}</div>` : ""}
				</div>
			</div>
			<div class="invoice-box">
				<div class="invoice-title">Factura Fiscal SAR</div>
				<div class="invoice-num">${escapeHtml(invoice.numero_factura)}</div>
				<div class="invoice-date">Emisión: ${escapeHtml(formatDateTimeHN(invoice.fecha_emision))}</div>
				<div class="invoice-date">Ref. Interna: #${escapeHtml(invoice.id_factura)}</div>
			</div>
		</div>

		<div class="sar-banner">
			<div style="margin-bottom:4px;"><span class="label">CAI:</span> <span class="mono">${escapeHtml(invoice.cai)}</span></div>
			<div class="sar-grid">
				<div><span class="label">Rango Autorizado:</span> <span class="mono">${escapeHtml(rangoAutorizado)}</span></div>
				<div><span class="label">Fecha Límite de Emisión:</span> <span class="mono">${escapeHtml(fechaLimite)}</span></div>
			</div>
		</div>

		<div class="client-grid">
			<div>
				<div><span class="label">Cliente / Razón Social:</span> ${escapeHtml(clienteNombre)}</div>
				<div><span class="label">RTN Cliente:</span> <span class="mono">${escapeHtml(invoice.cliente_info?.rtn || "Consumidor Final")}</span></div>
				<div><span class="label">DNI:</span> <span class="mono">${escapeHtml(invoice.cliente_info?.dni || "N/D")}</span></div>
			</div>
			<div>
				<div><span class="label">Correo:</span> ${escapeHtml(invoice.cliente_info?.correo || "N/D")}</div>
				<div><span class="label">Teléfono:</span> ${escapeHtml(invoice.cliente_info?.telefono || "N/D")}</div>
				<div><span class="label">Atendido por:</span> ${escapeHtml(invoice.vendedor_info?.nombre_completo || `Vendedor #${invoice.id_vendedor ?? "Web"}`)}</div>
			</div>
		</div>

		<table>
			<thead>
				<tr>
					<th class="center" style="width:55px;">Cant.</th>
					<th>Descripción del Producto</th>
					<th class="right" style="width:105px;">P. Unitario</th>
					<th class="center" style="width:65px;">Desc. %</th>
					<th class="right" style="width:95px;">Monto Desc.</th>
					<th class="right" style="width:110px;">Total</th>
				</tr>
			</thead>
			<tbody>
				${rowsHtml || '<tr><td colspan="6" class="center">Sin detalles registrados.</td></tr>'}
			</tbody>
		</table>

		<div class="totals-wrap">
			<div class="legal-notes">
				<div><strong>Original:</strong> Cliente</div>
				<div><strong>Copia:</strong> Obligado Tributario Emisor</div>
				<div style="margin-top:6px;">
					Datos de Orden de Compra Exenta / Constancia de Registro Exonerado: <em>No aplica</em>.
				</div>
				<div style="margin-top:6px;">
					"La factura es beneficio de todos, ¡exíjala!"
				</div>
			</div>

			<table class="totals-table">
				<tr>
					<td>Importe Exonerado</td>
					<td class="right mono">${escapeHtml(formatLempira(invoice.importe_exonerado))}</td>
				</tr>
				<tr>
					<td>Importe Exento</td>
					<td class="right mono">${escapeHtml(formatLempira(invoice.importe_exento))}</td>
				</tr>
				<tr>
					<td>Importe Gravado (${isvPct}%)</td>
					<td class="right mono">${escapeHtml(formatLempira(invoice.importe_gravado))}</td>
				</tr>
				<tr>
					<td>Descuentos y Rebajas</td>
					<td class="right mono">${escapeHtml(formatLempira(invoice.descuentos))}</td>
				</tr>
				<tr>
					<td class="bold">Subtotal</td>
					<td class="right mono bold">${escapeHtml(formatLempira(invoice.subtotal))}</td>
				</tr>
				<tr>
					<td>ISV (${isvPct}%)</td>
					<td class="right mono">${escapeHtml(formatLempira(invoice.monto_isv))}</td>
				</tr>
				<tr class="grand-total">
					<td>TOTAL A PAGAR</td>
					<td class="right mono">${escapeHtml(formatLempira(invoice.total))}</td>
				</tr>
			</table>
		</div>

		<div class="footer">
			Documento generado electrónicamente por Overclock HN · Sistema de Facturación SAR Honduras
		</div>
	</div>
</body>
</html>`;
}

export function SarInvoiceModal({ invoice, onClose }: SarInvoiceModalProps) {
	useEffect(() => {
		if (!invoice) return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [invoice, onClose]);

	if (!invoice) return null;

	const isvPct = Math.round(Number(invoice.isv ?? 0.15) * 100);
	const clienteNombre =
		invoice.cliente_info?.razon_social ||
		invoice.cliente_info?.nombre_completo ||
		`Cliente #${invoice.id_cliente ?? "N/D"}`;

	const handlePrintPdf = () => {
		const html = buildPrintableSarHtml(invoice);
		const iframe = document.createElement("iframe");
		iframe.style.position = "fixed";
		iframe.style.right = "0";
		iframe.style.bottom = "0";
		iframe.style.width = "0";
		iframe.style.height = "0";
		iframe.style.border = "0";
		document.body.appendChild(iframe);

		const doc = iframe.contentWindow?.document;
		if (!doc || !iframe.contentWindow) {
			document.body.removeChild(iframe);
			return;
		}

		doc.open();
		doc.write(html);
		doc.close();

		const cleanup = () => {
			if (iframe.parentNode) {
				iframe.parentNode.removeChild(iframe);
			}
		};

		iframe.contentWindow.onafterprint = cleanup;
		setTimeout(() => {
			iframe.contentWindow?.focus();
			iframe.contentWindow?.print();
			setTimeout(cleanup, 1500);
		}, 150);
	};

	return (
		<div
			className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
			onClick={onClose}
			role="dialog"
			aria-modal="true"
			aria-label={`Factura SAR ${invoice.numero_factura}`}
		>
			<div
				className="w-full max-w-4xl bg-brand-surface border border-brand-divider rounded-3xl shadow-2xl overflow-hidden my-auto"
				onClick={(e) => e.stopPropagation()}
			>
				{/* Barra superior de acciones */}
				<div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-brand-bg border-b border-brand-divider">
					<div className="flex items-center gap-2.5">
						<FileText size={20} className="text-brand-primary" />
						<div>
							<h2 className="text-sm font-bold text-brand-white">
								Factura SAR ·{" "}
								<span className="font-mono text-brand-primary">{invoice.numero_factura}</span>
							</h2>
							<p className="text-[11px] text-brand-muted">
								Vista previa formal lista para imprimir o guardar como PDF
							</p>
						</div>
					</div>

					<div className="flex items-center gap-2">
						<button
							type="button"
							onClick={handlePrintPdf}
							className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-xs font-semibold px-4 py-2 rounded-full transition-colors cursor-pointer"
						>
							<Printer size={15} />
							<span>Imprimir / Guardar PDF</span>
						</button>
						<button
							type="button"
							onClick={onClose}
							className="p-2 rounded-full text-brand-muted hover:text-brand-white hover:bg-brand-surface transition-colors cursor-pointer"
							aria-label="Cerrar vista de factura"
						>
							<X size={18} />
						</button>
					</div>
				</div>

				{/* Documento estilo papel formal SAR */}
				<div className="p-4 sm:p-6 max-h-[78vh] overflow-y-auto bg-[#1b1b26]">
					<div className="bg-white text-gray-900 rounded-xl p-6 sm:p-8 shadow-xl space-y-5 text-xs">

						{invoice.estado_factura === "Anulada" && (
							<div className="bg-red-100 border border-red-400 text-red-700 p-2.5 rounded-lg text-center font-bold text-xs uppercase tracking-wider">
								*** FACTURA ANULADA - SIN VALOR FISCAL ***
							</div>
						)}

						{/* Cabecera Emisor + Número */}
						<div className="flex flex-col sm:flex-row justify-between gap-4 border-b-2 border-gray-900 pb-4">
							<div>
								<h3 className="text-2xl font-extrabold tracking-wide text-gray-900">
									OVERCLOCK <span className="text-[#5b58d6]">HN</span>
								</h3>
								<p className="font-semibold text-gray-700 mt-0.5">
									Tienda Especializada en Hardware y TI
								</p>
								<p className="text-gray-600 mt-1">
									RTN Emisor:{" "}
									<span className="font-mono font-semibold text-gray-900">
										{invoice.sucursal_info?.rtn || "N/D"}
									</span>{" "}
									· Sucursal #{invoice.id_sucursal ?? "N/D"}
								</p>
								{invoice.sucursal_info?.direccion && (
									<p className="text-gray-600">{invoice.sucursal_info.direccion}</p>
								)}
								{(invoice.sucursal_info?.telefono || invoice.sucursal_info?.correo) && (
									<p className="text-gray-600">
										{[invoice.sucursal_info?.telefono, invoice.sucursal_info?.correo]
											.filter(Boolean)
											.join(" · ")}
									</p>
								)}
							</div>

							<div className="border-2 border-gray-900 rounded-lg px-4 py-3 sm:text-right shrink-0">
								<p className="text-[11px] font-bold uppercase tracking-wider text-[#5b58d6]">
									Factura Fiscal SAR
								</p>
								<p className="text-base font-extrabold font-mono text-gray-900 mt-0.5">
									{invoice.numero_factura}
								</p>
								<p className="text-[11px] text-gray-600 mt-1">
									Emisión: {formatDateTimeHN(invoice.fecha_emision)}
								</p>
							</div>
						</div>

						{/* Datos fiscales SAR (CAI, Rango, Fecha límite) */}
						<div className="bg-gray-100 border border-gray-300 rounded-lg p-3.5 space-y-1.5">
							<div>
								<span className="font-bold text-gray-700">CAI: </span>
								<span className="font-mono text-gray-900 break-all">{invoice.cai}</span>
							</div>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
								<div>
									<span className="font-bold text-gray-700">Rango Autorizado: </span>
									<span className="font-mono text-gray-900">
										{invoice.comprobante_fiscal_info
											? `${invoice.comprobante_fiscal_info.correlativo_minimo} al ${invoice.comprobante_fiscal_info.correlativo_maximo}`
											: "No registrado"}
									</span>
								</div>
								<div>
									<span className="font-bold text-gray-700">Fecha Límite de Emisión: </span>
									<span className="font-mono text-gray-900">
										{formatDateOnly(invoice.comprobante_fiscal_info?.fecha_limite)}
									</span>
								</div>
							</div>
						</div>

						{/* Datos del Cliente y Vendedor */}
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border border-gray-300 rounded-lg p-3.5">
							<div className="space-y-1">
								<p>
									<span className="font-bold text-gray-700">Cliente / Razón Social: </span>
									<span>{clienteNombre}</span>
								</p>
								<p>
									<span className="font-bold text-gray-700">RTN Cliente: </span>
									<span className="font-mono">{invoice.cliente_info?.rtn || "Consumidor Final"}</span>
								</p>
								<p>
									<span className="font-bold text-gray-700">DNI: </span>
									<span className="font-mono">{invoice.cliente_info?.dni || "N/D"}</span>
								</p>
							</div>
							<div className="space-y-1">
								<p>
									<span className="font-bold text-gray-700">Correo: </span>
									<span>{invoice.cliente_info?.correo || "N/D"}</span>
								</p>
								<p>
									<span className="font-bold text-gray-700">Teléfono: </span>
									<span>{invoice.cliente_info?.telefono || "N/D"}</span>
								</p>
								<p>
									<span className="font-bold text-gray-700">Atendido por: </span>
									<span>
										{invoice.vendedor_info?.nombre_completo ||
											`Vendedor #${invoice.id_vendedor ?? "Web"}`}
									</span>
								</p>
							</div>
						</div>

						{/* Tabla de Productos */}
						<div className="overflow-x-auto">
							<table className="w-full border-collapse text-left">
								<thead>
									<tr className="bg-gray-900 text-white text-[11px] uppercase">
										<th className="py-2 px-2.5 text-center">Cant.</th>
										<th className="py-2 px-2.5">Descripción</th>
										<th className="py-2 px-2.5 text-right">P. Unitario</th>
										<th className="py-2 px-2.5 text-center">Desc. %</th>
										<th className="py-2 px-2.5 text-right">Monto Desc.</th>
										<th className="py-2 px-2.5 text-right">Total</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-gray-200">
									{invoice.detalles_facturas && invoice.detalles_facturas.length > 0 ? (
										invoice.detalles_facturas.map((det, idx) => (
											<tr key={det.id_detalle_factura ?? `${det.id_producto}-${idx}`}>
												<td className="py-2.5 px-2.5 text-center font-semibold">
													{det.cantidad}
												</td>
												<td className="py-2.5 px-2.5">
													<p className="font-semibold text-gray-900">
														{det.producto_modelo || `Producto #${det.id_producto ?? "-"}`}
													</p>
													{det.producto_sku && (
														<p className="text-[10px] font-mono text-gray-500">
															SKU: {det.producto_sku}
														</p>
													)}
													{det.promocion_nombre && (
														<p className="text-[10px] font-semibold text-emerald-700">
															Promo: {det.promocion_nombre}
														</p>
													)}
												</td>
												<td className="py-2.5 px-2.5 text-right font-mono">
													{formatLempira(det.precio_venta)}
												</td>
												<td className="py-2.5 px-2.5 text-center font-mono">
													{Math.round(Number(det.descuento ?? 0) * 100)}%
												</td>
												<td className="py-2.5 px-2.5 text-right font-mono">
													{formatLempira(det.monto_descuento)}
												</td>
												<td className="py-2.5 px-2.5 text-right font-mono font-bold">
													{formatLempira(det.subtotal_descuento)}
												</td>
											</tr>
										))
									) : (
										<tr>
											<td colSpan={6} className="py-6 text-center text-gray-500">
												Sin líneas de detalle registradas.
											</td>
										</tr>
									)}
								</tbody>
							</table>
						</div>

						{/* Desglose Fiscal SAR */}
						<div className="flex flex-col md:flex-row justify-between items-stretch md:items-end gap-4 pt-2">
							<div className="flex-1 border border-dashed border-gray-400 rounded-lg p-3 text-[11px] text-gray-600 space-y-1">
								<p>
									<strong>Original:</strong> Cliente · <strong>Copia:</strong> Obligado Tributario
									Emisor
								</p>
								<p>Orden de Compra Exenta / Constancia Exonerada: No aplica</p>
								<p className="italic pt-1">"La factura es beneficio de todos, ¡exíjala!"</p>
							</div>

							<div className="w-full md:w-80 border border-gray-300 rounded-lg overflow-hidden">
								<div className="divide-y divide-gray-200 text-xs">
									<div className="flex justify-between px-3 py-1.5">
										<span>Importe Exonerado</span>
										<span className="font-mono">{formatLempira(invoice.importe_exonerado)}</span>
									</div>
									<div className="flex justify-between px-3 py-1.5">
										<span>Importe Exento</span>
										<span className="font-mono">{formatLempira(invoice.importe_exento)}</span>
									</div>
									<div className="flex justify-between px-3 py-1.5">
										<span>Importe Gravado ({isvPct}%)</span>
										<span className="font-mono">{formatLempira(invoice.importe_gravado)}</span>
									</div>
									<div className="flex justify-between px-3 py-1.5">
										<span>Descuentos y Rebajas</span>
										<span className="font-mono">{formatLempira(invoice.descuentos)}</span>
									</div>
									<div className="flex justify-between px-3 py-1.5 font-bold bg-gray-50">
										<span>Subtotal</span>
										<span className="font-mono">{formatLempira(invoice.subtotal)}</span>
									</div>
									<div className="flex justify-between px-3 py-1.5">
										<span>ISV ({isvPct}%)</span>
										<span className="font-mono">{formatLempira(invoice.monto_isv)}</span>
									</div>
									<div className="flex justify-between px-3 py-2.5 bg-gray-900 text-white font-extrabold text-sm">
										<span>TOTAL A PAGAR</span>
										<span className="font-mono">{formatLempira(invoice.total)}</span>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
