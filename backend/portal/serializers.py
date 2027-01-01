from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import Attendance, Enquiry, Leave

class AttendanceSerializer(serializers.ModelSerializer):
    employee = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Attendance
        fields = ['id', 'employee', 'date', 'check_in', 'check_out']

class LeaveSerializer(serializers.ModelSerializer):
    employee = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Leave
        fields = ['id', 'employee', 'type', 'from_date', 'to_date', 'reason', 'status']
        read_only_fields = ['status']

    def validate(self, data):
        if data['to_date'] < data['from_date']:
            raise serializers.ValidationError('The end date must be on or after the start date.')
        return data

class EmployeeSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password']

    def create(self, data):
        return User.objects.create_user(**data)

class EnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = Enquiry
        fields = ['id', 'kind', 'name', 'email', 'details', 'created']

    def validate_details(self, value):
        if not isinstance(value, dict) or len(str(value)) > 3000:
            raise serializers.ValidationError('Details are missing or too long.')
        return value
