from django.contrib.auth.models import AbstractUser
from django.db import models

class CustomAdmin(AbstractUser):
    email = models.EmailField(unique=True)

    def __str__(self):
        return self.username
    
class ContactInfo(models.Model):
    email = models.EmailField()
    phone1 = models.CharField(max_length=20)
    phone2 = models.CharField(max_length=20, blank=True, null=True)
    address = models.CharField(max_length=255)
    facebook = models.URLField(blank=True, null=True)
    instagram = models.URLField(blank=True, null=True)
    linkedin = models.URLField(blank=True, null=True)
    whatsapp = models.URLField(blank=True, null=True)

    @staticmethod
    def get_solo_instance():
        instance, created = ContactInfo.objects.get_or_create(pk=1)
        return instance 

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return "Company Contact Info"
