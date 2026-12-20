from django.contrib import admin
from .models import ShortURL

@admin.register(ShortURL)
class ShortURLAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'original_url',
        'short_code',
        'owner',
        'click_count',
        'is_active',
        'created_at',
        'expires_at',
    )

    list_filter = ('is_active', 'created_at')
    search_fields = ('original_url', 'short_code', 'owner__username')