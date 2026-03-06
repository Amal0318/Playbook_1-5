"""
Playbook API views.

Teacher-facing endpoints (require Teacher JWT):
  POST   /api/classrooms/                          – create classroom
  GET    /api/classrooms/                          – list own classrooms
  GET    /api/classrooms/<id>/                     – classroom detail + students
  DELETE /api/classrooms/<id>/                     – delete classroom

  POST   /api/classrooms/<id>/teams/               – create team
  GET    /api/classrooms/<id>/teams/               – list teams
  PATCH  /api/classrooms/<id>/teams/<tid>/         – rename team
  DELETE /api/classrooms/<id>/teams/<tid>/         – delete team

  POST   /api/classrooms/<id>/teams/<tid>/assign/  – assign students to team
  GET    /api/classrooms/<id>/performance/         – all students + progress

Student-facing endpoints (require Student JWT):
  POST   /api/student/login/
  GET    /api/student/me/
  PATCH  /api/student/me/
  GET    /api/student/saved/
  POST   /api/student/saved/<page_key>/
  GET/PATCH /api/student/progress/
"""
from rest_framework                import status
from rest_framework.decorators     import api_view, permission_classes, authentication_classes
from rest_framework.permissions    import IsAuthenticated, AllowAny
from rest_framework.response       import Response
from rest_framework_simplejwt.authentication import JWTAuthentication

from .authentication import StudentJWTAuthentication, create_student_token
from .models          import ClassRoom, Team, Student, SavedData, Progress, PAGE_KEYS
from .serializers     import (
    ClassRoomSerializer,
    TeamSerializer,
    StudentSerializer,
    StudentCreateSerializer,
    SavedDataSerializer,
    ProgressSerializer,
)


# ── helpers ───────────────────────────────────────────────────────────────────

def _is_teacher(request):
    from accounts.models import Teacher
    return isinstance(request.user, Teacher)


def _teacher_required(request):
    if not _is_teacher(request):
        return Response({'detail': 'Teacher access required.'},
                        status=status.HTTP_403_FORBIDDEN)


def _student_required(request):
    if not isinstance(request.user, Student):
        return Response({'detail': 'Student access required.'},
                        status=status.HTTP_403_FORBIDDEN)


