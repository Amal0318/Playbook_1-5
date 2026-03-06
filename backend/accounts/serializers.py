from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import Teacher


class TeacherRegisterSerializer(serializers.ModelSerializer):
    password  = serializers.CharField(write_only=True, min_length=6)
    password2 = serializers.CharField(write_only=True, label='Confirm password')

    class Meta:
        model  = Teacher
        fields = ['email', 'username', 'first_name', 'last_name',
                  'school_name', 'password', 'password2']

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({'password2': 'Passwords do not match.'})
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        teacher  = Teacher(**validated_data)
        teacher.set_password(password)
        teacher.save()
        return teacher


class TeacherLoginSerializer(serializers.Serializer):
    email    = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        teacher = authenticate(username=data['email'], password=data['password'])
        if not teacher:
            raise serializers.ValidationError('Invalid email or password.')
        if not teacher.is_active:
            raise serializers.ValidationError('Account is disabled.')
        data['teacher'] = teacher
        return data


class TeacherProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Teacher
        fields = ['id', 'email', 'username', 'first_name',
                  'last_name', 'school_name']
        read_only_fields = ['id', 'email']
