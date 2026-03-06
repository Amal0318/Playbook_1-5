from django.urls import path
from . import views

urlpatterns = [
    # Teacher — classroom management
    path('classrooms/',                                         views.classrooms,            name='classrooms'),
    path('classrooms/<int:classroom_id>/',                      views.classroom_detail,      name='classroom-detail'),
    path('classrooms/<int:classroom_id>/performance/',          views.classroom_performance, name='classroom-performance'),

    # Teacher — team management
    path('classrooms/<int:classroom_id>/teams/',                views.teams,                 name='teams'),
    path('classrooms/<int:classroom_id>/teams/<int:team_id>/',  views.team_detail,           name='team-detail'),
    path('classrooms/<int:classroom_id>/teams/<int:team_id>/assign/', views.team_assign,     name='team-assign'),

    # Student — auth
    path('student/login/',                views.student_login,    name='student-login'),

    # Student — own profile
    path('student/me/',                   views.student_me,       name='student-me'),

    # Student — saved playbook data
    path('student/saved/',                views.student_saved_all,  name='student-saved-all'),
    path('student/saved/<str:page_key>/', views.student_saved_page, name='student-saved-page'),

    # Student — progress
    path('student/progress/',             views.student_progress, name='student-progress'),
]
