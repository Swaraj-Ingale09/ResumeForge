from rest_framework import serializers
from .models import PDFOperation


class PDFOperationSerializer(serializers.ModelSerializer):
    class Meta:
        model = PDFOperation
        fields = "__all__"
