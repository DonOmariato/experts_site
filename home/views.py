from django.shortcuts import render
from django.views.generic import  View
from projects.models import Projects,ProjectImage
from dashboard.models import ContactInfo
# Create your views here.

class HomePage(View):
    template_name='index.html'
    def get(self,request):
        contact = ContactInfo.get_solo_instance()
        categories = ['structural', 'light_gauge', 'pre_engineered']
        latestProjects = {}

        for cat in categories:
            latest_project = Projects.objects.filter(category=cat).order_by('-id').first()
            latestProjects[cat] = latest_project

        context={
            'latestProjects': latestProjects,
            'contact':contact,
        }
        return render(request,self.template_name,context)
    
def about_page(request):
    return render(request,'about.html')