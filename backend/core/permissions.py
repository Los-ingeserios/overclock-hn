from rest_framework.permissions import BasePermission
from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsManagerOrSupervisorOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return (
            bool(request.user and request.user.is_authenticated)
            and request.user.is_admin
            and request.user.rol_admin in ("GEN", "SUP")
        )


def _is_auth(request) -> bool:
    return bool(request.user and request.user.is_authenticated)


class IsAdminOrHasAClient(BasePermission):
    def has_permission(self, request, view):
        return _is_auth(request) and bool(request.user.is_admin or request.user.cliente_id)


class IsAdminAndHasARole(BasePermission):
    def has_permission(self, request, view):
        return _is_auth(request) and bool(request.user.is_admin and request.user.rol_admin)


class IsEmployeeOrManagerOrSupervisor(BasePermission):
    def has_permission(self, request, view):
        return (
            _is_auth(request)
            and request.user.is_admin
            and request.user.rol_admin in ("EMPL", "GEN", "SUP")
        )


class IsManagerOrSupervisor(BasePermission):
    def has_permission(self, request, view):
        return (
            _is_auth(request)
            and request.user.is_admin
            and request.user.rol_admin in ("GEN", "SUP")
        )


class IsManagerOnly(BasePermission):
    def has_permission(self, request, view):
        return _is_auth(request) and request.user.is_admin and request.user.rol_admin == "GEN"