
import React, { useState } from 'react';
import { TravelPackage } from '../../types';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { ICONS } from '../../constants';

interface PackageEditorProps {
    pkg: TravelPackage;
    onSave: (pkg: TravelPackage) => void;
    onCancel: () => void;
}

const PackageEditor: React.FC<PackageEditorProps> = ({ pkg, onSave, onCancel }) => {
    const [formData, setFormData] = useState<TravelPackage>(pkg);

    const handleChange = (field: keyof TravelPackage, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleCapacityChange = (field: 'min' | 'max', value: number) => {
        setFormData(prev => ({
            ...prev,
            capacity: { ...prev.capacity, [field]: value }
        }));
    };

    const handleArrayChange = (field: 'inclusions' | 'exclusions' | 'tags' | 'galleryImages', index: number, value: string) => {
        const newArray = [...(formData[field] || [])];
        newArray[index] = value;
        setFormData(prev => ({ ...prev, [field]: newArray }));
    };

    const addArrayItem = (field: 'inclusions' | 'exclusions' | 'tags' | 'galleryImages') => {
         setFormData(prev => ({ ...prev, [field]: [...(prev[field] || []), ""] }));
    };

    const removeArrayItem = (field: 'inclusions' | 'exclusions' | 'tags' | 'galleryImages', index: number) => {
        const newArray = [...(formData[field] || [])];
        newArray.splice(index, 1);
        setFormData(prev => ({ ...prev, [field]: newArray }));
    };

    return (
        <div className="bg-light-card-bg dark:bg-dark-card-bg p-6 md:p-8 rounded-2xl border-2 border-light-text-primary dark:border-dark-text-primary">
            <h2 className="text-3xl font-bold text-light-text-primary dark:text-dark-text-primary mb-6">Edit Package Details</h2>
            
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input 
                        label="Package Title" 
                        value={formData.title} 
                        onChange={e => handleChange('title', e.target.value)} 
                    />
                     <Input 
                        label="Price" 
                        type="number"
                        value={formData.price} 
                        onChange={e => handleChange('price', Number(e.target.value))} 
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold text-light-text-secondary dark:text-dark-text-secondary mb-1.5">Description</label>
                    <textarea 
                        className="w-full bg-light-bg dark:bg-dark-bg border-2 border-light-text-primary dark:border-dark-text-primary rounded-lg px-4 py-3 text-light-text-primary dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                        rows={4}
                        value={formData.description}
                        onChange={e => handleChange('description', e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input 
                        label="Cover Image URL" 
                        value={formData.coverImage} 
                        onChange={e => handleChange('coverImage', e.target.value)} 
                    />
                    <div className="flex gap-4">
                         <Input 
                            label="Min Guests" 
                            type="number"
                            value={formData.capacity.min} 
                            onChange={e => handleCapacityChange('min', Number(e.target.value))} 
                        />
                        <Input 
                            label="Max Guests" 
                            type="number"
                            value={formData.capacity.max} 
                            onChange={e => handleCapacityChange('max', Number(e.target.value))} 
                        />
                    </div>
                </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <Input 
                        label="Start Date (Optional)" 
                        type="date"
                        value={formData.startDate || ''} 
                        onChange={e => handleChange('startDate', e.target.value)} 
                    />
                    <Input 
                        label="End Date (Optional)" 
                        type="date"
                        value={formData.endDate || ''} 
                        onChange={e => handleChange('endDate', e.target.value)} 
                    />
                </div>

                {/* Inclusions */}
                <div>
                    <label className="block text-sm font-bold text-light-text-secondary dark:text-dark-text-secondary mb-1.5">Included Items</label>
                    {formData.inclusions.map((item, i) => (
                        <div key={i} className="flex gap-2 mb-2">
                            <Input 
                                value={item} 
                                onChange={e => handleArrayChange('inclusions', i, e.target.value)}
                                placeholder="e.g., Breakfast, Airport Transfer" 
                            />
                            <Button variant="secondary" onClick={() => removeArrayItem('inclusions', i)} className="px-3"><ICONS.XIcon className="w-4 h-4"/></Button>
                        </div>
                    ))}
                    <Button size="sm" variant="outline" onClick={() => addArrayItem('inclusions')}>+ Add Inclusion</Button>
                </div>

                 {/* Gallery */}
                 <div>
                    <label className="block text-sm font-bold text-light-text-secondary dark:text-dark-text-secondary mb-1.5">Gallery Images (URLs)</label>
                    {formData.galleryImages.map((item, i) => (
                        <div key={i} className="flex gap-2 mb-2">
                            <Input 
                                value={item} 
                                onChange={e => handleArrayChange('galleryImages', i, e.target.value)}
                                placeholder="https://..." 
                            />
                            <Button variant="secondary" onClick={() => removeArrayItem('galleryImages', i)} className="px-3"><ICONS.XIcon className="w-4 h-4"/></Button>
                        </div>
                    ))}
                    <Button size="sm" variant="outline" onClick={() => addArrayItem('galleryImages')}>+ Add Image</Button>
                </div>

                <div className="pt-6 border-t-2 border-light-divider dark:border-dark-divider flex justify-between items-center">
                     <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={formData.published} 
                            onChange={e => handleChange('published', e.target.checked)} 
                            className="w-5 h-5 accent-accent" 
                        />
                        <span className="font-bold text-light-text-primary dark:text-dark-text-primary">Publish Immediately</span>
                    </label>

                    <div className="flex gap-3">
                        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                        <Button onClick={() => onSave(formData)}>Save Package</Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PackageEditor;
