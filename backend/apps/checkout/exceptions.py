class CheckoutError(Exception):

    status_code = 400
    code = "checkout_error"

    def __init__(
        self,
        message: str | list[str],
        *,
        field: str | None = None,
        code: str | None = None,
        extra: dict | None = None,
    ):
        mensajes = message if isinstance(message, list) else [message]
        super().__init__(" | ".join(mensajes))
        self.messages = mensajes
        self.field = field
        self.extra = extra or {}
        if code:
            self.code = code

    def to_response_body(self) -> dict:
        if self.field:
            body = {self.field: self.messages}
        else:
            body = {"detail": " ".join(self.messages)}
        body["code"] = self.code
        body.update(self.extra)
        return body


class StockInsuficienteError(CheckoutError):
    status_code = 409
    code = "stock_insuficiente"


class ComprobanteFiscalError(CheckoutError):
    status_code = 409
    code = "comprobante_fiscal_no_disponible"


class SinRepartidoresError(CheckoutError):
    status_code = 409
    code = "sin_repartidores_disponibles"