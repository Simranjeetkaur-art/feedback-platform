import React, { useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Avatar,
  Chip,
  Divider,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
} from '@mui/material';
import {
  Edit as EditIcon,
  ArrowBack as BackIcon,
  Assessment as SurveyIcon,
  TrendingUp as AnalyticsIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { RootState } from '../../store/store';
import { getUser } from '../../store/slices/userSlice';
import LoadingSpinner from '../../components/Common/LoadingSpinner';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`user-tabpanel-${index}`}
      aria-labelledby={`user-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const UserDetail: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { currentUser, isLoading, error } = useSelector((state: RootState) => state.users);

  const [tabValue, setTabValue] = React.useState(0);

  useEffect(() => {
    if (id) {
      dispatch(getUser(parseInt(id)));
    }
  }, [dispatch, id]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'hr_manager':
        return 'warning';
      case 'employee':
        return 'primary';
      case 'reviewer':
        return 'info';
      default:
        return 'default';
    }
  };

  const getInitials = (user: any) => {
    return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!currentUser) {
    return (
      <Alert severity="error">
        User not found.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/users')}
          sx={{ mr: 2 }}
        >
          Back to Users
        </Button>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600, flexGrow: 1 }}>
          User Details
        </Typography>
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => navigate(`/users/${id}/edit`)}
        >
          Edit User
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* User Overview */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  bgcolor: 'primary.main',
                  fontSize: '2rem',
                }}
                src={currentUser.profile?.avatar}
              >
                {getInitials(currentUser)}
              </Avatar>
            </Grid>
            <Grid item xs>
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
                {currentUser.full_name}
              </Typography>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                {currentUser.job_title}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                {currentUser.department}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                <Chip
                  label={currentUser.role.replace('_', ' ').toUpperCase()}
                  color={getRoleColor(currentUser.role) as any}
                  size="medium"
                />
                <Chip
                  label={currentUser.is_active ? 'Active' : 'Inactive'}
                  color={currentUser.is_active ? 'success' : 'error'}
                  size="medium"
                />
                {currentUser.is_verified && (
                  <Chip
                    label="Verified"
                    color="info"
                    size="medium"
                  />
                )}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Overview" />
            <Tab label="Surveys" />
            <Tab label="Analytics" />
            <Tab label="Activity" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Personal Information
              </Typography>
              <List>
                <ListItem>
                  <ListItemText
                    primary="Email"
                    secondary={currentUser.email}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Phone Number"
                    secondary={currentUser.phone_number || 'Not provided'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Employee ID"
                    secondary={currentUser.profile?.employee_id || 'Not assigned'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Location"
                    secondary={currentUser.profile?.location || 'Not specified'}
                  />
                </ListItem>
              </List>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Account Information
              </Typography>
              <List>
                <ListItem>
                  <ListItemText
                    primary="Member Since"
                    secondary={formatDate(currentUser.created_at)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Last Activity"
                    secondary={formatDate(currentUser.last_activity)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Manager"
                    secondary={currentUser.manager_name || 'No manager assigned'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Direct Reports"
                    secondary={currentUser.direct_reports_count || 0}
                  />
                </ListItem>
              </List>
            </Grid>

            {currentUser.profile?.bio && (
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Bio
                </Typography>
                <Typography variant="body1">
                  {currentUser.profile.bio}
                </Typography>
              </Grid>
            )}
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Survey Participation
          </Typography>
          <List>
            <ListItem>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <SurveyIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary="Total Surveys Assigned"
                secondary="12"
              />
            </ListItem>
            <ListItem>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <SurveyIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary="Surveys Completed"
                secondary="10"
              />
            </ListItem>
            <ListItem>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'warning.main' }}>
                  <SurveyIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary="Surveys Pending"
                secondary="2"
              />
            </ListItem>
          </List>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Analytics Overview
          </Typography>
          <List>
            <ListItem>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'info.main' }}>
                  <AnalyticsIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary="Average Rating"
                secondary="4.2/5.0"
              />
            </ListItem>
            <ListItem>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <AnalyticsIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary="Completion Rate"
                secondary="83%"
              />
            </ListItem>
            <ListItem>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'warning.main' }}>
                  <AnalyticsIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary="Response Time"
                secondary="2.3 days average"
              />
            </ListItem>
          </List>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Recent Activity
          </Typography>
          <List>
            <ListItem>
              <ListItemText
                primary="Completed survey: Q4 2023 Performance Review"
                secondary="2 days ago"
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Started survey: Leadership Assessment"
                secondary="1 week ago"
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Profile updated"
                secondary="2 weeks ago"
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Account created"
                secondary={formatDate(currentUser.created_at)}
              />
            </ListItem>
          </List>
        </TabPanel>
      </Card>
    </Box>
  );
};

export default UserDetail;
