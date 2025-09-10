"""
Celery tasks for analytics app.
"""
from celery import shared_task
from django.template.loader import render_to_string
from django.core.files.base import ContentFile
from django.conf import settings
import json
import io
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill

from .models import Report, CompetencyAnalysis
from .services import AnalyticsService, ReportGenerationService


@shared_task
def generate_survey_report(report_id, include_trends=True, include_recommendations=True, format_type='pdf'):
    """
    Generate a comprehensive survey report.
    """
    try:
        report = Report.objects.get(id=report_id)
        report.status = 'generating'
        report.save()
        
        analytics_service = AnalyticsService()
        report_service = ReportGenerationService()
        
        # Get survey data
        survey_data = analytics_service.get_survey_analytics(report.survey.id)
        
        # Generate report based on type
        if report.report_type == 'individual_360':
            report_data = _generate_individual_report_data(report, survey_data, include_trends)
        elif report.report_type == 'team_summary':
            report_data = _generate_team_report_data(report, survey_data)
        elif report.report_type == 'organizational':
            report_data = _generate_organizational_report_data(report, survey_data)
        else:
            report_data = _generate_custom_report_data(report, survey_data)
        
        # Add insights and recommendations
        if include_recommendations:
            report_data['insights'] = _generate_insights(report_data)
            report_data['recommendations'] = _generate_recommendations(report_data)
        
        # Update report with data
        report.report_data = report_data
        report.insights = report_data.get('insights', '')
        report.recommendations = report_data.get('recommendations', '')
        
        # Generate files based on format
        if format_type in ['pdf', 'both']:
            pdf_content = _generate_pdf_report(report, report_data)
            report.pdf_file.save(f"report_{report_id}.pdf", ContentFile(pdf_content))
        
        if format_type in ['excel', 'both']:
            excel_content = _generate_excel_report(report, report_data)
            report.excel_file.save(f"report_{report_id}.xlsx", ContentFile(excel_content))
        
        # Mark as completed
        report.status = 'completed'
        report.completed_at = timezone.now()
        report.save()
        
        return f"Report {report_id} generated successfully"
        
    except Report.DoesNotExist:
        return f"Report {report_id} not found"
    except Exception as e:
        # Mark as failed
        report.status = 'failed'
        report.save()
        return f"Error generating report {report_id}: {str(e)}"


def _generate_individual_report_data(report, survey_data, include_trends):
    """Generate data for individual 360° report."""
    user = report.reviewee
    
    # Get competency analysis
    competency_analyses = []
    for competency_name, scores in survey_data.get('competency_scores', {}).items():
        analysis = CompetencyAnalysis.objects.create(
            report=report,
            competency_name=competency_name,
            average_score=scores['average_score'],
            total_responses=scores['total_responses']
        )
        competency_analyses.append(analysis)
    
    # Get trend data if requested
    trend_data = {}
    if include_trends:
        analytics_service = AnalyticsService()
        trend_data = analytics_service.get_trend_analysis(user.id)
    
    return {
        'user': {
            'name': user.full_name,
            'department': user.department,
            'job_title': user.job_title
        },
        'survey': {
            'title': report.survey.title,
            'completion_rate': survey_data['completion_rate'],
            'total_responses': survey_data['total_participants']
        },
        'competency_analyses': competency_analyses,
        'trend_data': trend_data,
        'responses_by_relationship': survey_data['responses_by_relationship']
    }


def _generate_team_report_data(report, survey_data):
    """Generate data for team summary report."""
    # Implementation for team report data
    return {
        'department': report.department,
        'survey_data': survey_data,
        'team_metrics': {},
        'individual_performances': []
    }


def _generate_organizational_report_data(report, survey_data):
    """Generate data for organizational report."""
    # Implementation for organizational report data
    return {
        'survey_data': survey_data,
        'organizational_metrics': {},
        'department_breakdowns': {},
        'competency_gaps': {}
    }


def _generate_custom_report_data(report, survey_data):
    """Generate data for custom report."""
    # Implementation for custom report data
    return {
        'survey_data': survey_data,
        'custom_metrics': {}
    }


