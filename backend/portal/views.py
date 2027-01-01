from django.contrib.auth.models import User
from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework import mixins, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.decorators import action, api_view
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from .models import Attendance, Enquiry, Leave
from .serializers import AttendanceSerializer, EmployeeSerializer, EnquirySerializer, LeaveSerializer

class Login(ObtainAuthToken):
    throttle_classes = [AnonRateThrottle]

    def post(self, request):
        serializer = self.serializer_class(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'name': user.username, 'is_admin': user.is_staff})

@api_view(['POST'])
def logout(request):
    Token.objects.filter(user=request.user).delete()
    return Response(status=204)

def own_or_all(model, user):
    rows = model.objects.select_related('user')
    return rows if user.is_staff else rows.filter(user=user)

class AttendanceViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    serializer_class = AttendanceSerializer

    def get_queryset(self):
        return own_or_all(Attendance, self.request.user)

    @action(detail=False, methods=['post'])
    def check_in(self, request):
        try:
            with transaction.atomic():
                Attendance.objects.create(user=request.user, date=timezone.localdate(), check_in=timezone.now())
        except IntegrityError:
            raise ValidationError('You have already checked in today.')
        return Response(status=201)

    @action(detail=False, methods=['post'])
    def check_out(self, request):
        updated = Attendance.objects.filter(
            user=request.user, date=timezone.localdate(), check_out=None
        ).update(check_out=timezone.now())
        if not updated:
            raise ValidationError('Check in first, or you have already checked out.')
        return Response(status=200)

class LeaveViewSet(mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    serializer_class = LeaveSerializer

    def get_queryset(self):
        return own_or_all(Leave, self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def decide(self, request, pk=None):
        status = request.data.get('status')
        if status not in ('Approved', 'Rejected'):
            raise ValidationError('Status must be Approved or Rejected.')
        leave = self.get_object()
        leave.status = status
        leave.save(update_fields=['status'])
        return Response(self.get_serializer(leave).data)

class EmployeeViewSet(mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = User.objects.filter(is_staff=False).order_by('username')
    serializer_class = EmployeeSerializer
    permission_classes = [IsAdminUser]

class EnquiryViewSet(mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = Enquiry.objects.all()
    serializer_class = EnquirySerializer

    def get_permissions(self):
        return [AllowAny()] if self.action == 'create' else [IsAuthenticated(), IsAdminUser()]

    def get_throttles(self):
        return [AnonRateThrottle()] if self.action == 'create' else []
