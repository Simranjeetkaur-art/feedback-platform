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
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  LinearProgress,
} from '@mui/material';
import {
  Edit as EditIcon,
  ArrowBack as BackIcon,
  MoreVert as MoreVertIcon,
  People as PeopleIcon,
  Assessment as SurveyIcon,
  TrendingUp as AnalyticsIcon,
  Send as SendIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getSurvey, getSurveyAssignments, deleteSurvey, SurveyAssignment } from '../../store/slices/surveySlice';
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
      id={`survey-tabpanel-${index}`}
      aria-labelledby={`survey-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const SurveyDetail: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAppSelector((state) => state.auth);
  const { currentSurvey, assignments, isLoading, error } = useAppSelector((state) => state.surveys);

  const [tabValue, setTabValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(getSurvey(parseInt(id)));
      dispatch(getSurveyAssignments(parseInt(id)));
    }
  }, [dispatch, id]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    navigate(`/surveys/${id}/edit`);
    handleMenuClose();
  };

  const handleDelete = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const confirmDelete = () => {
    if (id) {
      dispatch(deleteSurvey(parseInt(id)));
      setDeleteDialogOpen(false);
      navigate('/surveys');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'draft':
        return 'default';
      case 'completed':
        return 'info';
      case 'paused':
        return 'warning';
      case 'archived':
        return 'error';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!currentSurvey) {
    return (
      <Alert severity="error">
        Survey not found.
      </Alert>
    );
  }

  const pendingAssignments = assignments.filter((a: SurveyAssignment) => a.status === 'pending');
  const inProgressAssignments = assignments.filter((a: SurveyAssignment) => a.status === 'in_progress');
  const completedAssignments = assignments.filter((a: SurveyAssignment) => a.status === 'completed');

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/surveys')}
          sx={{ mr: 2 }}
        >
          Back to Surveys
        </Button>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600, flexGrow: 1 }}>
          {currentSurvey.title}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {(user?.role === 'admin' || user?.role === 'hr_manager') && (
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              onClick={handleEdit}
            >
              Edit Survey
            </Button>
          )}
          <IconButton onClick={handleMenuOpen}>
            <MoreVertIcon />
          </IconButton>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Survey Overview */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                {currentSurvey.title}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                {currentSurvey.description || 'No description provided'}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                <Chip
                  label={currentSurvey.status.charAt(0).toUpperCase() + currentSurvey.status.slice(1)}
                  color={getStatusColor(currentSurvey.status) as any}
                  size="medium"
                />
                <Chip
                  label={currentSurvey.survey_type.replace('_', ' ').toUpperCase()}
                  variant="outlined"
                  size="medium"
                />
                {currentSurvey.is_anonymous && (
                  <Chip
                    label="Anonymous"
                    color="info"
                    size="medium"
                  />
                )}
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main' }}>
                  {currentSurvey.completion_rate.toFixed(1)}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Completion Rate
                </Typography>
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
            <Tab label="Questions" />
            <Tab label="Assignments" />
            <Tab label="Analytics" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Survey Information
              </Typography>
              <List>
                <ListItem>
                  <ListItemText
                    primary="Created By"
                    secondary={currentSurvey.creator_name}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Start Date"
                    secondary={formatDate(currentSurvey.start_date)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="End Date"
                    secondary={formatDate(currentSurvey.end_date)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Total Questions"
                    secondary={currentSurvey.questions.length}
                  />
                </ListItem>
              </List>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Survey Settings
              </Typography>
              <List>
                <ListItem>
                  <ListItemText
                    primary="Anonymous Responses"
                    secondary={currentSurvey.is_anonymous ? 'Yes' : 'No'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Self Review"
                    secondary={currentSurvey.allow_self_review ? 'Allowed' : 'Not Allowed'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Peer Review"
                    secondary={currentSurvey.allow_peer_review ? 'Allowed' : 'Not Allowed'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Manager Review"
                    secondary={currentSurvey.allow_manager_review ? 'Allowed' : 'Not Allowed'}
                  />
                </ListItem>
              </List>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Survey Questions
          </Typography>
          <List>
            {currentSurvey.questions.map((question, index) => (
              <ListItem key={question.id} divider>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    {index + 1}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={question.question_text}
                  secondary={
                    <Box>
                      <Typography variant="caption" display="block">
                        Type: {question.question_type.replace('_', ' ').toUpperCase()}
                      </Typography>
                      <Typography variant="caption" display="block">
                        Required: {question.is_required ? 'Yes' : 'No'}
                      </Typography>
                      {question.help_text && (
                        <Typography variant="caption" display="block">
                          Help: {question.help_text}
                        </Typography>
                      )}
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Survey Assignments
          </Typography>
          
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <PeopleIcon color="primary" sx={{ mr: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {pendingAssignments.length}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Pending
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <SurveyIcon color="warning" sx={{ mr: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {inProgressAssignments.length}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    In Progress
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <SurveyIcon color="success" sx={{ mr: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {completedAssignments.length}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Completed
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <List>
            {assignments.map((assignment: SurveyAssignment) => (
              <ListItem key={assignment.id} divider>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    {getInitials(assignment.reviewer.full_name)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={assignment.reviewer.full_name}
                  secondary={
                    <Box>
                      <Typography variant="caption" display="block">
                        Reviewing: {assignment.reviewee.full_name}
                      </Typography>
                      <Typography variant="caption" display="block">
                        Relationship: {assignment.relationship_type.replace('_', ' ').toUpperCase()}
                      </Typography>
                      <Typography variant="caption" display="block">
                        Status: {assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1)}
                      </Typography>
                      {assignment.status === 'in_progress' && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" display="block">
                            Progress: {assignment.progress_percentage.toFixed(0)}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={assignment.progress_percentage}
                            sx={{ height: 4, borderRadius: 2 }}
                          />
                        </Box>
                      )}
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Survey Analytics
          </Typography>
          <List>
            <ListItem>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <AnalyticsIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary="Total Responses"
                secondary={completedAssignments.length}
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
                secondary={`${currentSurvey.completion_rate.toFixed(1)}%`}
              />
            </ListItem>
            <ListItem>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'info.main' }}>
                  <AnalyticsIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary="Average Response Time"
                secondary="2.3 days"
              />
            </ListItem>
          </List>
        </TabPanel>
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEdit}>
          <EditIcon sx={{ mr: 1 }} />
          Edit Survey
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <SendIcon sx={{ mr: 1 }} />
          Send Reminders
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <ViewIcon sx={{ mr: 1 }} />
          View Analytics
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <EditIcon sx={{ mr: 1 }} />
          Delete Survey
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Survey</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{currentSurvey.title}"? This action cannot be undone.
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

export default SurveyDetail;
