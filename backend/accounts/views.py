from django.contrib.auth import authenticate
from django.contrib.auth.models import update_last_login
from rest_framework import status
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User,Book
from rest_framework import generics
from .serializers import RegisterSerializer, LoginSerializer, UserSerializer,BookSerializer
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.generics import ListAPIView
from rest_framework.pagination import PageNumberPagination

class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({'access': str(refresh.access_token)}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import authenticate
from django.contrib.auth.models import update_last_login
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User,Course
from .serializers import UserSerializer, LoginSerializer,CourseSerializer

class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = authenticate(
                username=serializer.validated_data['username'],
                password=serializer.validated_data['password']
            )
            if user:
                refresh = RefreshToken.for_user(user)
                update_last_login(None, user)
                return Response(
                    {
                        'refresh': str(refresh),
                        'access': str(refresh.access_token),
                        'user': UserSerializer(user).data
                    }
                )
            return Response({'error': 'Invalid Credentials'}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



# views.py

from django.http import JsonResponse
from django.conf import settings
from .models import Book

# def book_list(request):
#     books = Book.objects.all().values('id', 'title', 'author', 'isbn', 'image', 'rs')

 
@api_view(['GET'])
def course_list(request):
    courses = Course.objects.all()
    serializer = CourseSerializer(courses, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def book_list(request):
    course_id = request.query_params.get('course', None)
    if course_id:
        books = Book.objects.filter(course_id=course_id)
    else:
        books = Book.objects.all()

    serializer = BookSerializer(books, many=True, context={'request': request})
    return Response(serializer.data)

from django.shortcuts import get_object_or_404
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from .models import Book, Order

@csrf_exempt  
def create_order(request, book_id):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            buyer_name = data.get('buyerName')
            buyer_address = data.get('buyerAddress')
            payment_method = data.get('paymentMethod')  # <-- Add this line

            book = get_object_or_404(Book, id=book_id)

            order = Order.objects.create(
                buyer_name=buyer_name,
                buyer_address=buyer_address,
                book=book,
                payment_method=payment_method  # <-- Save payment method
            )

            return JsonResponse({'message': 'Order created successfully!'}, status=201)
        
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    
    return JsonResponse({'error': 'Invalid request method'}, status=405)


from rest_framework import viewsets
from .models import Order
from .serializers import OrderSerializer

def order_history(request, username):
    if request.method == 'GET':
        orders = Order.objects.filter(buyer_name=username).order_by('-created_at')
        order_data = []

        for order in orders:
            image_url = request.build_absolute_uri(order.book.image.url) if order.book.image else None

            order_data.append({
                'id': order.id,
                'book_title': order.book.title,
                'book_price': order.book.rs,
                'book_image': image_url,
                'buyer_name': order.buyer_name,
                'buyer_address': order.buyer_address,
                'payment_method': order.payment_method,
                'status': order.status,
                'created_at': order.created_at,
                'rating': order.rating,
            })

        return JsonResponse({'orders': order_data})

from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

from django.shortcuts import render
from django.http import JsonResponse
from .models import Order

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Order
import json

def order_history(request, username):
    if request.method == 'GET':
        orders = Order.objects.filter(buyer_name=username).order_by('-created_at')
        order_data = []

        for order in orders:
            payment_display = order.get_payment_method_display()  # <-- get human-readable label
            order_data.append({
                'id': order.id,
                'book_title': order.book.title,
                'book_price': order.book.rs,
                'book_image': order.book.image.url if order.book.image else '',
                'buyer_name': order.buyer_name,
                'buyer_address': order.buyer_address,
                'payment_method': order.get_payment_method_display(),  # use display label
                'status': order.status,
                'created_at': order.created_at,
                'rating': order.rating,
                'rating_message': order.rating_message,
            })

        return JsonResponse({'orders': order_data})

@csrf_exempt
def submit_rating(request, order_id):
    if request.method == 'POST':
        try:
            # Get the rating and message from the request body
            data = json.loads(request.body)
            rating = data.get('rating')
            message = data.get('message', "")  # Default to empty string if no message is provided
            
            # Fetch the order from the database
            order = Order.objects.get(id=order_id)

            # Check if the order status is "Delivered" before allowing rating
            if order.status != 'Delivered':
                return JsonResponse({'error': 'You can only rate an order once it is delivered.'}, status=400)

            if rating is not None:  # If rating is provided, update it
                order.rating = float(rating)  # Store as float to support fractional ratings
            else:  # If no rating is provided, remove the rating
                order.rating = None  # Set the rating to None to remove it

            order.rating_message = message  # Store the rating message in the order

            # Save the updated order
            order.save()

            # Return a success message
            return JsonResponse({'message': 'Rating and message updated successfully'})

        except Order.DoesNotExist:
            return JsonResponse({'error': 'Order not found.'}, status=404)
        except Exception as e:
            # If any error occurs, return an error response with a 400 status code
            return JsonResponse({'error': str(e)}, status=400)

class BookList(generics.ListAPIView):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        course_id = self.request.query_params.get('course', None)
        if course_id is not None:
            queryset = queryset.filter(course_id=course_id)
        return queryset

class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer

class OrderListView(ListAPIView):
    serializer_class = OrderSerializer

    def get_queryset(self):
        username = self.kwargs['username']
        return Order.objects.filter(buyer_name=username).order_by('-created_at')

class OrderPagination(PageNumberPagination):
    page_size = 5  # or any number you want
    page_size_query_param = 'page_size'  # optional, to allow client to set page size
