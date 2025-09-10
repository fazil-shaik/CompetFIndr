-- Add social media analysis column to analyses table
ALTER TABLE analyses 
ADD COLUMN social_media_data JSONB DEFAULT NULL;

-- Add index for better performance when querying social media data
CREATE INDEX IF NOT EXISTS idx_analyses_social_media_data 
ON analyses USING GIN (social_media_data);

-- Add comment to document the column
COMMENT ON COLUMN analyses.social_media_data IS 'JSON data containing social media intelligence analysis for competitors';