def _generate_insights(report_data):
    """Generate insights from report data."""
    insights = []
    
    # Analyze competency scores
    if 'competency_analyses' in report_data:
        for analysis in report_data['competency_analyses']:
            if analysis.average_score >= 4.0:
                insights.append(f"Strong performance in {analysis.competency_name}")
            elif analysis.average_score <= 2.0:
                insights.append(f"Development opportunity in {analysis.competency_name}")
    
    # Analyze response patterns
    if 'responses_by_relationship' in report_data:
        responses = report_data['responses_by_relationship']
        if responses.get('self', 0) > 0:
            insights.append("Self-assessment included in feedback")
        if responses.get('peer', 0) > 0:
            insights.append("Peer feedback provides valuable perspective")
    
    return "\n".join(insights)


def _generate_recommendations(report_data):
    """Generate recommendations from report data."""
    recommendations = []
    
    # Generate recommendations based on competency scores
    if 'competency_analyses' in report_data:
        for analysis in report_data['competency_analyses']:
            if analysis.average_score <= 2.5:
                recommendations.append(f"Focus on developing {analysis.competency_name} through targeted training")
            elif analysis.average_score >= 4.0:
                recommendations.append(f"Leverage strength in {analysis.competency_name} for mentoring opportunities")
    
    # General recommendations
    recommendations.extend([
        "Continue regular 360° feedback cycles",
        "Share feedback with direct reports for transparency",
        "Create development plan based on feedback insights"
    ])
    
    return "\n".join(recommendations)


