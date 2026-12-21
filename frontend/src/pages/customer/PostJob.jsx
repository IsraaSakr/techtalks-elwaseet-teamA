import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { AlertCircle, Loader2, Upload, X } from 'lucide-react';
import { jobsAPI, categoriesAPI } from '../../lib/api';
import { ROUTES, VALIDATION, LOCATIONS, URGENCY_LEVELS } from '../../lib/constants';
import { validators, errorText, capitalize } from '../../lib/utils';
import ScrollReveal from '../../components/ui/ScrollReveal';

export const PostJob = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        categoryId: '',
        location: '',
        urgency: 'MEDIUM',
        budgetMin: '',
        budgetMax: '',
    });
    const [categories, setCategories] = useState([]);
    const [photos, setPhotos] = useState([]);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    useEffect(() => {
        categoriesAPI.getAll()
            .then((data) => setCategories(data.categories))
            .catch(() => setApiError('Could not load the categories. Please refresh the page.'));
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSelect = (name) => (value) => handleChange({ target: { name, value } });

    const handlePhotoUpload = (e) => {
        const files = Array.from(e.target.files);

        // Validate files
        const validFiles = files.filter(file => {
            if (!validators.fileType(file)) {
                setApiError('Only JPEG, PNG, and WebP images are allowed');
                return false;
            }
            if (!validators.fileSize(file)) {
                setApiError(`File ${file.name} exceeds ${VALIDATION.MAX_FILE_SIZE_MB}MB limit`);
                return false;
            }
            return true;
        });

        if (photos.length + validFiles.length > VALIDATION.MAX_JOB_PHOTOS) {
            setApiError(`Maximum ${VALIDATION.MAX_JOB_PHOTOS} photos allowed`);
            return;
        }

        // Create preview URLs
        const newPhotos = validFiles.map(file => ({
            file,
            preview: URL.createObjectURL(file),
        }));

        setPhotos(prev => [...prev, ...newPhotos]);
    };

    const removePhoto = (index) => {
        setPhotos(prev => {
            const newPhotos = [...prev];
            URL.revokeObjectURL(newPhotos[index].preview);
            newPhotos.splice(index, 1);
            return newPhotos;
        });
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Job title is required';
        } else if (formData.title.trim().length < VALIDATION.JOB_TITLE_MIN_LENGTH) {
            newErrors.title = `Title must be at least ${VALIDATION.JOB_TITLE_MIN_LENGTH} characters`;
        } else if (formData.title.length > VALIDATION.JOB_TITLE_MAX_LENGTH) {
            newErrors.title = `Title must be less than ${VALIDATION.JOB_TITLE_MAX_LENGTH} characters`;
        }

        if (!formData.description.trim()) {
            newErrors.description = 'Description is required';
        } else if (formData.description.trim().length < VALIDATION.JOB_DESCRIPTION_MIN_LENGTH) {
            newErrors.description = `Description must be at least ${VALIDATION.JOB_DESCRIPTION_MIN_LENGTH} characters`;
        } else if (formData.description.length > VALIDATION.JOB_DESCRIPTION_MAX_LENGTH) {
            newErrors.description = `Description must be less than ${VALIDATION.JOB_DESCRIPTION_MAX_LENGTH} characters`;
        }

        if (!formData.categoryId) {
            newErrors.categoryId = 'Please select a category';
        }

        if (!formData.location) {
            newErrors.location = 'Location is required';
        }

        const budgetMin = parseFloat(formData.budgetMin);
        const budgetMax = parseFloat(formData.budgetMax);

        if (!formData.budgetMin || isNaN(budgetMin) || budgetMin <= 0) {
            newErrors.budgetMin = 'Please enter a valid minimum budget';
        }

        if (!formData.budgetMax || isNaN(budgetMax) || budgetMax <= 0) {
            newErrors.budgetMax = 'Please enter a valid maximum budget';
        }

        if (budgetMin && budgetMax && budgetMin >= budgetMax) {
            newErrors.budgetMax = 'Maximum budget must be greater than minimum';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');

        if (!validate()) {
            toast.error('Please fix the fields marked in red');
            return;
        }

        setLoading(true);

        try {
            const jobData = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                categoryId: Number(formData.categoryId),
                location: formData.location,
                urgency: formData.urgency,
                budgetMin: parseFloat(formData.budgetMin),
                budgetMax: parseFloat(formData.budgetMax),
            };

            const job = await jobsAPI.create(jobData, photos.map(p => p.file));
            navigate(ROUTES.CUSTOMER_JOB_DETAILS(job.jobId));
        } catch (error) {
            const message = errorText(error, 'Failed to post job. Please try again.');
            setApiError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <ScrollReveal>
                <div className="flex flex-col items-center justify-center gap-2 text-center py-8">
                    <h1 className="text-4xl font-bold text-gray-900 tracking-tight sm:text-5xl">Post a New Job</h1>
                    <p className="text-lg text-gray-600 max-w-2xl">Fill in the details to find the right service provider</p>
                </div>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
                <Card>
                    <CardHeader>
                    <CardTitle className="text-2xl font-bold text-center border-b border-gray-200 border-b-2 pb-2">Job Details</CardTitle>
                    <CardDescription className="text-center pt-2">
                        Provide clear information to attract qualified providers
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {apiError && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>{apiError}</AlertDescription>
                            </Alert>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="title">Job Title *</Label>
                            <Input
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="e.g., Fix leaking kitchen sink"
                                disabled={loading}
                                maxLength={VALIDATION.JOB_TITLE_MAX_LENGTH}
                            />
                            {errors.title && (
                                <p className="text-sm text-red-600">{errors.title}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description *</Label>
                            <Textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe what needs to be done in detail..."
                                disabled={loading}
                                rows={5}
                                maxLength={VALIDATION.JOB_DESCRIPTION_MAX_LENGTH}
                            />
                            <p className="text-sm text-gray-500">
                                {formData.description.length}/{VALIDATION.JOB_DESCRIPTION_MAX_LENGTH}
                            </p>
                            {errors.description && (
                                <p className="text-sm text-red-600">{errors.description}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Category *</Label>
                                <Select value={formData.categoryId} onValueChange={handleSelect('categoryId')} disabled={loading}>
                                    <SelectTrigger aria-label="Category">
                                        <SelectValue placeholder="Select a category" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-72">
                                        {categories.map(parent => (
                                            <SelectGroup key={parent.categoryId}>
                                                <SelectLabel>{parent.categoryName}</SelectLabel>
                                                {(parent.subcategories?.length ? parent.subcategories : [parent]).map(category => (
                                                    <SelectItem key={category.categoryId} value={String(category.categoryId)}>
                                                        {category.categoryName}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.categoryId && (
                                    <p className="text-sm text-red-600">{errors.categoryId}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label>Location *</Label>
                                <Select value={formData.location} onValueChange={handleSelect('location')} disabled={loading}>
                                    <SelectTrigger aria-label="Location">
                                        <SelectValue placeholder="Select a location" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {LOCATIONS.map(l => (
                                            <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.location && (
                                    <p className="text-sm text-red-600">{errors.location}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label>Urgency *</Label>
                                <Select value={formData.urgency} onValueChange={handleSelect('urgency')} disabled={loading}>
                                    <SelectTrigger aria-label="Urgency">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {URGENCY_LEVELS.map(u => (
                                            <SelectItem key={u} value={u}>{capitalize(u)}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="budgetMin">Minimum Budget ($) *</Label>
                                <Input
                                    id="budgetMin"
                                    name="budgetMin"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={formData.budgetMin}
                                    onChange={handleChange}
                                    placeholder="50"
                                    disabled={loading}
                                />
                                {errors.budgetMin && (
                                    <p className="text-sm text-red-600">{errors.budgetMin}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="budgetMax">Maximum Budget ($) *</Label>
                                <Input
                                    id="budgetMax"
                                    name="budgetMax"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={formData.budgetMax}
                                    onChange={handleChange}
                                    placeholder="150"
                                    disabled={loading}
                                />
                                {errors.budgetMax && (
                                    <p className="text-sm text-red-600">{errors.budgetMax}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Photos (Optional)</Label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <p className="text-sm text-gray-600 mb-2">
                                    Upload up to {VALIDATION.MAX_JOB_PHOTOS} photos
                                </p>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                    multiple
                                    onChange={handlePhotoUpload}
                                    className="hidden"
                                    id="photo-upload"
                                    disabled={loading || photos.length >= VALIDATION.MAX_JOB_PHOTOS}
                                />
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    disabled={loading || photos.length >= VALIDATION.MAX_JOB_PHOTOS}
                                    onClick={() => document.getElementById('photo-upload').click()}
                                >
                                    Choose Files
                                </Button>
                            </div>

                            {photos.length > 0 && (
                                <div className="grid grid-cols-3 md:grid-cols-5 gap-4 mt-4">
                                    {photos.map((photo, index) => (
                                        <div key={index} className="relative group">
                                            <img
                                                src={photo.preview}
                                                alt={`Upload ${index + 1}`}
                                                className="w-full h-24 object-cover rounded-lg"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removePhoto(index)}
                                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex gap-4 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => navigate(ROUTES.CUSTOMER_DASHBOARD)}
                                disabled={loading}
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading} className="flex-1">
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Posting...
                                    </>
                                ) : (
                                    'Post Job'
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
            </ScrollReveal>
        </div>
    );
};
