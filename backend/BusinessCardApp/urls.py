from django.urls import path

from .views import BusinessCardEventAPIView


app_name = "business_card"


urlpatterns = [
    path("events/", BusinessCardEventAPIView.as_view(), name="events"),
]