from rest_framework.permissions import BasePermission

class IsAdminOrHasAClient(BasePermission):
    # Realiza una validacion sencilla para determinar si el atributo 'cliente' del usuario existe
    def has_permission(self, request, view):
        return request.user.cliente or request.user.is_admin

# Valida tanto que el usuario exista, sea administrador y tenga un rol de administrador
class IsAdminAndHasARole(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_admin and request.user.rol_admin

# Validaciones sencillas para el atributo de rol_admin
# No involucra validaciones por grupos o roles reales, solamente valida el atributo
class IsEmployeeOrManagerOrSupervisor(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.rol_admin in ["EMPL", "GEN", "SUP"]
        )

class IsManagerOrSupervisor(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.rol_admin in ["GEN", "SUP"]
        )
