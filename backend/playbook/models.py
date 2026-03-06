import random
import string
from django.db import models
from accounts.models import Teacher


def _gen_class_code():
    """Generate a unique 6-character alphanumeric class code."""
    chars = string.ascii_uppercase + string.digits
    while True:
        code = ''.join(random.choices(chars, k=6))
        if not ClassRoom.objects.filter(class_code=code).exists():
            return code


class ClassRoom(models.Model):
    """
    A classroom owned by a teacher.
    Students join by entering the class_code.
    """
    teacher    = models.ForeignKey(
        Teacher, on_delete=models.CASCADE, related_name='classrooms'
    )
    name       = models.CharField(max_length=200)          # e.g. "Grade 3 – Section A"
    class_code = models.CharField(
        max_length=6, unique=True, default=_gen_class_code, editable=False
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} [{self.class_code}]"


class Team(models.Model):
    """
    A group of students inside a classroom, created by the teacher.
    e.g. "Team Alpha", "Team Rockets"
    """
    classroom  = models.ForeignKey(
        ClassRoom, on_delete=models.CASCADE, related_name='teams'
    )
    name       = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [('classroom', 'name')]

    def __str__(self):
        return f"{self.name} ({self.classroom.name})"


GRADE_CHOICES = [(i, f'Grade {i}') for i in range(1, 6)]

PAGE_KEYS = [
    'challenge',
    'empathize',
    'findUser',
    'feelings',
    'ideate',
    'validate',
    'bestIdea',
]


class Student(models.Model):
    """
    A student who belongs to a classroom (and optionally a team).
    """
    classroom   = models.ForeignKey(
        ClassRoom, on_delete=models.CASCADE, related_name='students'
    )
    team        = models.ForeignKey(
        Team, on_delete=models.SET_NULL, null=True, blank=True, related_name='students'
    )
    name        = models.CharField(max_length=150)
    grade       = models.PositiveSmallIntegerField(choices=GRADE_CHOICES, default=1)
    register_no = models.CharField(max_length=50, blank=True)
    parent_name = models.CharField(max_length=150, blank=True)
    # teacher_name stored on student so it travels with their record
    teacher_name = models.CharField(max_length=150, blank=True)
    # Photo stored as base64 data-URL (small avatar — keep under ~100 KB)
    photo        = models.TextField(blank=True)
    created_at   = models.DateTimeField(auto_now_add=True)

    class Meta:
        # A name must be unique within a classroom
        unique_together = [('classroom', 'name')]

    def __str__(self):
        return f"{self.name} ({self.classroom.name})"


class SavedData(models.Model):
    """
    One row per (student, page_key) — stores JSON data for each playbook page.
    """
    PAGE_KEY_CHOICES = [(k, k) for k in PAGE_KEYS]

    student    = models.ForeignKey(
        Student, on_delete=models.CASCADE, related_name='saved_data'
    )
    page_key   = models.CharField(max_length=20, choices=PAGE_KEY_CHOICES)
    data       = models.JSONField(default=dict)
    saved_at   = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [('student', 'page_key')]

    def __str__(self):
        return f"{self.student.name} – {self.page_key}"


class Progress(models.Model):
    """Tracks current step and star count for a student."""
    student      = models.OneToOneField(
        Student, on_delete=models.CASCADE, related_name='progress'
    )
    current_step = models.PositiveSmallIntegerField(default=1)
    star_count   = models.PositiveIntegerField(default=0)
    updated_at   = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.student.name} – step {self.current_step}, ⭐{self.star_count}"
