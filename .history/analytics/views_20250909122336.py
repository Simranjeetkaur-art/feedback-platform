"""
Views for analytics app.
"""
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Avg, Count, Q
from django.utils import timezone
from django.http import HttpResponse
import json
import csv
import io

from .models import Report, CompetencyAnalysis, TrendData, DashboardWidget, AnalyticsCache
from .serializers import (
    ReportSerializer, CompetencyAnalysisSerializer, TrendDataSerializer,
    DashboardWidgetSerializer, SurveyAnalyticsSerializer, IndividualAnalyticsSerializer,
    OrganizationalAnalyticsSerializer, ReportGenerationSerializer, ExportDataSerializer
)
from .permissions import CanViewAnalytics, CanGenerateReports
from .services import AnalyticsService, ReportGenerationService
from .tasks import generate_survey_report


class ReportListView(generics.ListCreateAPIView):
    """
    List and create reports.
    """
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated, CanViewAnalytics]
    
    def get_queryset(self):
        user = self.request.user
        
        # Admins and HR managers can see all reports
        if user.role in ['admin', 'hr_manager']:
            return Report.objects.all()
        
        # Users can see their own reports
        return Report.objects.filter(reviewee=user)


class ReportDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a report.
    """
    queryset = Report.objects.all()
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated, CanViewAnalytics]


class DashboardWidgetListView(generics.ListCreateAPIView):
    """
    List and create dashboard widgets.
    """
    queryset = DashboardWidget.objects.filter(is_public=True)
    serializer_class = DashboardWidgetSerializer
    permission_classes = [permissions.IsAuthenticated]


class DashboardWidgetDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a dashboard widget.
    """
    queryset = DashboardWidget.objects.all()
    serializer_class = DashboardWidgetSerializer
    permission_classes = [permissions.IsAuthenticated]


class GenerateReportView(APIView):
    """
    Generate a new report.
    """
    permission_classes = [permissions.IsAuthenticated, CanGenerateReports]
    
    def post(self, request):
        serializer = ReportGenerationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Create report record
        report = Report.objects.create(
            title=f"{serializer.validated_data['report_type']} Report",
            report_type=serializer.validated_data['report_type'],
            survey_id=serializer.validated_data['survey_id'],
            reviewee_id=serializer.validated_data.get('reviewee_id'),
            department=serializer.validated_data.get('department', ''),
            generated_by=request.user
        )
        
        # Start report generation task
        generate_survey_report.delay(
            report.id,
            serializer.validated_data['include_trends'],
            serializer.validated_data['include_recommendations'],
            serializer.validated_data['format']
        )
        
        return Response({
            'message': 'Report generation started.',
            'report_id': report.id
        }, status=status.HTTP_202_ACCEPTED)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated, CanViewAnalytics])
def survey_analytics(request, survey_id):
    """
    Get analytics data for a specific survey.
    """
    analytics_service = AnalyticsService()
    data = analytics_service.get_survey_analytics(survey_id)
    
    serializer = SurveyAnalyticsSerializer(data)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def individual_analytics(request, user_id):
    """
    Get analytics data for a specific user.
    """
    user = request.user
    
    # Check permissions
    if user.id != user_id and user.role not in ['admin', 'hr_manager']:
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
    
    analytics_service = AnalyticsService()
    data = analytics_service.get_individual_analytics(user_id)
    
    serializer = IndividualAnalyticsSerializer(data)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated, CanViewAnalytics])
