import React, { useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Grid,
  LinearProgress,
  Alert,
} from '@mui/material';
import {
  PlayArrow as StartIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CompletedIcon,
  Warning as OverdueIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../../store/store';
import { getMySurveys } from '../../store/slices/surveySlice';
import LoadingSpinner from '../../components/Common/LoadingSpinner';

const MySurveys: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mySurveys, isLoading, error } = useSelector((state: RootState) => state.surveys);

  useEffect(() => {
    dispatch(getMySurveys());
  }, [dispatch]);

  const getStatusIcon = (status: string, isOverdue: boolean) => {
    if (isOverdue) return <OverdueIcon color="error" />;
    switch (status) {
      case 'completed':
        return <CompletedIcon color="success" />;
      case 'in_progress':
        return <ScheduleIcon color="warning" />;
      default:
        return <StartIcon color="primary" />;
    }
  };

  const getStatusColor = (status: string, isOverdue: boolean) => {
    if (isOverdue) return 'error';
    switch (status) {
      case 'completed':
        return 'success';
      case 'in_progress':
        return 'warning';
      default:
        return 'primary';
    }
  };

  const getStatusText = (status: string, isOverdue: boolean) => {
    if (isOverdue) return 'Overdue';
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      default:
        return 'Pending';
    }
  };

  const isOverdue = (endDate: string) => {
    return new Date(endDate) < new Date();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const pendingSurveys = mySurveys.filter(survey => survey.status === 'pending');
  const inProgressSurveys = mySurveys.filter(survey => survey.status === 'in_progress');
  const completedSurveys = mySurveys.filter(survey => survey.status === 'completed');
  const overdueSurveys = mySurveys.filter(survey => 
    survey.status === 'pending' && isOverdue(survey.survey.end_date)
  );

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 4 }}>
        My Surveys
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <StartIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {pendingSurveys.length}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Pending Surveys
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ScheduleIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {inProgressSurveys.length}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                In Progress
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <CompletedIcon color="success" sx={{ mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {completedSurveys.length}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Completed
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <OverdueIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {overdueSurveys.length}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Overdue
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Surveys List */}
      {mySurveys.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" gutterBottom>
              No surveys assigned
            </Typography>
            <Typography variant="body2" color="text.secondary">
              You don't have any surveys assigned to you at the moment.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {mySurveys.map((assignment) => {
            const overdue = isOverdue(assignment.survey.end_date);
            
            return (
              <Grid item xs={12} key={assignment.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                          {assignment.survey.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Providing feedback for: <strong>{assignment.reviewee.full_name}</strong>
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Relationship: {assignment.relationship_type.replace('_', ' ').toUpperCase()}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getStatusIcon(assignment.status, overdue)}
                        <Chip
                          label={getStatusText(assignment.status, overdue)}
                          color={getStatusColor(assignment.status, overdue) as any}
                          size="small"
                        />
                      </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Due: {formatDate(assignment.survey.end_date)}
                        {overdue && (
                          <Chip
                            label="Overdue"
                            color="error"
                            size="small"
                            sx={{ ml: 1 }}
                          />
                        )}
                      </Typography>
                      
                      {assignment.status === 'in_progress' && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Progress: {assignment.progress_percentage.toFixed(0)}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={assignment.progress_percentage}
                            sx={{ height: 6, borderRadius: 3 }}
                          />
                        </Box>
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" color="text.secondary">
                        Assigned: {formatDate(assignment.assigned_at)}
                      </Typography>
                      
                      {assignment.status === 'pending' || assignment.status === 'in_progress' ? (
                        <Button
                          variant="contained"
                          startIcon={<StartIcon />}
                          onClick={() => navigate(`/survey/${assignment.id}`)}
                        >
                          {assignment.status === 'pending' ? 'Start Survey' : 'Continue Survey'}
                        </Button>
                      ) : (
                        <Button
                          variant="outlined"
                          disabled
                        >
                          Completed
                        </Button>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};

export default MySurveys;
