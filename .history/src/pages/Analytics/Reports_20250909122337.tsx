import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  TextField,
  Alert,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Download as DownloadIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  Assessment as ReportIcon,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { getReports, generateReport } from '../../store/slices/analyticsSlice';
import LoadingSpinner from '../../components/Common/LoadingSpinner';

const Reports: React.FC = () => {
  const dispatch = useDispatch();
  const { reports, isLoading, error } = useSelector((state: RootState) => state.analytics);
  const { surveys } = useSelector((state: RootState) => state.surveys);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    dispatch(getReports());
  }, [dispatch]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, report: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedReport(report);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedReport(null);
  };

  const handleGenerateReport = (data: any) => {
    dispatch(generateReport(data));
    setGenerateDialogOpen(false);
  };

  const handleDelete = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const confirmDelete = () => {
    // Implement delete functionality
    setDeleteDialogOpen(false);
    setSelectedReport(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'generating':
        return 'warning';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const reportTypes = [
    { value: 'individual_360', label: 'Individual 360° Report' },
    { value: 'team_summary', label: 'Team Summary Report' },
    { value: 'organizational', label: 'Organizational Report' },
    { value: 'comparative', label: 'Comparative Analysis' },
    { value: 'trend_analysis', label: 'Trend Analysis' },
  ];

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
            Reports
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Generate and manage analytics reports
          </Typography>
        </Box>
        
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setGenerateDialogOpen(true)}
          sx={{ px: 3 }}
        >
          Generate Report
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Reports Grid */}
      {reports.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <ReportIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No reports generated
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Generate your first report to get started with analytics insights
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setGenerateDialogOpen(true)}
            >
              Generate Report
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {reports.map((report) => (
            <Grid item xs={12} sm={6} md={4} key={report.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, flexGrow: 1 }}>
                      {report.title}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, report)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Chip
                      label={report.report_type.replace('_', ' ').toUpperCase()}
                      color="primary"
                      size="small"
                    />
                    <Chip
                      label={report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                      color={getStatusColor(report.status) as any}
                      size="small"
                    />
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Survey: {report.survey}
                    </Typography>
                    {report.reviewee && (
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Reviewee: {report.reviewee}
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Created: {formatDate(report.created_at)}
                    </Typography>
                    {report.completed_at && (
                      <Typography variant="body2" color="text.secondary">
                        Completed: {formatDate(report.completed_at)}
                      </Typography>
                    )}
                  </Box>

                  {report.status === 'generating' && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Generating report...
                      </Typography>
                      <LinearProgress />
                    </Box>
                  )}

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">
                      {report.status === 'completed' ? 'Ready' : 'Processing'}
                    </Typography>
                    {report.status === 'completed' && (
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {report.pdf_file && (
                          <Button
                            size="small"
                            startIcon={<DownloadIcon />}
                            onClick={() => window.open(report.pdf_file, '_blank')}
                          >
                            PDF
                          </Button>
                        )}
                        {report.excel_file && (
                          <Button
                            size="small"
                            startIcon={<DownloadIcon />}
                            onClick={() => window.open(report.excel_file, '_blank')}
                          >
                            Excel
                          </Button>
                        )}
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Generate Report Dialog */}
      <Dialog
        open={generateDialogOpen}
        onClose={() => setGenerateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Generate New Report</DialogTitle>
        <form onSubmit={handleSubmit(handleGenerateReport)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth error={!!errors.report_type}>
                  <InputLabel>Report Type</InputLabel>
                  <Select
                    {...register('report_type', { required: 'Report type is required' })}
                    label="Report Type"
                  >
                    {reportTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth error={!!errors.survey_id}>
                  <InputLabel>Survey</InputLabel>
                  <Select
                    {...register('survey_id', { required: 'Survey is required' })}
                    label="Survey"
                  >
                    {surveys.map((survey) => (
                      <MenuItem key={survey.id} value={survey.id}>
                        {survey.title}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Format</InputLabel>
                  <Select
                    {...register('format', { required: 'Format is required' })}
                    label="Format"
                    defaultValue="pdf"
                  >
                    <MenuItem value="pdf">PDF</MenuItem>
                    <MenuItem value="excel">Excel</MenuItem>
                    <MenuItem value="both">Both</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Include Trends</InputLabel>
                  <Select
                    {...register('include_trends')}
                    label="Include Trends"
                    defaultValue={true}
                  >
                    <MenuItem value={true}>Yes</MenuItem>
                    <MenuItem value={false}>No</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Include Recommendations</InputLabel>
                  <Select
                    {...register('include_recommendations')}
                    label="Include Recommendations"
                    defaultValue={true}
                  >
                    <MenuItem value={true}>Yes</MenuItem>
                    <MenuItem value={false}>No</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setGenerateDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              Generate Report
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose}>
          <ViewIcon sx={{ mr: 1 }} />
          View Details
        </MenuItem>
        {selectedReport?.status === 'completed' && (
          <>
            {selectedReport.pdf_file && (
              <MenuItem onClick={() => window.open(selectedReport.pdf_file, '_blank')}>
                <DownloadIcon sx={{ mr: 1 }} />
                Download PDF
              </MenuItem>
            )}
            {selectedReport.excel_file && (
              <MenuItem onClick={() => window.open(selectedReport.excel_file, '_blank')}>
                <DownloadIcon sx={{ mr: 1 }} />
                Download Excel
              </MenuItem>
            )}
          </>
        )}
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <DeleteIcon sx={{ mr: 1 }} />
          Delete Report
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Report</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{selectedReport?.title}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Cancel
          </Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Reports;
