'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Globe, Search, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const urlSchema = z.object({
  urls: z.array(
    z.object({
      value: z.string().url('Please enter a valid URL').or(z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}/, 'Please enter a valid domain'))
    })
  ).min(1, 'At least one URL is required').max(5, 'Maximum 5 URLs allowed')
});

type URLFormData = z.infer<typeof urlSchema>;

interface URLInputFormProps {
  onSubmit: (urls: string[]) => void;
  isLoading?: boolean;
}

export default function URLInputForm({ onSubmit, isLoading = false }: URLInputFormProps) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<URLFormData>({
    resolver: zodResolver(urlSchema),
    defaultValues: {
      urls: [{ value: '' }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'urls'
  });

  const watchedUrls = watch('urls');

  const handleFormSubmit = (data: URLFormData) => {
    const urls = data.urls.map(url => url.value.trim()).filter(url => url);
    if (urls.length === 0) {
      toast.error('Please enter at least one URL');
      return;
    }
    onSubmit(urls);
  };

  const addUrlField = () => {
    if (fields.length < 5) {
      append({ value: '' });
    }
  };

  const removeUrlField = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4"
          >
            <Search className="w-8 h-8 text-white" />
          </motion.div>
          <h2 className="text-3xl font-bold text-white mb-2">Analyze Competitors</h2>
          <p className="text-gray-300">Enter up to 5 competitor websites to get AI-powered insights</p>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          <div className="space-y-4">
            <AnimatePresence>
              {fields.map((field, index) => (
                <motion.div
                  key={field.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="relative"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex-1 relative">
                      <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        {...register(`urls.${index}.value`)}
                        type="text"
                        placeholder={`Competitor ${index + 1} (e.g., example.com or https://example.com)`}
                        className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                    {fields.length > 1 && (
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        type="button"
                        onClick={() => removeUrlField(index)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </motion.button>
                    )}
                  </div>
                  {errors.urls?.[index]?.value && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-1 text-sm text-red-400"
                    >
                      {errors.urls[index]?.value?.message}
                    </motion.p>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {fields.length < 5 && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={addUrlField}
                className="w-full py-3 px-4 border-2 border-dashed border-white/30 text-white/70 hover:text-white hover:border-white/50 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Add Another Competitor ({fields.length}/5)</span>
              </motion.button>
            )}
          </div>

          {errors.urls && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-red-400 text-center"
            >
              {errors.urls.message}
            </motion.p>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading || watchedUrls.every(url => !url.value.trim())}
            className="w-full py-4 px-6 bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:from-green-700 hover:via-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Analyzing Competitors...</span>
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                <span>Start Analysis</span>
              </>
            )}
          </motion.button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            We'll analyze websites, SEO data, reviews, and generate AI-powered insights
          </p>
        </div>
      </div>
    </motion.div>
  );
}