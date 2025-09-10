import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Grid,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Divider,
} from '@mui/material';
import {
  Save as SaveIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  DragIndicator as DragIcon,
} from '@mui/icons-material';
import { useForm, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { RootState } from '../../store/store';
import { createSurvey, updateSurvey } from '../../store/slices/surveySlice';

const questionSchema = yup.object({
  question_text: yup.string().required('Question text is required'),
  question_type: yup.string().required('Question type is required'),
  is_required: yup.boolean(),
  options: yup.array().when('question_type', {
    is: (val: string) => ['multiple_choice_single', 'multiple_choice_multiple', 'likert_scale'].includes(val),
    then: (schema) => schema.min(2, 'At least 2 options are required'),
    otherwise: (schema) => schema,
  }),
});

const schema = yup.object({
  title: yup.string().required('Survey title is required'),
  description: yup.string(),
  survey_type: yup.string().required('Survey type is required'),
  start_date: yup.date().required('Start date is required'),
  end_date: yup.date().required('End date is required').min(yup.ref('start_date'), 'End date must be after start date'),
  is_anonymous: yup.boolean(),
  allow_self_review: yup.boolean(),
  allow_peer_review: yup.boolean(),
  allow_manager_review: yup.boolean(),
  allow_direct_report_review: yup.boolean(),
  questions: yup.array().of(questionSchema).min(1, 'At least one question is required'),
});

interface QuestionFormData {
  question_text: string;
  question_type: string;
  is_required: boolean;
  options: string[];
  help_text: string;
  is_competency_based: boolean;
  competency_category: string;
}

interface SurveyFormData {
  title: string;
  description: string;
  survey_type: string;
  start_date: string;
  end_date: string;
  is_anonymous: boolean;
  allow_self_review: boolean;
  allow_peer_review: boolean;
  allow_manager_review: boolean;
  allow_direct_report_review: boolean;
  questions: QuestionFormData[];
}

const SurveyBuilder: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useSelector((state: RootState) => state.auth);
  const { surveys, isLoading, error } = useSelector((state: RootState) => state.surveys);

  const [activeStep, setActiveStep] = useState(0);
  const isEditing = Boolean(id);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<SurveyFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      survey_type: 'custom',
      start_date: '',
      end_date: '',
      is_anonymous: true,
      allow_self_review: true,
      allow_peer_review: true,
      allow_manager_review: true,
      allow_direct_report_review: true,
      questions: [
        {
          question_text: '',
          question_type: 'likert_scale',
          is_required: true,
          options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'],
          help_text: '',
          is_competency_based: false,
          competency_category: '',
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'questions',
  });

  const steps = ['Basic Information', 'Questions', 'Settings', 'Review'];

  const questionTypes = [
    { value: 'multiple_choice_single', label: 'Multiple Choice (Single)' },
    { value: 'multiple_choice_multiple', label: 'Multiple Choice (Multiple)' },
    { value: 'likert_scale', label: 'Likert Scale' },
    { value: 'rating_scale', label: 'Rating Scale' },
    { value: 'open_text_short', label: 'Open Text (Short)' },
    { value: 'open_text_long', label: 'Open Text (Long)' },
    { value: 'yes_no', label: 'Yes/No' },
    { value: 'numerical', label: 'Numerical' },
  ];

  const surveyTypes = [
    { value: 'performance_360', label: '360° Performance Review' },
    { value: 'leadership_360', label: '360° Leadership Assessment' },
    { value: 'skills_assessment', label: 'Skills Assessment' },
    { value: 'custom', label: 'Custom Survey' },
  ];

  const addQuestion = () => {
    append({
      question_text: '',
      question_type: 'likert_scale',
      is_required: true,
      options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'],
      help_text: '',
      is_competency_based: false,
      competency_category: '',
    });
  };

  const removeQuestion = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  const onSubmit = async (data: SurveyFormData) => {
    try {
      if (isEditing) {
        await dispatch(updateSurvey({ id: parseInt(id!), data })).unwrap();
      } else {
        await dispatch(createSurvey(data)).unwrap();
      }
      navigate('/surveys');
    } catch (error) {
      // Error is handled by the slice
    }
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const renderBasicInformation = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <TextField
          {...register('title')}
          fullWidth
          label="Survey Title"
          error={!!errors.title}
          helperText={errors.title?.message}
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          {...register('description')}
          fullWidth
          multiline
          rows={3}
          label="Description"
          error={!!errors.description}
          helperText={errors.description?.message}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth error={!!errors.survey_type}>
          <InputLabel>Survey Type</InputLabel>
          <Select
            {...register('survey_type')}
            label="Survey Type"
          >
            {surveyTypes.map((type) => (
              <MenuItem key={type.value} value={type.value}>
                {type.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          {...register('start_date')}
          fullWidth
          type="date"
          label="Start Date"
          InputLabelProps={{ shrink: true }}
          error={!!errors.start_date}
          helperText={errors.start_date?.message}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          {...register('end_date')}
          fullWidth
          type="date"
          label="End Date"
          InputLabelProps={{ shrink: true }}
          error={!!errors.end_date}
          helperText={errors.end_date?.message}
        />
      </Grid>
    </Grid>
  );

  const renderQuestions = () => (
    <Box>
      {fields.map((field, index) => (
        <Card key={field.id} sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Question {index + 1}
              </Typography>
              <Box>
                <Button
                  size="small"
                  startIcon={<DragIcon />}
                  disabled
                >
                  Drag
                </Button>
                {fields.length > 1 && (
                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => removeQuestion(index)}
                  >
                    Remove
                  </Button>
                )}
              </Box>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  {...register(`questions.${index}.question_text`)}
                  fullWidth
                  label="Question Text"
                  error={!!errors.questions?.[index]?.question_text}
                  helperText={errors.questions?.[index]?.question_text?.message}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Question Type</InputLabel>
                  <Select
                    {...register(`questions.${index}.question_type`)}
                    label="Question Type"
                  >
                    {questionTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      {...register(`questions.${index}.is_required`)}
                    />
                  }
                  label="Required"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  {...register(`questions.${index}.help_text`)}
                  fullWidth
                  label="Help Text (Optional)"
                  helperText="Additional guidance for respondents"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ))}

      <Button
        variant="outlined"
        startIcon={<AddIcon />}
        onClick={addQuestion}
        sx={{ mb: 3 }}
      >
        Add Question
      </Button>
    </Box>
  );

  const renderSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Survey Settings
        </Typography>
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControlLabel
          control={<Switch {...register('is_anonymous')} />}
          label="Anonymous Responses"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControlLabel
          control={<Switch {...register('allow_self_review')} />}
          label="Allow Self Review"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControlLabel
          control={<Switch {...register('allow_peer_review')} />}
          label="Allow Peer Review"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControlLabel
          control={<Switch {...register('allow_manager_review')} />}
          label="Allow Manager Review"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControlLabel
          control={<Switch {...register('allow_direct_report_review')} />}
          label="Allow Direct Report Review"
        />
      </Grid>
    </Grid>
  );

  const renderReview = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Survey Review
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Review your survey before publishing. You can go back to make changes.
      </Typography>
      
      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {watch('title') || 'Untitled Survey'}
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {watch('description') || 'No description provided'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {fields.length} question(s) • {watch('survey_type')?.replace('_', ' ').toUpperCase()}
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return renderBasicInformation();
      case 1:
        return renderQuestions();
      case 2:
        return renderSettings();
      case 3:
        return renderReview();
      default:
        return 'Unknown step';
    }
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 4 }}>
        {isEditing ? 'Edit Survey' : 'Create Survey'}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <Box sx={{ mb: 4 }}>
            {getStepContent(activeStep)}
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
            >
              Back
            </Button>
            <Box>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSubmit(onSubmit)}
                  disabled={isLoading}
                >
                  {isEditing ? 'Update Survey' : 'Create Survey'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SurveyBuilder;
