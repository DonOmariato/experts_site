from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.views.generic import  View
from django.shortcuts import get_object_or_404
import json
from .models import Projects,ProjectImage
# Create your views here.

class ProjectPage(View):
    template_name='projects.html'

    def get(self,request):
        projects=Projects.objects.all()
        context={
            'projects':projects
        }
        return render(request,self.template_name,context)



 
    ##Project managment##
def addProject(request):
    if request.method  == 'POST':
        try:
            name=request.POST.get('projectName')
            location=request.POST.get('projectLocation')
            description =request.POST.get('projectDescription')
            category=request.POST.get('projectCategory')
            images = request.FILES.getlist('projectImages')

            project=Projects.objects.create(
                name=name,
                location=location,
                description=description,
                category=category,
            )

            imgUrls=[]
            for image in images:
                projectImag=ProjectImage.objects.create(
                    project=project,
                    image=image
                )
                imgUrls.append(projectImag.image.url)

            return JsonResponse({
                'status':True,
                'message':'Project added successfully',
                'id':project.id,
                'name':project.name,
                'location':project.location,
                'description':project.description,
                'category':project.category,
                'images':imgUrls
            })
        except Exception as e:
            return JsonResponse({'status':False,'errors': {'server': str(e)}}, status=500)
        
    return JsonResponse({'status':False, 'errors': {'method': 'Invalid request method'}}, status=405) 


def deleteProject(request,projectId):
    if request.method=='POST':
        try:
            #project=Projects.objects.get(id=projectId)
            project = get_object_or_404(Projects, id=projectId)
            for image in project.images.all():
                if image.image:
                    image.image.delete(save=False)
                image.delete()
            project.delete()

            return JsonResponse({'status': True, 'message': 'Project deleted successfully!'})
        
        except Exception as e:
            return JsonResponse({'status':False,'errors': {'server': str(e)}}, status=500)
        
    return JsonResponse({'status':False, 'errors': {'method': 'Invalid request method'}}, status=405)

def filterProjects(request):
    if request.method=='GET':
            category=request.GET.get('category',None)
            
            if category:
                projects=Projects.objects.filter(category=category)
            else:
                 projects = Projects.objects.all()
            
            projectList=[]

            for project in projects:
                projectList.append({
                'id': project.id,
                'name': project.name,
                'location': project.location,
                'category': project.get_category_display(),  
                'description': project.description,
                'image_url': project.images.first().image.url if project.images.exists() else '',  
                'images_count': project.images.count(),
        })

            return JsonResponse({'status': True, 'projects': projectList})

def projectDetail(request, project_id):
    project = get_object_or_404(Projects, id=project_id)
    context = {
        'project': project,
    }
    return render(request, 'projectDetails.html', context)
        
def getProjects(request, projectId):
    if request.method == 'GET':
        project = get_object_or_404(Projects, id=projectId)
        images = [{'id': image.id, 'url': image.image.url} for image in project.images.all()]
        return JsonResponse({
            'status': True,
            'message':'project get successfully.',
            'project': {
                'id': project.id,
                'name': project.name,
                'location': project.location,
                'category': project.category,
                'description': project.description,
                'images': images,
            }
        })
    return JsonResponse({'status': False, 'message': 'Invalid request method.'}, status=400)

def updateProject(request, projectId):
    if request.method == 'POST':
        try:
            project = get_object_or_404(Projects, id=projectId)
            project.name = request.POST.get('name', project.name)
            project.location = request.POST.get('location', project.location)
            project.description = request.POST.get('description', project.description)
            project.category = request.POST.get('category', project.category)
            project.save()

            deleted_images = request.POST.get('deleted_images', '[]')
            deleted_images = json.loads(deleted_images)

            if deleted_images:
                ProjectImage.objects.filter(id__in=deleted_images, project=project).delete()

            if 'images' in request.FILES:
                for image in request.FILES.getlist('images'):
                    ProjectImage.objects.create(project=project, image=image)

            return JsonResponse({
                'status': True,
                'message': 'Project updated successfully!',
                'project': {
                    'id': project.id,
                    'name': project.name,
                    'location': project.location,
                    'category': project.category,
                    'description': project.description,
                    'images': [img.image.url for img in project.images.all()]
                }
            })
        except Exception as e:
            return JsonResponse({'status': False, 'message': str(e)}, status=500)

    return JsonResponse({'status': 'error', 'message': 'Invalid request method'}, status=400)







