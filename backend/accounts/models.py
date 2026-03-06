from django.contrib.auth.models import AbstractUser
from django.db import models


class Teacher(AbstractUser):
    """
    Extends Django's built-in user so teachers can register/login.
    username is their email address.
    """
    email       = models.EmailField(unique=True)
    school_name = models.CharField(max_length=200, blank=True)

    # Use email as the login identifier
    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.email})"
