from django.urls import path
from dashboard.views import *

urlpatterns=[
    path('',DashBoard.as_view(),name='admin_page'),
    path('addAdmin/',addAdmin,name='addAdmin'),
    path('deleteAdmin/<int:adminId>/',deleteAdmin,name='deleteAdmin'),
    path('getAdmin/<int:adminId>/',getAdmin,name='getAdmin'),
    path('updateAdmin/<int:adminId>/',updateAdmin,name='updateAdmin'),
    path('contactInfo/',contactInfo, name='contactInfo'),

]