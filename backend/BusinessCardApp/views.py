from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import BusinessCardEventSerializer
from .throttles import BusinessCardEventThrottle


class BusinessCardEventAPIView(APIView):

    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [BusinessCardEventThrottle]

    def post(self, request):

        serializer = BusinessCardEventSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "success": True,
                "message": "Event recorded successfully."
            },
            status=status.HTTP_201_CREATED
        )