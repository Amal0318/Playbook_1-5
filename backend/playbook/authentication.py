"""
Custom JWT authentication for students.
Students get their own JWT (type='student') that encodes their student_id,
separate from the Teacher (type='teacher') tokens issued by SimpleJWT.
"""
import time
from django.conf import settings
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
import jwt

from .models import Student


def create_student_token(student: Student) -> dict:
    """Return access + refresh token pair for a student."""
    refresh = RefreshToken()
    refresh['token_type'] = 'student'
    refresh['student_id'] = student.id
    return {
        'refresh': str(refresh),
        'access':  str(refresh.access_token),
    }


class StudentJWTAuthentication(BaseAuthentication):
    """
    Reads Bearer token, decodes it, verifies token_type == 'student',
    and returns the corresponding Student object as request.user.
    """
    def authenticate(self, request):
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return None

        raw_token = auth_header.split(' ', 1)[1]
        try:
            payload = jwt.decode(
                raw_token,
                settings.SECRET_KEY,
                algorithms=['HS256'],
            )
        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed('Student token has expired.')
        except jwt.InvalidTokenError:
            raise AuthenticationFailed('Invalid student token.')

        if payload.get('token_type') != 'student':
            return None   # let Teacher JWT auth handle it

        student_id = payload.get('student_id')
        try:
            student = Student.objects.select_related('progress', 'classroom').get(pk=student_id)
        except Student.DoesNotExist:
            raise AuthenticationFailed('Student not found.')

        return (student, raw_token)
