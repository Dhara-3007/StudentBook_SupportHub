from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Book, Course, Book,Order

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'course', 'sem']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User(
            email=validated_data['email'],
            username=validated_data['username'],
            course=validated_data.get('course'),
            sem=validated_data.get('sem'),
        )
        user.set_password(validated_data['password'])
        user.save()
        return user
from rest_framework import serializers

# accounts/serializers.py
from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = [
            'username',
            'email',
            'password',
            'course',
            'sem',
            'contact_number',  # 👈 added
        ]
        extra_kwargs = {
            'password': {'write_only': True},
        }

    def create(self, validated_data):
        # Using create_user ensures password hashing & default flags
        user = User.objects.create_user(
            username        = validated_data['username'],
            email           = validated_data['email'],
            password        = validated_data['password'],
            course          = validated_data.get('course'),
            sem             = validated_data.get('sem'),
            contact_number  = validated_data.get('contact_number'),
        )
        return user

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['id', 'name']  # Add more fields if needed

class BookSerializer(serializers.ModelSerializer):
    course = CourseSerializer(read_only=True)
    image = serializers.SerializerMethodField()
    user = serializers.CharField(source='user.username', read_only=True)  # Add this line

    def get_image(self, obj):
        request = self.context.get('request')
        if obj.image:
            return request.build_absolute_uri(obj.image.url)
        return None

   
    class Meta:
        model = Book
        fields = ['id', 'title', 'author', 'published_date', 'isbn', 'description', 'image', 'rs', 'user', 'course']


class OrderSerializer(serializers.ModelSerializer):
    book_title = serializers.ReadOnlyField(source='book.title')
    book_price = serializers.ReadOnlyField(source='book.rs')
    book_image = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'book', 'book_title', 'book_price', 'book_image',
            'created_at', 'buyer_name', 'buyer_address', 'payment_method', 'status',
            'rating', 'rating_message'
        ]

    def get_book_image(self, obj):
        request = self.context.get('request')
        if obj.book and obj.book.image:
            return request.build_absolute_uri(obj.book.image.url)
        return None

    def validate_payment_method(self, value):
        valid_methods = dict(Order.PAYMENT_CHOICES).keys()
        if value not in valid_methods:
            raise serializers.ValidationError("Invalid payment method.")
        return value

# accounts/serializers.py
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Add extra fields to token if needed
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['username'] = self.user.username  # ✅ Add username to response
        return data
