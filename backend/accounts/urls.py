from django.urls import path
from .views import RegisterView, CustomTokenObtainPairView, course_list, OrderListView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('courses/', course_list, name='course-list'),
    path('orders/<str:username>/', OrderListView.as_view(), name='order-list'),
]


