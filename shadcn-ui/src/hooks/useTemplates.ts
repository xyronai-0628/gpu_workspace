import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TemplatesAPI } from '@/services/api/templates';
import { useAuthContext } from './useAuth';
import type { Template, TemplateCategory } from '@/utils/types';
import { TEMPLATE_CATEGORIES } from '@/utils/constants';

export const useTemplates = (category?: TemplateCategory) => {
  const { isAuthenticated } = useAuthContext();
  const token = localStorage.getItem('access_token');

  const {
    data: templates = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['templates', category],
    queryFn: () => {
      if (category) {
        return TemplatesAPI.getTemplatesByCategory(category, token || undefined);
      }
      return TemplatesAPI.getTemplates(token || undefined);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const {
    data: popularTemplates = [],
    isLoading: isLoadingPopular,
  } = useQuery({
    queryKey: ['templates', 'popular'],
    queryFn: () => TemplatesAPI.getPopularTemplates(token || undefined),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const getTemplatesByCategory = useCallback((categoryId: TemplateCategory) => {
    return templates.filter(template => template.category === categoryId);
  }, [templates]);

  const getTemplateById = useCallback((templateId: string) => {
    return templates.find(template => template.id === templateId);
  }, [templates]);

  const getCompatibleGPUs = useCallback((templateId: string) => {
    const template = getTemplateById(templateId);
    return template?.gpu_types || [];
  }, [getTemplateById]);

  const getTemplatePrice = useCallback((templateId: string, gpuType: string) => {
    const template = getTemplateById(templateId);
    if (!template) return 0;
    
    return template.hourly_rates?.[gpuType] || 0;
  }, [getTemplateById]);

  const searchTemplates = useCallback(async (query: string): Promise<Template[]> => {
    if (!query.trim()) return templates;
    
    try {
      return await TemplatesAPI.searchTemplates(query, token || undefined);
    } catch (error) {
      console.error('Template search failed:', error);
      // Fallback to local search
      return templates.filter(template => 
        template.name.toLowerCase().includes(query.toLowerCase()) ||
        template.description.toLowerCase().includes(query.toLowerCase())
      );
    }
  }, [templates, token]);

  const getTemplateCategories = useCallback(() => {
    return TEMPLATE_CATEGORIES.map(category => ({
      ...category,
      count: getTemplatesByCategory(category.id as TemplateCategory).length,
    }));
  }, [getTemplatesByCategory]);

  const getFeaturedTemplates = useCallback(() => {
    // Return a mix of popular templates and one from each category
    const featured: Template[] = [];
    
    // Add popular templates (limit 3)
    featured.push(...popularTemplates.slice(0, 3));
    
    // Add one template from each category if not already included
    TEMPLATE_CATEGORIES.forEach(category => {
      const categoryTemplates = getTemplatesByCategory(category.id as TemplateCategory);
      const notIncluded = categoryTemplates.find(t => !featured.some(f => f.id === t.id));
      if (notIncluded) {
        featured.push(notIncluded);
      }
    });

    return featured.slice(0, 8); // Limit to 8 featured templates
  }, [popularTemplates, getTemplatesByCategory]);

  return {
    templates,
    popularTemplates,
    isLoading: isLoading || isLoadingPopular,
    error,
    refetch,
    
    // Utility functions
    getTemplatesByCategory,
    getTemplateById,
    getCompatibleGPUs,
    getTemplatePrice,
    searchTemplates,
    getTemplateCategories,
    getFeaturedTemplates,
  };
};

export const useTemplate = (templateId: string) => {
  const token = localStorage.getItem('access_token');

  const {
    data: template,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['template', templateId],
    queryFn: () => TemplatesAPI.getTemplate(templateId, token || undefined),
    enabled: !!templateId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    template,
    isLoading,
    error,
    refetch,
  };
};

export const useCreateTemplate = () => {
  const { isAuthenticated } = useAuthContext();
  const queryClient = useQueryClient();
  const token = localStorage.getItem('access_token');

  const createTemplateMutation = useMutation({
    mutationFn: async (templateData: Omit<Template, 'id' | 'created_at'>) => {
      if (!token) throw new Error('Authentication required');
      return TemplatesAPI.createTemplate(token, templateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });

  const updateTemplateMutation = useMutation({
    mutationFn: async ({ templateId, updates }: { templateId: string; updates: Partial<Template> }) => {
      if (!token) throw new Error('Authentication required');
      return TemplatesAPI.updateTemplate(token, templateId, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      if (!token) throw new Error('Authentication required');
      return TemplatesAPI.deleteTemplate(token, templateId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });

  const createTemplate = useCallback(async (templateData: Omit<Template, 'id' | 'created_at'>): Promise<Template | null> => {
    if (!isAuthenticated) return null;
    
    try {
      return await createTemplateMutation.mutateAsync(templateData);
    } catch (error) {
      console.error('Create template failed:', error);
      return null;
    }
  }, [isAuthenticated, createTemplateMutation]);

  const updateTemplate = useCallback(async (templateId: string, updates: Partial<Template>): Promise<Template | null> => {
    if (!isAuthenticated) return null;
    
    try {
      return await updateTemplateMutation.mutateAsync({ templateId, updates });
    } catch (error) {
      console.error('Update template failed:', error);
      return null;
    }
  }, [isAuthenticated, updateTemplateMutation]);

  const deleteTemplate = useCallback(async (templateId: string): Promise<boolean> => {
    if (!isAuthenticated) return false;
    
    try {
      await deleteTemplateMutation.mutateAsync(templateId);
      return true;
    } catch (error) {
      console.error('Delete template failed:', error);
      return false;
    }
  }, [isAuthenticated, deleteTemplateMutation]);

  return {
    createTemplate,
    updateTemplate,
    deleteTemplate,
    
    // Loading states
    isCreating: createTemplateMutation.isPending,
    isUpdating: updateTemplateMutation.isPending,
    isDeleting: deleteTemplateMutation.isPending,
    
    // Errors
    createError: createTemplateMutation.error,
    updateError: updateTemplateMutation.error,
    deleteError: deleteTemplateMutation.error,
  };
};