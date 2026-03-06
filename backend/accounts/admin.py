from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Teacher


@admin.register(Teacher)
class TeacherAdmin(UserAdmin):
    list_display  = ['email', 'username', 'first_name', 'last_name', 'school_name', 'is_active']
    search_fields = ['email', 'username', 'school_name']
    ordering      = ['email']
    fieldsets = UserAdmin.fieldsets + (
        ('School Info', {'fields': ('school_name',)}),
    )
