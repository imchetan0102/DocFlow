from django.urls import path
from . import views

# urlpatterns = [
#     path('urls/', views.url_list_create, name='url-list-create'),
#     path('<str:short_code>/', views.redirect_url, name='redirect-url'),
#     path('urls/<int:pk>/', views.url_detail, name='url-detail'),
#     path('urls/<int:pk>/analytics/', views.url_analytics, name='url-analytics'),
# ]


urlpatterns = [
    path('urls/', views.url_list_create, name='url-list-create'),

    # Public recruiter dashboard
    path('public/dashboard/', views.public_dashboard, name='public-dashboard'),

    path('<str:short_code>/', views.redirect_url, name='redirect-url'),

    path('urls/<int:pk>/', views.url_detail, name='url-detail'),
    path('urls/<int:pk>/analytics/', views.url_analytics, name='url-analytics'),
]