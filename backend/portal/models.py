from django.conf import settings
from django.db import models

class Attendance(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    date = models.DateField()
    check_in = models.DateTimeField()
    check_out = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-date']
        constraints = [models.UniqueConstraint(fields=['user', 'date'], name='one_record_per_day')]

class Leave(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    type = models.CharField(max_length=20, choices=[(t, t) for t in ('Casual', 'Sick', 'Other')])
    from_date = models.DateField()
    to_date = models.DateField()
    reason = models.CharField(max_length=500)
    status = models.CharField(max_length=10, default='Pending')

    class Meta:
        ordering = ['-from_date']

class Enquiry(models.Model):
    kind = models.CharField(max_length=12, choices=[('enquiry', 'Enquiry'), ('application', 'Application')])
    name = models.CharField(max_length=100)
    email = models.EmailField()
    details = models.JSONField()
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created']