# ── Classroom views ───────────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def classrooms(request):
    """GET  → list teacher's classrooms
       POST → create a new classroom"""
    err = _teacher_required(request)
    if err:
        return err

    if request.method == 'GET':
        qs = ClassRoom.objects.filter(teacher=request.user).order_by('-created_at')
        return Response(ClassRoomSerializer(qs, many=True).data)

    serializer = ClassRoomSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(teacher=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'DELETE'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def classroom_detail(request, classroom_id):
    """GET → classroom info + student list  |  DELETE → remove classroom"""
    err = _teacher_required(request)
    if err:
        return err

    try:
        room = ClassRoom.objects.get(pk=classroom_id, teacher=request.user)
    except ClassRoom.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        room.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    students = Student.objects.filter(classroom=room).prefetch_related(
        'progress', 'saved_data'
    )
    return Response({
        'classroom': ClassRoomSerializer(room).data,
        'students':  StudentSerializer(students, many=True).data,
    })


# ── Team views ────────────────────────────────────────────────────────────────

def _get_room(request, classroom_id):
    """Return (room, error_response) for teacher-owned classroom."""
    try:
        return ClassRoom.objects.get(pk=classroom_id, teacher=request.user), None
    except ClassRoom.DoesNotExist:
        return None, Response({'detail': 'Classroom not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET', 'POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def teams(request, classroom_id):
    """GET → list teams in classroom  |  POST → create a team."""
    err = _teacher_required(request)
    if err:
        return err
    room, err = _get_room(request, classroom_id)
    if err:
        return err

    if request.method == 'GET':
        return Response(TeamSerializer(room.teams.all(), many=True).data)

    serializer = TeamSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(classroom=room)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH', 'DELETE'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def team_detail(request, classroom_id, team_id):
    """PATCH → rename team  |  DELETE → delete team."""
    err = _teacher_required(request)
    if err:
        return err
    room, err = _get_room(request, classroom_id)
    if err:
        return err

    try:
        team = Team.objects.get(pk=team_id, classroom=room)
    except Team.DoesNotExist:
        return Response({'detail': 'Team not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        team.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    serializer = TeamSerializer(team, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def team_assign(request, classroom_id, team_id):
    """
    POST /api/classrooms/<id>/teams/<tid>/assign/
    Body: { student_ids: [1, 2, 3] }
    Assigns those students to the team (replaces their previous team).
    """
    err = _teacher_required(request)
    if err:
        return err
    room, err = _get_room(request, classroom_id)
    if err:
        return err

    try:
        team = Team.objects.get(pk=team_id, classroom=room)
    except Team.DoesNotExist:
        return Response({'detail': 'Team not found.'}, status=status.HTTP_404_NOT_FOUND)

    student_ids = request.data.get('student_ids', [])
    updated = Student.objects.filter(pk__in=student_ids, classroom=room).update(team=team)
    return Response({'assigned': updated, 'team': TeamSerializer(team).data})


@api_view(['GET'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def classroom_performance(request, classroom_id):
    """
    GET /api/classrooms/<id>/performance/
    Returns all students with their progress and saved data — teacher dashboard view.
    Optionally filter by team: ?team_id=<id>
    """
    err = _teacher_required(request)
    if err:
        return err
    room, err = _get_room(request, classroom_id)
    if err:
        return err

    qs = Student.objects.filter(classroom=room).select_related(
        'progress', 'team'
    ).prefetch_related('saved_data')

    team_id = request.query_params.get('team_id')
    if team_id:
        qs = qs.filter(team_id=team_id)

    # Build summary: one row per student
    data = []
    for student in qs:
        progress   = getattr(student, 'progress', None)
        saved_keys = [sd.page_key for sd in student.saved_data.all()]
        data.append({
            'id':           student.id,
            'name':         student.name,
            'grade':        student.grade,
            'register_no':  student.register_no,
            'team':         {'id': student.team.id, 'name': student.team.name} if student.team else None,
            'current_step': progress.current_step if progress else 1,
            'star_count':   progress.star_count   if progress else 0,
            'pages_saved':  saved_keys,
            'completion_pct': round(len(saved_keys) / 7 * 100),
        })

    return Response({
        'classroom': ClassRoomSerializer(room).data,
        'students':  data,
    })


# ── Student auth ──────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def student_login(request):
    """
    POST /api/student/login/
    Body: { name, class_code, grade, register_no?, parent_name?, teacher_name?, photo? }
    Returns student JWT + full student profile.
    Creates the student record if it doesn't exist yet.
    """
    serializer = StudentCreateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    student, created = serializer.save()
    return Response(
        {
            **create_student_token(student),
            'student': StudentSerializer(student).data,
            'created': created,
        },
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )


# ── Student profile ───────────────────────────────────────────────────────────

@api_view(['GET', 'PATCH'])
@authentication_classes([StudentJWTAuthentication])
@permission_classes([IsAuthenticated])
def student_me(request):
    """GET / PATCH own profile."""
    err = _student_required(request)
    if err:
        return err
    student = request.user

    if request.method == 'GET':
        return Response(StudentSerializer(student).data)

    # PATCH — only allow safe profile fields
    allowed = {'grade', 'register_no', 'parent_name', 'teacher_name', 'photo'}
    data = {k: v for k, v in request.data.items() if k in allowed}
    serializer = StudentSerializer(student, data=data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ── Saved data ────────────────────────────────────────────────────────────────

@api_view(['GET'])
@authentication_classes([StudentJWTAuthentication])
@permission_classes([IsAuthenticated])
def student_saved_all(request):
    """GET /api/student/saved/ — all 7 saved pages + progress."""
    err = _student_required(request)
    if err:
        return err
    student = request.user

    saved = {s.page_key: s.data for s in student.saved_data.all()}
    progress, _ = Progress.objects.get_or_create(student=student)

    return Response({
        'saved_data':    saved,
        'current_step':  progress.current_step,
        'star_count':    progress.star_count,
    })


@api_view(['GET', 'POST'])
@authentication_classes([StudentJWTAuthentication])
@permission_classes([IsAuthenticated])
def student_saved_page(request, page_key):
    """
    GET  /api/student/saved/<page_key>/  – fetch saved data for one page
    POST /api/student/saved/<page_key>/  – save / overwrite data for one page
                                           also increments star_count & current_step
    """
    err = _student_required(request)
    if err:
        return err

    if page_key not in PAGE_KEYS:
        return Response({'detail': 'Unknown page key.'}, status=status.HTTP_400_BAD_REQUEST)

    student = request.user

    if request.method == 'GET':
        try:
            sd = SavedData.objects.get(student=student, page_key=page_key)
            return Response(SavedDataSerializer(sd).data)
        except SavedData.DoesNotExist:
            return Response({'page_key': page_key, 'data': {}})

    # POST — upsert saved data
    sd, created = SavedData.objects.update_or_create(
        student=student, page_key=page_key,
        defaults={'data': request.data.get('data', request.data)}
    )

    # Update progress
    step_map = {
        'challenge': 1, 'empathize': 2, 'findUser': 3,
        'feelings': 4, 'ideate': 5, 'validate': 6, 'bestIdea': 7,
    }
    progress, _ = Progress.objects.get_or_create(student=student)
    new_step = step_map.get(page_key, 0) + 1
    if new_step > progress.current_step:
        progress.current_step = new_step
    progress.star_count += 1
    progress.save()

    return Response(
        {
            **SavedDataSerializer(sd).data,
            'current_step': progress.current_step,
            'star_count':   progress.star_count,
        },
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )


# ── Progress ──────────────────────────────────────────────────────────────────

@api_view(['GET', 'PATCH'])
@authentication_classes([StudentJWTAuthentication])
@permission_classes([IsAuthenticated])
def student_progress(request):
    """GET / PATCH current_step and star_count."""
    err = _student_required(request)
    if err:
        return err
    progress, _ = Progress.objects.get_or_create(student=request.user)

    if request.method == 'GET':
        return Response(ProgressSerializer(progress).data)

    serializer = ProgressSerializer(progress, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
