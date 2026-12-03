import { Link } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail, MailCheck, Send, User } from "lucide-react";
import { useRegister } from "../hooks/useRegister";

export function RegisterPage() {
	const {
		register,
		errors,
		isSubmitting,
		showPassword,
		togglePassword,
		showConfirmPassword,
		toggleConfirmPassword,
		serverError,
		registeredEmail,
		resendMessage,
		isResending,
		handleResend,
		onSubmit,
	} = useRegister();

	if (registeredEmail) {
		return (
			<section className="max-w-300 mx-auto px-5 py-16 lg:py-24 flex items-center justify-center">
				<div className="w-full max-w-md bg-brand-surface/40 border border-brand-divider rounded-2xl p-8 sm:p-10 text-center shadow-2xl">
					<div className="w-16 h-16 mx-auto mb-5 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
						<MailCheck size={32} />
					</div>
					<h1 className="text-2xl font-bold text-brand-white">Revisa tu correo</h1>
					<p className="text-brand-muted text-sm mt-3 leading-relaxed">
						Enviamos un enlace de confirmación a{" "}
						<span className="text-brand-white font-semibold">{registeredEmail}</span>. Abre el enlace para
						activar tu cuenta.
					</p>

					{resendMessage && (
						<p className="mt-4 text-xs text-brand-primary bg-brand-primary/10 border border-brand-primary/30 rounded-xl p-3">
							{resendMessage}
						</p>
					)}

					<div className="mt-7 space-y-3">
						<button
							type="button"
							onClick={handleResend}
							disabled={isResending}
							className="w-full inline-flex items-center justify-center gap-2 border border-brand-divider hover:border-brand-primary text-brand-white text-sm font-medium py-3 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
						>
							{isResending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
							<span>Reenviar correo de confirmación</span>
						</button>

						<Link
							to="/login"
							className="block w-full bg-brand-primary hover:bg-brand-primary-hover text-brand-white text-sm font-semibold py-3 rounded-full transition-colors"
						>
							Ir a Iniciar Sesión
						</Link>
					</div>
				</div>
			</section>
		);
	}

	return (
		<section className="max-w-300 mx-auto px-5 py-16 lg:py-20 flex items-center justify-center">
			<div className="w-full max-w-md bg-brand-surface/40 border border-brand-divider rounded-2xl p-8 sm:p-10 shadow-2xl">
				<div className="text-center mb-8">
					<h1 className="text-3xl font-bold text-brand-white">Crear Cuenta</h1>
					<p className="text-brand-muted text-sm mt-2">
						Únete a <span className="text-brand-primary font-semibold">Overclock HN</span>
					</p>
				</div>

				{serverError && (
					<div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-sm text-red-300">
						<AlertCircle size={18} className="shrink-0 mt-0.5 text-red-400" />
						<p>{serverError}</p>
					</div>
				)}

				<form onSubmit={onSubmit} className="space-y-4" noValidate>
					<div>
						<label htmlFor="reg-username" className="block text-sm font-medium text-brand-white mb-1.5">
							Nombre de usuario *
						</label>
						<div className="relative">
							<User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
							<input
								id="reg-username"
								type="text"
								maxLength={20}
								autoComplete="username"
								placeholder="ej. andoni_dev"
								{...register("username")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-11 pr-4 py-3 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>
						{errors.username && <p className="text-xs text-red-400 mt-1.5">{errors.username.message}</p>}
					</div>

					<div>
						<label htmlFor="reg-email" className="block text-sm font-medium text-brand-white mb-1.5">
							Correo electrónico *
						</label>
						<div className="relative">
							<Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
							<input
								id="reg-email"
								type="email"
								maxLength={100}
								autoComplete="email"
								placeholder="tu-correo@gmail.com"
								{...register("email")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-11 pr-4 py-3 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
						</div>
						{errors.email && <p className="text-xs text-red-400 mt-1.5">{errors.email.message}</p>}
					</div>

					<div>
						<label htmlFor="reg-password" className="block text-sm font-medium text-brand-white mb-1.5">
							Contraseña *
						</label>
						<div className="relative">
							<Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
							<input
								id="reg-password"
								type={showPassword ? "text" : "password"}
								autoComplete="new-password"
								placeholder="Mín. 8 caracteres, 1 mayúscula y 1 número"
								{...register("password")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-11 pr-11 py-3 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
							<button
								type="button"
								onClick={togglePassword}
								className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-white cursor-pointer"
								aria-label="Mostrar u ocultar contraseña"
							>
								{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
							</button>
						</div>
						{errors.password && <p className="text-xs text-red-400 mt-1.5">{errors.password.message}</p>}
					</div>

					<div>
						<label htmlFor="reg-confirm" className="block text-sm font-medium text-brand-white mb-1.5">
							Confirmar contraseña *
						</label>
						<div className="relative">
							<Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
							<input
								id="reg-confirm"
								type={showConfirmPassword ? "text" : "password"}
								autoComplete="new-password"
								placeholder="Repite tu contraseña"
								{...register("confirm_password")}
								className="w-full bg-brand-bg border border-brand-glass rounded-xl pl-11 pr-11 py-3 text-sm text-brand-white placeholder:text-brand-muted focus:outline-none focus:border-brand-primary transition-colors"
							/>
							<button
								type="button"
								onClick={toggleConfirmPassword}
								className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-white cursor-pointer"
								aria-label="Mostrar u ocultar confirmación"
							>
								{showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
							</button>
						</div>
						{errors.confirm_password && (
							<p className="text-xs text-red-400 mt-1.5">{errors.confirm_password.message}</p>
						)}
					</div>

					<button
						type="submit"
						disabled={isSubmitting}
						className="w-full flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover disabled:opacity-60 text-brand-white font-semibold py-3.5 rounded-full transition-colors cursor-pointer mt-2"
					>
						{isSubmitting ? (
							<>
								<Loader2 size={18} className="animate-spin" />
								<span>Creando cuenta...</span>
							</>
						) : (
							<span>Registrarme</span>
						)}
					</button>
				</form>

				<p className="text-center text-sm text-brand-muted mt-7">
					¿Ya tienes cuenta?{" "}
					<Link
						to="/login"
						className="text-brand-primary hover:text-brand-primary-hover font-semibold transition-colors"
					>
						Iniciar Sesión
					</Link>
				</p>
			</div>
		</section>
	);
}
