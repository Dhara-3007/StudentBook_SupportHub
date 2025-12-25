# /backend/urls.py

from django.contrib import admin
from django.urls import path, include
from accounts.views import book_list,create_order,order_history,submit_rating, course_list
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/accounts/', include('accounts.urls')),
    path('books/', book_list, name='book-list'),
    # path('courses/', course_list, name='course-list'), 
    path('buy/<int:book_id>/', create_order, name='create_order'),
    #path('orders/<str:username>/', order_history, name='order_history'),
    path('orders/rate/<int:order_id>/', submit_rating, name='submit_rating'),

]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
