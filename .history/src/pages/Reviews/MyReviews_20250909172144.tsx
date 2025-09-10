import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Avatar,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Rating,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
} from '@mui/material';
import {
  RateReview as ReviewIcon,
  Person as PersonIcon,
  Schedule as ClockIcon,
  CheckCircle as CompleteIcon,
  Warning as UrgentIcon,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getMySurveys } from '../../store/slices/surveySlice';

interface ReviewAssignment {
  id: number;
  reviewee_name: string;
  reviewee_role: string;
  survey_title: string;
  survey_type: string;
  relationship_type: 'peer' | 'manager' | 'direct_report' | 'cross_functional';
  due_date: string;
  status: 'pending' | 'in_progress' | 'completed';
  completion_percentage: number;
  priority: 'low' | 'medium' | 'high';
}

const MyReviews: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { mySurveys } = useAppSelector((state) => state.surveys);
  
  const [selectedReview, setSelectedReview] = useState<ReviewAssignment | null>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    dispatch(getMySurveys());
  }, [dispatch]);

  // Mock review assignments - in real app, this would come from API
  const reviewAssignments: ReviewAssignment[] = [
    {
      id: 1,
      reviewee_name: 'John Smith',
      reviewee_role: 'Software Engineer',
      survey_title: 'Q4 Performance Review',
      survey_type: 'performance_360',
      relationship_type: 'peer',
      due_date: '2025-01-15',
      status: 'pending',
      completion_percentage: 0,
      priority: 'high',
    },
    {
      id: 2,
      reviewee_name: 'Sarah Johnson',
      reviewee_role: 'Product Manager',
      survey_title: 'Leadership Assessment',
      survey_type: 'leadership_360',
      relationship_type: 'cross_functional',
      due_date: '2025-01-20',
      status: 'in_progress',
      completion_percentage: 60,
      priority: 'medium',
    },
    {
      id: 3,
      reviewee_name: 'Mike Davis',
      reviewee_role: 'Junior Developer',
      survey_title: 'Development Review',
      survey_type: 'skills_assessment',
      relationship_type: 'manager',
      due_date: '2025-01-10',
      status: 'completed',
      completion_percentage: 100,
      priority: 'low',
    },
  ];

  const filteredReviews = reviewAssignments.filter(review => 
    filterStatus === 'all' || review.status === filterStatus
  );

  const pendingReviews = reviewAssignments.filter(r => r.status === 'pending').length;
  const inProgressReviews = reviewAssignments.filter(r => r.status === 'in_progress').length;
  const completedReviews = reviewAssignments.filter(r => r.status === 'completed').length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'in_progress': return 'info';
      case 'completed': return 'success';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const getRelationshipLabel = (type: string) => {
    switch (type) {
      case 'peer': return 'Peer Review';
      case 'manager': return 'Direct Report';
      case 'direct_report': return 'Manager Review';
      case 'cross_functional': return 'Cross-Functional';
      default: return type;
    }
  };

  const handleStartReview = (review: ReviewAssignment) => {
    setSelectedReview(review);
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = () => {
    setReviewDialogOpen(false);
    setSelectedReview(null);
    // Update review status
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 4 }}>
        My Reviews
      </Typography>

      {/* Review Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <ClockIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">{pendingReviews}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pending Reviews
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
                  <ReviewIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">{inProgressReviews}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    In Progress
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
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <CompleteIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">{completedReviews}</Typography>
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
                <Avatar sx={{ bgcolor: 'error.main', mr: 2 }}>
                  <UrgentIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4">
                    {reviewAssignments.filter(r => isOverdue(r.due_date) && r.status !== 'completed').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Overdue
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filter and Reviews Table */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Review Assignments</Typography>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Filter</InputLabel>
              <Select
                value={filterStatus}
                label="Filter"
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="in_progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Reviewee</TableCell>
                  <TableCell>Survey</TableCell>
                  <TableCell>Relationship</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell>Progress</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredReviews.map((review) => (
                  <TableRow key={review.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar sx={{ mr: 2 }}>
                          <PersonIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {review.reviewee_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {review.reviewee_role}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {review.survey_title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {review.survey_type.replace('_', ' ').toUpperCase()}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip label={getRelationshipLabel(review.relationship_type)} size="small" />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        color={isOverdue(review.due_date) && review.status !== 'completed' ? 'error' : 'text.primary'}
                      >
                        {new Date(review.due_date).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ width: 100 }}>
                        <LinearProgress
                          variant="determinate"
                          value={review.completion_percentage}
                          color={review.completion_percentage === 100 ? 'success' : 'primary'}
                        />
                        <Typography variant="caption" sx={{ mt: 1 }}>
                          {review.completion_percentage}%
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={review.priority.toUpperCase()}
                        color={getPriorityColor(review.priority) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={review.status.replace('_', ' ').toUpperCase()}
                        color={getStatusColor(review.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {review.status !== 'completed' && (
                        <Button
                          size="small"
                          variant={review.status === 'pending' ? 'contained' : 'outlined'}
                          onClick={() => handleStartReview(review)}
                        >
                          {review.status === 'pending' ? 'Start Review' : 'Continue'}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onClose={() => setReviewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Review for {selectedReview?.reviewee_name}
          <Typography variant="subtitle2" color="text.secondary">
            {selectedReview?.survey_title} - {getRelationshipLabel(selectedReview?.relationship_type || '')}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Performance Ratings
            </Typography>
            <Divider sx={{ mb: 3 }} />
            
            {/* Sample competency ratings */}
            {['Communication', 'Teamwork', 'Problem Solving', 'Leadership', 'Technical Skills'].map((competency, index) => (
              <Box key={index} sx={{ mb: 3 }}>
                <Typography variant="body2" gutterBottom>
                  {competency}
                </Typography>
                <Rating
                  size="large"
                  max={5}
                  defaultValue={0}
                />
              </Box>
            ))}

            <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
              Written Feedback
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <TextField
              fullWidth
              label="Strengths"
              multiline
              rows={3}
              sx={{ mb: 3 }}
              placeholder="What are this person's key strengths? Provide specific examples."
            />
            <TextField
              fullWidth
              label="Areas for Development"
              multiline
              rows={3}
              sx={{ mb: 3 }}
              placeholder="What areas should this person focus on developing?"
            />
            <TextField
              fullWidth
              label="Additional Comments"
              multiline
              rows={3}
              placeholder="Any additional feedback or observations?"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialogOpen(false)}>Save Draft</Button>
          <Button onClick={handleSubmitReview} variant="contained">Submit Review</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyReviews;
