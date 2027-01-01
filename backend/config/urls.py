from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from portal import views

router = DefaultRouter()
router.register('attendance', views.AttendanceViewSet, basename='attendance')
router.register('leaves', views.LeaveViewSet, basename='leaves')
router.register('employees', views.EmployeeViewSet, basename='employees')
router.register('enquiries', views.EnquiryViewSet, basename='enquiries')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/login/', views.Login.as_view()),
    path('api/logout/', views.logout),
    path('api/', include(router.urls)),
]
