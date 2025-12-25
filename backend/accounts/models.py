from django.contrib.auth.models import AbstractUser
from django.db import models
from django.contrib.auth import get_user_model
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator, RegexValidator

class User(AbstractUser):
    email = models.EmailField(unique=True)
    course = models.CharField(max_length=100, null=True, blank=True)
    sem = models.PositiveIntegerField(null=True, blank=True)

    contact_number = models.CharField(
        max_length=15,
        null=True,
        blank=True,
        validators=[RegexValidator(regex=r'^\+?\d{9,15}$', message='Enter a valid phone number')]
    )

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']  # still needed

    def __str__(self):
        return self.email
    
class Course(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name

from django.conf import settings

class Book(models.Model):
    title = models.CharField(max_length=255)
    author = models.CharField(max_length=255)
    published_date = models.DateField()
    isbn = models.CharField(max_length=13, unique=True)
    description = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='book_images/', blank=True, null=True)
    rs = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='books', null=True)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='books', null=True, blank=True)  # updated here

    def __str__(self):
        return self.title
from django.conf import settings  # for referencing User model

class Order(models.Model):
    PAYMENT_CHOICES = [
        ('upi', 'UPI'),
        ('credit', 'Credit Card'),
        ('cod', 'Cash on Delivery'),
    ]

    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Shipping', 'Shipping'),
        ('Delivered', 'Delivered'),
    ]

    buyer = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='orders',
        null=True, blank=True
    )
    buyer_name = models.CharField(max_length=100, null=True, blank=True)  # optional, can keep for flexibility
    buyer_address = models.TextField(null=True, blank=True)
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='orders', null=True)
    payment_method = models.CharField(max_length=50, choices=PAYMENT_CHOICES, null=True)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Pending', null=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True)
    rating = models.FloatField(null=True, blank=True, validators=[MinValueValidator(1), MaxValueValidator(5)])
    rating_message = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"{self.book.title} ordered by {self.buyer_name or (self.buyer.email if self.buyer else 'Unknown')}"

    # Convenient properties to access buyer's email and contact_number directly
    @property
    def buyer_email(self):
        return self.buyer.email if self.buyer else None

    @property
    def buyer_contact(self):
        return self.buyer.contact_number if self.buyer else None

    # Status update methods
    def approve_order(self):
        self.status = 'Approved'
        self.save()

    def ship_order(self):
        if self.status == 'Approved':
            self.status = 'Shipping'
            self.save()

    def deliver_order(self):
        if self.status == 'Shipping':
            self.status = 'Delivered'
            self.save()
    
    def save(self, *args, **kwargs):
        if not self.buyer and self.buyer_name:
            User = get_user_model()
            self.buyer = (
                User.objects.filter(username=self.buyer_name).first()
                or User.objects.filter(email=self.buyer_name).first()
            )
        super().save(*args, **kwargs)
