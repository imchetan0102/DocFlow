# from django.shortcuts import render

# Create your views here.
# from rest_framework.decorators import api_view
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import ShortURL
from .serializers import ShortURLSerializer
from django.shortcuts import get_object_or_404, redirect

from django.utils import timezone
from django.http import HttpResponseGone
from django.db.models import Q

from .pagination import ShortURLPagination

from drf_spectacular.utils import extend_schema


from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework.permissions import AllowAny
from rest_framework.decorators import api_view, permission_classes



@extend_schema(
    request=ShortURLSerializer,
    responses={201: ShortURLSerializer},
    methods=['POST']
)

@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def url_list_create(request):

    if request.method == 'GET':
        search = request.query_params.get('search')
        urls = ShortURL.objects.all()
        # urls = ShortURL.objects.filter(owner=request.user)
        if search:
            urls = urls.filter(
                Q(short_code__icontains=search) |
                Q(original_url__icontains=search)
            )

        is_active = request.query_params.get('is_active')
        if is_active is not None:
            if is_active.lower() == 'true':
                urls = urls.filter(is_active=True)

            elif is_active.lower() == 'false':
                urls = urls.filter(is_active=False)

        ordering = request.query_params.get('ordering')

        allowed_ordering = [
            'created_at',
            '-created_at',
            'click_count',
            '-click_count'
        ]

        if ordering in allowed_ordering:
            urls = urls.order_by(ordering)

        # serializer = ShortURLSerializer(urls, many=True)
        # return Response(serializer.data, status=status.HTTP_200_OK)
        paginator = ShortURLPagination()

        paginated_urls = paginator.paginate_queryset(urls,request)

        serializer = ShortURLSerializer(paginated_urls, many=True)

        return paginator.get_paginated_response(serializer.data)





    elif request.method == 'POST':
        serializer = ShortURLSerializer(data=request.data)

        if serializer.is_valid():
            # serializer.save()
            if request.user.is_authenticated:
                serializer.save(owner=request.user)
            else:
                User = get_user_model()

                owner = get_object_or_404(
                    User,
                    username=settings.PUBLIC_DASHBOARD_USERNAME
                )

                serializer.save(owner=owner)
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )








@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def url_detail(request, pk):

    url = get_object_or_404(
        ShortURL,
        pk=pk,
        owner=request.user
    )

    if request.method == 'GET':
        serializer = ShortURLSerializer(url)
        return Response(serializer.data, status=status.HTTP_200_OK)

    elif request.method == 'DELETE':
        url.delete()
        return Response(
            {"message": "URL deleted successfully"},
            status=status.HTTP_200_OK
        )





@api_view(['GET'])
@permission_classes([IsAuthenticated])
def url_analytics(request, pk):

    # url = get_object_or_404(ShortURL, pk=pk)
    url = get_object_or_404(ShortURL, pk=pk, owner=request.user)

    is_expired = (
        url.expires_at is not None
        and url.expires_at <= timezone.now()
    )


    analytics = {
        "id": url.id,
        "original_url": url.original_url,
        "short_code": url.short_code,
        "total_clicks": url.click_count,
        "created_at": url.created_at,
        "expires_at": url.expires_at,
        "is_active": url.is_active,
        "is_expired": is_expired
    }

    return Response(analytics, status=status.HTTP_200_OK)







def redirect_url(request, short_code):

    url = get_object_or_404(
        ShortURL,
        short_code=short_code
    )

    # Check whether URL is active
    if not url.is_active:
        return HttpResponseGone("This short URL is inactive.")

    # Check whether the URL has expired
    if url.expires_at and url.expires_at <= timezone.now():
        return HttpResponseGone("This short URL has expired.")

    # Increase click count
    url.click_count += 1
    url.save()

    # Redirect to original URL
    return redirect(url.original_url)



@api_view(['GET'])
@permission_classes([AllowAny])
def public_dashboard(request):
    urls = ShortURL.objects.all().order_by('-created_at')

    total_links = urls.count()
    total_clicks = sum(url.click_count for url in urls)
    active_links = urls.filter(is_active=True).count()

    links_data = []

    for url in urls:
        links_data.append({
            "id": url.id,
            "original_url": url.original_url,
            "short_code": url.short_code,
            "click_count": url.click_count,
            "is_active": url.is_active,
            "created_at": url.created_at,
            "can_delete": (
                request.user.is_authenticated
                and url.owner_id == request.user.id
            ),
        })

    return Response({
        "total_links": total_links,
        "total_clicks": total_clicks,
        "active_links": active_links,
        "links": links_data,
    }, status=status.HTTP_200_OK)