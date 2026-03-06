from django.contrib import admin
from .models import ClassRoom, Team, Student, SavedData, Progress


class TeamInline(admin.TabularInline):
    model  = Team
    extra  = 0
    fields = ['name']


class StudentInline(admin.TabularInline):
    model  = Student
    extra  = 0
    fields = ['name', 'grade', 'register_no', 'team']


@admin.register(ClassRoom)
class ClassRoomAdmin(admin.ModelAdmin):
    list_display    = ['name', 'class_code', 'teacher', 'created_at']
    search_fields   = ['name', 'class_code', 'teacher__email']
    list_filter     = ['teacher']
    readonly_fields = ['class_code']
    inlines         = [TeamInline, StudentInline]


@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display  = ['name', 'classroom', 'created_at']
    search_fields = ['name', 'classroom__name']
    list_filter   = ['classroom']


class SavedDataInline(admin.TabularInline):
    model         = SavedData
    extra         = 0
    readonly_fields = ['page_key', 'saved_at']


class ProgressInline(admin.StackedInline):
    model = Progress
    extra = 0


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display  = ['name', 'grade', 'classroom', 'register_no', 'created_at']
    search_fields = ['name', 'classroom__name', 'register_no']
    list_filter   = ['grade', 'classroom']
    inlines       = [ProgressInline, SavedDataInline]


@admin.register(SavedData)
class SavedDataAdmin(admin.ModelAdmin):
    list_display  = ['student', 'page_key', 'saved_at']
    list_filter   = ['page_key']
    search_fields = ['student__name']


@admin.register(Progress)
class ProgressAdmin(admin.ModelAdmin):
    list_display  = ['student', 'current_step', 'star_count', 'updated_at']
    search_fields = ['student__name']
