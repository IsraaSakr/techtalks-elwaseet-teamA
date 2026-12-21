import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '../ui/select';
import { categoriesAPI } from '../../lib/api';

// Dropdown of the backend's categories. `value` is the category id as a string
export const CategorySelect = ({ value, onChange, disabled, allLabel }) => {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        categoriesAPI.getAll()
            .then((data) => setCategories(data.categories))
            .catch(() => toast.error('Could not load the categories. Please refresh the page.'));
    }, []);

    return (
        <Select value={value} onValueChange={onChange} disabled={disabled}>
            <SelectTrigger aria-label="Category">
                <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
                {allLabel && <SelectItem value="all">{allLabel}</SelectItem>}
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
    );
};
