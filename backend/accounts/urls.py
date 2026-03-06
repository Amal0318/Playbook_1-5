from django.urls               import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.teacher_register, name='teacher-register'),
    path('login/',    views.teacher_login,    name='teacher-login'),
    path('refresh/',  TokenRefreshView.as_view(), name='token-refresh'),
    path('profile/',  views.teacher_profile,  name='teacher-profile'),
]
