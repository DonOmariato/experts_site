from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.views.generic import  View
from .models import CustomAdmin
from projects.models import Projects,ProjectImage
from .models import ContactInfo
# Create your views here.


class DashBoard(View):
    template_name='dashboard.html'
    
    def get(self,request):
        admins=CustomAdmin.objects.all()
        projects=Projects.objects.all()
        contact = ContactInfo.get_solo_instance()
        context={
            'admins':admins,
            'projects':projects,
            'contact':contact,
        }
        return render(request,self.template_name,context)
    

#  admin mangment
def addAdmin(request):
    if request.method == 'POST':  
        try:
            username = request.POST.get('username')
            email = request.POST.get('email')
            password = request.POST.get('password')

            errors = {}

            if not username:
                errors['username'] = 'Username is required'
            elif CustomAdmin.objects.filter(username=username).exists():
                errors['username'] = 'Username already exists'

            if not email:
                errors['email'] = 'Email is required'
            elif CustomAdmin.objects.filter(email=email).exists():
                errors['email'] = 'Email already exists'

            if not password:
                errors['password'] = 'Password is required'

            if errors:
                return JsonResponse({'status': False, 'errors': errors})

            user = CustomAdmin.objects.create_user(
                username=username,
                email=email,
                password=password
            )
            user.save()

            return JsonResponse({
                'status': True,
                'message': 'Admin created successfully',
                'admin':{
                    'id': user.id,
                    'username': user.username,
                    'email': user.email
                       }
                })

        except Exception as e:
            return JsonResponse({'status': False, 'errors': {'server': str(e)}}, status=500)

    return JsonResponse({'status': False, 'errors': {'method': 'Invalid request method'}}, status=405)

def deleteAdmin(request,adminId):
    if request.method == 'POST':
        try:
            if CustomAdmin.objects.count() == 1:
                return JsonResponse({'status':False,'message':'Cannot delete the last admin.'})
            
            admin=CustomAdmin.objects.get(id=adminId)
            admin.delete()

            return JsonResponse({'status':True,'message':'Admin User deleted successfully.'})
        
        except Exception as e:
            return JsonResponse({'status':False,'errors': {'server': str(e)}}, status=500)
        
    return JsonResponse({'status':False, 'errors': {'method': 'Invalid request method'}}, status=405)

def getAdmin(request,adminId):
    if request.method == 'GET':
        try:
            admin = CustomAdmin.objects.values('id', 'username', 'email').get(id=adminId)
            return JsonResponse({
                'status':True,
                'message':'Admin found successfully.',
                'admin':admin
            })
        except CustomAdmin.DoesNotExist:
             return JsonResponse({'status': False, 'message': 'Admin not found.'})
        
    return JsonResponse({'status':False,'message':'Invalied request method.'})

def updateAdmin(request,adminId):
    if request.method=='POST':
        try:
            admin=CustomAdmin.objects.get(id=adminId)

            admin.username=request.POST.get('Edit-username',admin.username)
            admin.email=request.POST.get('Edit-email',admin.email)
            newPassword=request.POST.get('Edit-password')

            if  newPassword:
                admin.set_password(newPassword)

            admin.save()
        
            return JsonResponse({
                'status':True,
                'message':'Admin updated successfully.',
                'admin': {
                    'id': admin.id,
                    'username': admin.username,
                    'email': admin.email
                }
            })
        
        except CustomAdmin.DoesNotExist:
                 return JsonResponse({
                     'status': False,
                     'message': 'Admin not found.'
            })
        except Exception as e:
            return JsonResponse({
                'status': False,
                'message': f'Error updating admin: {str(e)}'
            })
    return JsonResponse({
         'status': False,
         'message': 'Invalid request method.'
    })


#contact_info

def contactInfo(request):
    if request.method == "POST":
        contact = ContactInfo.get_solo_instance()  # لازم تجيب الـ instance أولاً

        contact.email = request.POST.get("email1")
        contact.phone1 = request.POST.get("phone1")
        contact.phone2 = request.POST.get("phone2")
        contact.address = request.POST.get("address")
        contact.facebook = request.POST.get("facebook")
        contact.instagram = request.POST.get("instagram")
        contact.linkedin = request.POST.get("linkedin")
        contact.whatsapp = request.POST.get("whatsapp")
        contact.save()

        return JsonResponse({
            'status': True, 
            'message': 'Contact info updated',
            'data': {
                'email': contact.email,
                'phone1': contact.phone1,
                'phone2': contact.phone2,
                'address': contact.address,
                'facebook': contact.facebook,
                'instagram': contact.instagram,
                'linkedin': contact.linkedin,
                'whatsapp': contact.whatsapp,
            }
        })

    return JsonResponse({
        'status': False,
        'message': 'Invalid request method.'
    })


   
 