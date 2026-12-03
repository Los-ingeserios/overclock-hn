from django.conf import settings
from django.core.mail import send_mail
from django.core.signing import TimestampSigner

TOKEN_SALT = "overclock-hn-email-verify"
TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24  # 24 horas


def generate_verification_token(user_id: int) -> str:
    signer = TimestampSigner(salt=TOKEN_SALT)
    return signer.sign(str(user_id))


def decode_verification_token(token: str) -> int:
    signer = TimestampSigner(salt=TOKEN_SALT)
    raw_id = signer.unsign(token, max_age=TOKEN_MAX_AGE_SECONDS)
    return int(raw_id)


def send_verification_email(user) -> None:
    token = generate_verification_token(user.pk)
    verify_url = f"{settings.FRONTEND_URL.rstrip('/')}/verificar-cuenta?token={token}"

    subject = "Confirma tu cuenta — Overclock HN"
    text_body = (
        f"Hola {user.username},\n\n"
        f"Gracias por registrarte en Overclock HN.\n"
        f"Confirma tu correo electrónico abriendo el siguiente enlace (válido por 24 horas):\n\n"
        f"{verify_url}\n\n"
        f"Si no creaste esta cuenta, puedes ignorar este mensaje."
    )
    html_body = f"""
    <div style="font-family: Arial, sans-serif; background:#242430; color:#feffff; padding:32px; border-radius:12px;">
        <h2 style="color:#7270ec; margin-top:0;">Overclock HN</h2>
        <p>Hola <strong>{user.username}</strong>,</p>
        <p>Haz clic en el siguiente botón para confirmar tu correo electrónico y activar tu cuenta:</p>
        <p style="margin:28px 0;">
            <a href="{verify_url}"
               style="background:#7270ec; color:#ffffff; text-decoration:none; padding:12px 26px; border-radius:999px; font-weight:bold;">
               Confirmar mi cuenta
            </a>
        </p>
        <p style="color:#a0a6ba; font-size:12px;">
            Este enlace expira en 24 horas. Si el botón no funciona, copia y pega esta URL:<br/>
            {verify_url}
        </p>
    </div>
    """

    send_mail(
        subject=subject,
        message=text_body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        html_message=html_body,
        fail_silently=False,
    )