from django.contrib import admin
from .models import Attendance, Enquiry, Leave

admin.site.register([Attendance, Leave, Enquiry])
