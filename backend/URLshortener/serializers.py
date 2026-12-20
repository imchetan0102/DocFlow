from rest_framework import serializers
from .models import ShortURL
import random
import string
import re
from django.utils import timezone

class ShortURLSerializer(serializers.ModelSerializer):
    short_code = serializers.CharField(
        required=False,
        max_length=10,
        validators=[]
    )
    class Meta:
        model = ShortURL
        fields = "__all__"
        # read_only_fields = ['short_code', 'click_count', 'created_at']
        read_only_fields = ['click_count', 'created_at', 'owner']
        extra_kwargs = {}


    def validate_short_code(self, value):
        if not re.match(r'^[a-zA-Z0-9-]+$', value):
            raise serializers.ValidationError(
                "Short code can contain only letters, numbers and hyphens."
            )
        if ShortURL.objects.filter(short_code=value).exists():
            raise serializers.ValidationError(
                "This short code already exists. Please choose another one."
        )
        return value




    def validate_expires_at(self, value):

        if value and value <= timezone.now():
            raise serializers.ValidationError(
                "Expiration date must be in the future."
        )
        return value




    def create(self, validated_data):

        if not validated_data.get('short_code'):

            while True:
                short_code = ''.join(
                    random.choices(
                        string.ascii_letters + string.digits,
                        k=8
                    )
                )

                if not ShortURL.objects.filter(short_code=short_code).exists():
                    break

            validated_data['short_code'] = short_code

        # IMPORTANT: This return must be outside the if block
        return ShortURL.objects.create(**validated_data)


    def validate_original_url(self, value):

        if not value.startswith(('http://', 'https://')):
            raise serializers.ValidationError(
                "URL must start with http:// or https://"
            )
        return value