def _generate_pdf_report(report, report_data):
    """Generate PDF report content."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []
    
    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=18,
        spaceAfter=30,
        alignment=1  # Center alignment
    )
    story.append(Paragraph(report.title, title_style))
    story.append(Spacer(1, 12))
    
    # Report metadata
    metadata_style = ParagraphStyle(
        'Metadata',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=6
    )
    
    if report.reviewee:
        story.append(Paragraph(f"<b>Employee:</b> {report.reviewee.full_name}", metadata_style))
        story.append(Paragraph(f"<b>Department:</b> {report.reviewee.department}", metadata_style))
    
    story.append(Paragraph(f"<b>Survey:</b> {report.survey.title}", metadata_style))
    story.append(Paragraph(f"<b>Generated:</b> {report.created_at.strftime('%B %d, %Y')}", metadata_style))
    story.append(Spacer(1, 20))
    
    # Executive Summary
    story.append(Paragraph("Executive Summary", styles['Heading2']))
    story.append(Paragraph(report.insights or "No insights available.", styles['Normal']))
    story.append(Spacer(1, 12))
    
    # Competency Analysis
    if 'competency_analyses' in report_data:
        story.append(Paragraph("Competency Analysis", styles['Heading2']))
        
        # Create table for competency scores
        table_data = [['Competency', 'Average Score', 'Total Responses']]
        for analysis in report_data['competency_analyses']:
            table_data.append([
                analysis.competency_name,
                f"{analysis.average_score:.2f}",
                str(analysis.total_responses)
            ])
        
        table = Table(table_data)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 14),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))
        
        story.append(table)
        story.append(Spacer(1, 20))
    
    # Recommendations
    if report.recommendations:
        story.append(Paragraph("Recommendations", styles['Heading2']))
        story.append(Paragraph(report.recommendations, styles['Normal']))
    
    # Build PDF
    doc.build(story)
    buffer.seek(0)
    return buffer.getvalue()


def _generate_excel_report(report, report_data):
    """Generate Excel report content."""
    buffer = io.BytesIO()
    wb = Workbook()
    ws = wb.active
    ws.title = "360° Feedback Report"
    
    # Header styling
    header_font = Font(bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
    header_alignment = Alignment(horizontal="center", vertical="center")
    
    # Report title
    ws['A1'] = report.title
    ws['A1'].font = Font(bold=True, size=16)
    ws.merge_cells('A1:D1')
    
    # Report metadata
    row = 3
    if report.reviewee:
        ws[f'A{row}'] = "Employee:"
        ws[f'B{row}'] = report.reviewee.full_name
        row += 1
        ws[f'A{row}'] = "Department:"
        ws[f'B{row}'] = report.reviewee.department
        row += 1
    
    ws[f'A{row}'] = "Survey:"
    ws[f'B{row}'] = report.survey.title
    row += 1
    ws[f'A{row}'] = "Generated:"
    ws[f'B{row}'] = report.created_at.strftime('%B %d, %Y')
    row += 3
    
    # Competency Analysis
    if 'competency_analyses' in report_data:
        ws[f'A{row}'] = "Competency Analysis"
        ws[f'A{row}'].font = Font(bold=True, size=14)
        row += 2
        
        # Table headers
        headers = ['Competency', 'Average Score', 'Total Responses']
        for col, header in enumerate(headers, 1):
            cell = ws.cell(row=row, column=col, value=header)
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = header_alignment
        
        row += 1
        
        # Table data
        for analysis in report_data['competency_analyses']:
            ws.cell(row=row, column=1, value=analysis.competency_name)
            ws.cell(row=row, column=2, value=analysis.average_score)
            ws.cell(row=row, column=3, value=analysis.total_responses)
            row += 1
        
        row += 2
    
    # Insights
    if report.insights:
        ws[f'A{row}'] = "Insights"
        ws[f'A{row}'].font = Font(bold=True, size=14)
        row += 1
        ws[f'A{row}'] = report.insights
        row += 2
    
    # Recommendations
    if report.recommendations:
        ws[f'A{row}'] = "Recommendations"
        ws[f'A{row}'].font = Font(bold=True, size=14)
        row += 1
        ws[f'A{row}'] = report.recommendations
    
    # Auto-adjust column widths
    for column in ws.columns:
        max_length = 0
        column_letter = column[0].column_letter
        for cell in column:
            try:
                if len(str(cell.value)) > max_length:
                    max_length = len(str(cell.value))
            except:
                pass
        adjusted_width = min(max_length + 2, 50)
        ws.column_dimensions[column_letter].width = adjusted_width
    
    wb.save(buffer)
    buffer.seek(0)
    return buffer.getvalue()


@shared_task
def cleanup_old_reports():
    """
    Clean up old reports and cache data.
    """
    from django.utils import timezone
    from datetime import timedelta
    
    # Delete reports older than 1 year
    cutoff_date = timezone.now() - timedelta(days=365)
    old_reports = Report.objects.filter(created_at__lt=cutoff_date)
    deleted_count = old_reports.count()
    old_reports.delete()
    
    # Clean up expired cache entries
    from .models import AnalyticsCache
    expired_cache = AnalyticsCache.objects.filter(expires_at__lt=timezone.now())
    cache_deleted_count = expired_cache.count()
    expired_cache.delete()
    
    return f"Cleaned up {deleted_count} old reports and {cache_deleted_count} expired cache entries"


@shared_task
def generate_trend_data():
    """
    Generate trend data for analytics.
    """
    from surveys.models import Survey, Response
    from users.models import User
    from .models import TrendData
    
    # Get all completed surveys
    completed_surveys = Survey.objects.filter(status='completed')
    
    trend_data_created = 0
    
    for survey in completed_surveys:
        # Get competency-based questions
        competency_questions = survey.questions.filter(is_competency_based=True)
        
        for question in competency_questions:
            # Get responses for this question
            responses = Response.objects.filter(
                survey_assignment__survey=survey,
                question=question
            )
            
            # Group by user and relationship type
            user_relationships = {}
            for response in responses:
                user_id = response.survey_assignment.reviewee_id
                relationship = response.survey_assignment.relationship_type
                
                if user_id not in user_relationships:
                    user_relationships[user_id] = {}
                
                if relationship not in user_relationships[user_id]:
                    user_relationships[user_id][relationship] = []
                
                if response.answer_value is not None:
                    user_relationships[user_id][relationship].append(response.answer_value)
            
            # Create trend data points
            for user_id, relationships in user_relationships.items():
                for relationship, scores in relationships.items():
                    if scores:
                        average_score = sum(scores) / len(scores)
                        
                        trend_data, created = TrendData.objects.get_or_create(
                            user_id=user_id,
                            survey=survey,
                            competency_name=question.competency_category,
                            relationship_type=relationship,
                            defaults={
                                'score': average_score,
                                'response_count': len(scores),
                                'survey_date': survey.end_date
                            }
                        )
                        
                        if created:
                            trend_data_created += 1
    
    return f"Created {trend_data_created} trend data points"
