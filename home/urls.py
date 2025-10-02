from django.urls import path
from home.views import *

urlpatterns = [
    path('',HomePage.as_view(),name='home_page'),
    path('about/',about_page,name='about_page'),
]