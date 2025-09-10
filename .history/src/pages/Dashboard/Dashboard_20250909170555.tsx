import React, { useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  LinearProgress,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
} from '@mui/material';
import {
  Assessment as SurveyIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Notifications as NotificationIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getDashboardData } from '../../store/slices/analyticsSlice';
import { getMySurveys } from '../../store/slices/surveySlice';
import LoadingSpinner from '../../components/Common/LoadingSpinner';

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const { dashboardData, isLoading } = useAppSelector((state) => state.analytics);
  const { mySurveys } = useAppSelector((state) => state.surveys);

  useEffect(() => {
    dispatch(getDashboardData());
    dispatch(getMySurveys());
  }, [dispatch]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getPendingSurveys = () => {
    return mySurveys.filter(survey => survey.status === 'pending');
  };

  const getCompletedSurveys = () => {
    return mySurveys.filter(survey => survey.status === 'completed');
  };

  const getOverdueSurveys = () => {
    const now = new Date();
    return mySurveys.filter(survey => 
      survey.status === 'pending' && 
      new Date(survey.survey.end_date) < now
    );
  };

  const pendingSurveys = getPendingSurveys();
  const completedSurveys = getCompletedSurveys();
  const overdueSurveys = getOverdueSurveys();

  return (
    <Box>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          {getGreeting()}, {user?.first_name}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's what's happening with your 360° feedback surveys today.
        </Typography>
      </Box>

      {/* Quick Actions - Role Based */}
      {(user?.role === 'admin' || user?.role === 'hr_manager') && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                startIcon={<SurveyIcon />}
                onClick={() => navigate('/surveys/create')}
              >
                Create Survey
              </Button>
              <Button
                variant="outlined"
                startIcon={<PeopleIcon />}
                onClick={() => navigate('/admin/pending-users')}
              >
                Pending Users ({dashboardData?.pending_approvals || 0})
              </Button>
              <Button
                variant="outlined"
                startIcon={<TrendingUpIcon />}
                onClick={() => navigate('/analytics')}
              >
                View Analytics
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {(user?.role === 'employee' || user?.role === 'reviewer') && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Your Tasks
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                startIcon={<SurveyIcon />}
                onClick={() => navigate('/surveys/my-surveys')}
                color={pendingSurveys.length > 0 ? 'primary' : 'inherit'}
              >
                My Surveys ({pendingSurveys.length} pending)
              </Button>
              <Button
                variant="outlined"
                startIcon={<CheckCircleIcon />}
                onClick={() => navigate('/surveys')}
              >
                Available Surveys
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <SurveyIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {pendingSurveys.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pending Surveys
                  </Typography>
                </Box>
              </Box>
              {pendingSurveys.length > 0 && (
                <Button
                  size="small"
                  onClick={() => navigate('/my-surveys')}
                  sx={{ textTransform: 'none' }}
                >
                  View Details
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <CheckCircleIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {completedSurveys.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completed
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <ScheduleIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {overdueSurveys.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Overdue
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                  <TrendingUpIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {dashboardData?.participation_rate || 0}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Participation Rate
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Pending Surveys */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Pending Surveys
              </Typography>
              {pendingSurveys.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No pending surveys at the moment.
                </Typography>
              ) : (
                <List>
                  {pendingSurveys.slice(0, 5).map((assignment, index) => (
                    <React.Fragment key={assignment.id}>
                      <ListItem
                        sx={{ px: 0 }}
                        secondaryAction={
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => navigate(`/survey/${assignment.id}`)}
                          >
                            Start
                          </Button>
                        }
                      >
                        <ListItemText
                          primary={assignment.survey.title}
                          secondary={
                            <Box>
                              <Typography variant="caption" display="block">
                                For: {assignment.reviewee.full_name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Due: {new Date(assignment.survey.end_date).toLocaleDateString()}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < pendingSurveys.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
              {pendingSurveys.length > 5 && (
                <Button
                  fullWidth
                  onClick={() => navigate('/my-surveys')}
                  sx={{ mt: 2 }}
                >
                  View All ({pendingSurveys.length})
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Recent Activity
              </Typography>
              {dashboardData?.recent_activity?.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No recent activity.
                </Typography>
              ) : (
                <List>
                  {dashboardData?.recent_activity?.slice(0, 5).map((activity: any, index: number) => (
                    <React.Fragment key={index}>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            <NotificationIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={activity.title}
                          secondary={
                            <Typography variant="caption" color="text.secondary">
                              {new Date(activity.created_at).toLocaleDateString()}
                            </Typography>
                          }
                        />
                      </ListItem>
                      {index < (dashboardData?.recent_activity?.length || 0) - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        {(user?.role === 'admin' || user?.role === 'hr_manager') && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Quick Actions
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    startIcon={<SurveyIcon />}
                    onClick={() => navigate('/surveys/create')}
                  >
                    Create Survey
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<PeopleIcon />}
                    onClick={() => navigate('/users')}
                  >
                    Manage Users
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<TrendingUpIcon />}
                    onClick={() => navigate('/analytics')}
                  >
                    View Analytics
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default Dashboard;
