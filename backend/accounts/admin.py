from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Book, Order, Course

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = (
        "username", "email", "course", "sem", "contact_number",
        "is_staff", "is_active",
    )
    search_fields = ("username", "email", "course", "contact_number")
    ordering = ("username",)

    fieldsets = UserAdmin.fieldsets + (
        (None, {"fields": ("course", "sem", "contact_number")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        (None, {"fields": ("course", "sem", "contact_number")}),
    )

admin.site.register(Course)

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "buyer_name", "buyer_email", "buyer_contact",
        "book", "buyer_address", "created_at",
        "status", "rating", "rating_message",
    )
    search_fields = (
        "buyer_name", "book__title", "buyer_address",
        "rating", "rating_message",
    )
    list_filter = ("book", "status")
    ordering = ("-created_at",)

    readonly_fields = (
        "buyer", "buyer_name", "buyer_email", "buyer_contact", 
        "book", "buyer_address", "created_at", "payment_method", 
        "rating", "rating_message",
    )

    fields = (
        "buyer_name", "buyer_email", "buyer_contact",
        "book", "buyer_address", "payment_method",
        "created_at", "status", "rating", "rating_message",
    )

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_staff and not request.user.is_superuser:
            return qs.filter(book__user=request.user)
        return qs

    def save_model(self, request, obj, form, change):
        if not obj.buyer and obj.buyer_name:
            try:
                obj.buyer = User.objects.get(username=obj.buyer_name)
            except User.DoesNotExist:
                obj.buyer = None
        super().save_model(request, obj, form, change)

    @admin.display(description="Buyer Email")
    def buyer_email(self, obj):
        return getattr(obj.buyer, "email", None) or "—"

    @admin.display(description="Buyer Contact")
    def buyer_contact(self, obj):
        return getattr(obj.buyer, "contact_number", None) or "—"


class OrderInline(admin.TabularInline):
    model = Order
    fields = ("buyer_name", "buyer_email", "buyer_contact", "status", "created_at")
    readonly_fields = fields
    extra = 0
    can_delete = False

@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    exclude = ("user",)
    list_display = ("title", "author", "published_date", "user", "course")
    inlines = [OrderInline]

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_staff and not request.user.is_superuser:
            return qs.filter(user=request.user)
        return qs

    def save_model(self, request, obj, form, change):
        if not obj.user:
            obj.user = request.user
        obj.save()


admin.site.site_header = "Student Book Support Hub Dashboard"
admin.site.site_title  = "Student Book Support Hub Admin"
admin.site.index_title = "Welcome to the Student Book Support Hub Panel"
admin.site.site_url    = "http://localhost:3000/login/website"
