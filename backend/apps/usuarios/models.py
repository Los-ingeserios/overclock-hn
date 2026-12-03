from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager
from django.utils.translation import gettext_lazy as _

class CustomUsuarioManager(BaseUserManager):
    def create_user(self, username, password, **extra_fields):
        if not username:
            raise ValueError(_("Debe proveer un nombre de usuario"))

        if extra_fields.get("email"):
            extra_fields["email"] = self.normalize_email(extra_fields["email"])

        # Recibe el nombre de usuario como atributo requerido, debido a que se usara como forma de autenticacion
        user = self.model(username=username, **extra_fields)

        # Se sobreescribe el metodo set_password para hashear correctamente la contrasena
        user.set_password(password)
        user.save(using=self._db)

        return user

    def create_superuser(self, username, password, **extra_fields):
        extra_fields.setdefault("is_admin", True)
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("rol_admin", Usuario.GERENTE)
        return self.create_user(username=username, password=password, **extra_fields)

class Usuario(AbstractBaseUser):
    # Valores para el choice de los roles
    EMPLEADO = "EMPL"
    GERENTE = "GEN"
    SUPERVISOR = "SUP"

    ROLES_ADMIN_CHOICES = [
        (EMPLEADO, "Empleado"),
        (GERENTE, "Gerente"),
        (SUPERVISOR, "Supervisor")
    ]

    username = models.CharField(unique=True, max_length=20)
    email = models.EmailField(unique=True, max_length=100, blank=True, null=True)
    date_joined = models.DateTimeField(auto_now_add=True)
    url_img = models.CharField(max_length=500, blank=True, null=True)
    is_admin = models.BooleanField(default=False)
    rol_admin = models.CharField(max_length=20, choices=ROLES_ADMIN_CHOICES, blank=True, null=True)
    is_active = models.BooleanField(default=True)

    cliente = models.OneToOneField(
        "gestion_empresarial.Cliente",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="usuario",
    )

    vendedor = models.OneToOneField(
		"gestion_empresarial.Vendedor",
		null=True,
		blank=True,
		on_delete=models.SET_NULL,
		related_name="usuario",
	)

    sucursal = models.ForeignKey(
		"gestion_empresarial.Sucursal",
		null=True,
		blank=True,
		on_delete=models.SET_NULL,
		related_name="usuarios",
	)

    objects = CustomUsuarioManager()

    USERNAME_FIELD = "username"
    REQUIRED_FIELDS = ["email"]

    def __str__(self):
        return self.username

    def has_perm(self, perm, obj=None):
        return True

    def has_module_perms(self, app_label):
        return self.is_admin

    @property
    def is_staff(self):
        return self.is_admin