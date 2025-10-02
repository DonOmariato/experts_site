from django.db import models

# Create your models here.
class Projects(models.Model):

    CATEGORY_CHOICES = [
       ('structural','Structural Steel'),
       ('light_gauge', 'Light Gauge Steel'),
       ('pre_engineered','Pre Engineered Buildings'),
    ]
    name = models.CharField(max_length=255)
    location = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
   

    def __str__(self):
        return self.name
    
class ProjectImage(models.Model):
    project = models.ForeignKey(
        Projects,
        on_delete=models.CASCADE,
        related_name='images')
    
    image = models.ImageField(upload_to='project_images/')

    def __str__(self):
        return f"Image for {self.project.name}"