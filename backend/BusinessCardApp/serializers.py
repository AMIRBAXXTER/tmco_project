from rest_framework import serializers

from .models import BusinessCardEvent


class BusinessCardEventSerializer(serializers.ModelSerializer):

    class Meta:
        model = BusinessCardEvent
        fields = ["event_type"]