def organizational_analytics(request):
    """
    Get organizational analytics data.
    """
    analytics_service = AnalyticsService()
    data = analytics_service.get_organizational_analytics()
    
    serializer = OrganizationalAnalyticsSerializer(data)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def dashboard_data(request):
    """
    Get dashboard data for the current user.
    """
    user = request.user
    analytics_service = AnalyticsService()
    
    # Get user-specific dashboard data
    if user.role in ['admin', 'hr_manager']:
        data = analytics_service.get_admin_dashboard_data()
    else:
        data = analytics_service.get_user_dashboard_data(user.id)
    
    return Response(data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def competency_radar_data(request, user_id, survey_id):
    """
    Get competency radar chart data for a user and survey.
    """
    user = request.user
    
    # Check permissions
    if user.id != user_id and user.role not in ['admin', 'hr_manager']:
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
    
    analytics_service = AnalyticsService()
    data = analytics_service.get_competency_radar_data(user_id, survey_id)
    
    return Response(data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def trend_analysis(request, user_id):
    """
    Get trend analysis data for a user.
    """
    user = request.user
    
    # Check permissions
    if user.id != user_id and user.role not in ['admin', 'hr_manager']:
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
    
    analytics_service = AnalyticsService()
    data = analytics_service.get_trend_analysis(user_id)
    
    return Response(data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated, CanViewAnalytics])
def export_data(request):
    """
    Export data in various formats.
    """
    serializer = ExportDataSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    export_type = serializer.validated_data['export_type']
    format_type = serializer.validated_data['format']
    
    analytics_service = AnalyticsService()
    
    if export_type == 'survey_responses':
        data = analytics_service.export_survey_responses(
            serializer.validated_data.get('survey_ids', []),
            serializer.validated_data.get('date_from'),
            serializer.validated_data.get('date_to')
        )
    elif export_type == 'user_data':
        data = analytics_service.export_user_data(
            serializer.validated_data.get('user_ids', [])
        )
    elif export_type == 'analytics_data':
        data = analytics_service.export_analytics_data(
            serializer.validated_data.get('date_from'),
            serializer.validated_data.get('date_to')
        )
    else:
        return Response({'error': 'Invalid export type.'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Generate file based on format
    if format_type == 'csv':
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = f'attachment; filename="{export_type}.csv"'
        
        writer = csv.writer(response)
        if data:
            writer.writerow(data[0].keys())
            for row in data:
                writer.writerow(row.values())
    elif format_type == 'excel':
        # Use openpyxl for Excel export
        from openpyxl import Workbook
        from openpyxl.writer.excel import save_virtual_workbook
        
        wb = Workbook()
        ws = wb.active
        ws.title = export_type
        
        if data:
            # Write headers
            headers = list(data[0].keys())
            for col, header in enumerate(headers, 1):
                ws.cell(row=1, column=col, value=header)
            
            # Write data
            for row, item in enumerate(data, 2):
                for col, value in enumerate(item.values(), 1):
                    ws.cell(row=row, column=col, value=value)
        
        response = HttpResponse(
            save_virtual_workbook(wb),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = f'attachment; filename="{export_type}.xlsx"'
    else:  # JSON
        response = HttpResponse(
            json.dumps(data, indent=2),
            content_type='application/json'
        )
        response['Content-Disposition'] = f'attachment; filename="{export_type}.json"'
    
    return response


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def widget_data(request, widget_id):
    """
    Get data for a specific dashboard widget.
    """
    try:
        widget = DashboardWidget.objects.get(id=widget_id)
        
        # Check if user has access to this widget
        if not widget.is_public and request.user.role not in widget.allowed_roles:
            return Response({'error': 'Access denied.'}, status=status.HTTP_403_FORBIDDEN)
        
        analytics_service = AnalyticsService()
        data = analytics_service.get_widget_data(widget)
        
        return Response(data)
        
    except DashboardWidget.DoesNotExist:
        return Response({'error': 'Widget not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def heatmap_data(request, survey_id):
    """
    Get heatmap data for organizational strengths/gaps.
    """
    analytics_service = AnalyticsService()
    data = analytics_service.get_heatmap_data(survey_id)
    
    return Response(data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def participation_metrics(request):
    """
    Get participation metrics and statistics.
    """
    analytics_service = AnalyticsService()
    data = analytics_service.get_participation_metrics()
    
    return Response(data)
