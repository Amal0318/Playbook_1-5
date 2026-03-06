from rest_framework             import status
from rest_framework.decorators  import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response    import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    TeacherRegisterSerializer,
    TeacherLoginSerializer,
    TeacherProfileSerializer,
)


def _tokens_for(teacher):
    refresh = RefreshToken.for_user(teacher)
    return {
        'refresh': str(refresh),
        'access':  str(refresh.access_token),
    }


@api_view(['POST'])
@permission_classes([AllowAny])
def teacher_register(request):
    """POST /api/auth/register/  — create teacher account."""
    serializer = TeacherRegisterSerializer(data=request.data)
    if serializer.is_valid():
        teacher = serializer.save()
        return Response(
            {**_tokens_for(teacher),
             'teacher': TeacherProfileSerializer(teacher).data},
            status=status.HTTP_201_CREATED
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def teacher_login(request):
    """POST /api/auth/login/  — obtain JWT tokens."""
    serializer = TeacherLoginSerializer(data=request.data)
    if serializer.is_valid():
        teacher = serializer.validated_data['teacher']
        return Response({
            **_tokens_for(teacher),
            'teacher': TeacherProfileSerializer(teacher).data,
        })
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def teacher_profile(request):
    """GET/PATCH /api/auth/profile/  — view or update own profile."""
    if request.method == 'GET':
        return Response(TeacherProfileSerializer(request.user).data)

    serializer = TeacherProfileSerializer(
        request.user, data=request.data, partial=True
    )
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
