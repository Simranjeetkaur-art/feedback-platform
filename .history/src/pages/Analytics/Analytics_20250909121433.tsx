import React, { useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
} from '@mui/material';
import {
  Assessment as SurveyIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  BarChart as BarChartIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { getDashboardData, getOrganizationalAnalytics } from '../../store/slices/analyticsSlice';
import LoadingSpinner from '../../components/Common/LoadingSpinner';

const Analytics: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { dashboardData, organizationalAnalytics, isLoading, error } = useSelector((state: RootState) => state.analytics);

  useEffect(() => {
    dispatch(getDashboardData());
    if (user?.role === 'admin' || user?.role === 'hr_manager') {
      dispatch(getOrganizationalAnalytics());
    }
  }, [dispatch, user]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 4 }}>
        Analytics Dashboard
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SurveyIcon color="primary" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {dashboardData?.organizational_analytics?.total_surveys || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Surveys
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
                <PeopleIcon color="success" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {dashboardData?.organizational_analytics?.total_employees || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Employees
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
                <TrendingUpIcon color="info" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {dashboardData?.organizational_analytics?.overall_completion_rate?.toFixed(1) || 0}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completion Rate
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
                <BarChartIcon color="warning" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {dashboardData?.participation_metrics?.overall_participation_rate?.toFixed(1) || 0}%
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

      {/* Charts and Detailed Analytics */}
      <Grid container spacing={3}>
        {/* Participation by Role */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Participation by Role
              </Typography>
              {dashboardData?.participation_metrics?.participation_by_role ? (
                <Box>
                  {Object.entries(dashboardData.participation_metrics.participation_by_role).map(([role, data]: [string, any]) => (
                    <Box key={role} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">
                          {role.replace('_', ' ').toUpperCase()}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {data.rate.toFixed(1)}%
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          {data.completed}/{data.total} completed
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No participation data available
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Department Performance */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Department Performance
              </Typography>
              {dashboardData?.organizational_analytics?.department_performance ? (
                <Box>
                  {Object.entries(dashboardData.organizational_analytics.department_performance).map(([dept, data]: [string, any]) => (
                    <Box key={dept} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">
                          {dept}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {data.average_score?.toFixed(1) || 'N/A'}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {data.total_responses || 0} responses
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No department data available
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Recent Activity
              </Typography>
              {dashboardData?.recent_activity?.length > 0 ? (
                <Box>
                  {dashboardData.recent_activity.slice(0, 5).map((activity: any, index: number) => (
                    <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: index < 4 ? 1 : 0, borderColor: 'divider' }}>
                      <Typography variant="body2">
                        {activity.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(activity.created_at).toLocaleDateString()}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No recent activity
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Action Buttons */}
      <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center' }}>
        <Button
          variant="contained"
          onClick={() => window.location.href = '/reports'}
        >
          View Reports
        </Button>
        {(user?.role === 'admin' || user?.role === 'hr_manager') && (
          <Button
            variant="outlined"
            onClick={() => window.location.href = '/analytics/export'}
          >
            Export Data
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default Analytics;
