from django.urls import path
from projects.views import *

urlpatterns=[
    path('',ProjectPage.as_view(),name='project_page'),
    path('addProject/',addProject,name='addProject'),
    path('deleteProject/<int:projectId>/',deleteProject,name='deleteProject'),
    path('filterProjects/',filterProjects,name='filterProjects'),
    path('projectDetail/<int:project_id>/', projectDetail, name='projectDetail'),
    path('getProjects/<int:projectId>/', getProjects, name='getProjects'),
    path('updateProject/<int:projectId>/', updateProject, name='updateProject'),



]