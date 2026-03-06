from rest_framework import serializers
from .models import ClassRoom, Team, Student, SavedData, Progress


# ── Team ──────────────────────────────────────────────────────────────────────

class TeamSerializer(serializers.ModelSerializer):
    student_count = serializers.SerializerMethodField()

    class Meta:
        model  = Team
        fields = ['id', 'name', 'student_count', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_student_count(self, obj):
        return obj.students.count()


# ── ClassRoom ─────────────────────────────────────────────────────────────────

class ClassRoomSerializer(serializers.ModelSerializer):
    student_count = serializers.SerializerMethodField()
    teams         = TeamSerializer(many=True, read_only=True)

    class Meta:
        model  = ClassRoom
        fields = ['id', 'name', 'class_code', 'student_count', 'teams', 'created_at']
        read_only_fields = ['id', 'class_code', 'created_at']

    def get_student_count(self, obj):
        return obj.students.count()


# ── Progress ──────────────────────────────────────────────────────────────────

class ProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Progress
        fields = ['current_step', 'star_count', 'updated_at']
        read_only_fields = ['updated_at']


# ── SavedData ─────────────────────────────────────────────────────────────────

class SavedDataSerializer(serializers.ModelSerializer):
    class Meta:
        model  = SavedData
        fields = ['page_key', 'data', 'saved_at']
        read_only_fields = ['saved_at']


# ── Student ───────────────────────────────────────────────────────────────────

class StudentSerializer(serializers.ModelSerializer):
    progress   = ProgressSerializer(read_only=True)
    saved_data = SavedDataSerializer(many=True, read_only=True)
    team_name  = serializers.CharField(source='team.name', read_only=True, default=None)
    classroom_name = serializers.CharField(source='classroom.name', read_only=True)

    class Meta:
        model  = Student
        fields = [
            'id', 'name', 'grade', 'register_no',
            'parent_name', 'teacher_name', 'photo',
            'classroom_name', 'team', 'team_name',
            'created_at', 'progress', 'saved_data',
        ]
        read_only_fields = ['id', 'created_at', 'team_name', 'classroom_name']


class StudentCreateSerializer(serializers.Serializer):
    """Used when a student logs in / self-registers via class code."""
    name        = serializers.CharField(max_length=150)
    class_code  = serializers.CharField(max_length=6)
    grade       = serializers.IntegerField(min_value=1, max_value=5)
    register_no = serializers.CharField(max_length=50,  required=False, default='')
    parent_name = serializers.CharField(max_length=150, required=False, default='')
    teacher_name = serializers.CharField(max_length=150, required=False, default='')
    photo        = serializers.CharField(required=False, default='')

    def validate_class_code(self, value):
        try:
            return ClassRoom.objects.get(class_code=value.upper())
        except ClassRoom.DoesNotExist:
            raise serializers.ValidationError('Class code not found.')

    def create(self, validated_data):
        classroom = validated_data.pop('class_code')   # now a ClassRoom instance
        student, created = Student.objects.get_or_create(
            classroom=classroom,
            name=validated_data['name'],
            defaults={
                'grade':        validated_data.get('grade', 1),
                'register_no':  validated_data.get('register_no', ''),
                'parent_name':  validated_data.get('parent_name', ''),
                'teacher_name': validated_data.get('teacher_name', ''),
                'photo':        validated_data.get('photo', ''),
            }
        )
        # Ensure a Progress row exists
        Progress.objects.get_or_create(student=student)
        return student, created
