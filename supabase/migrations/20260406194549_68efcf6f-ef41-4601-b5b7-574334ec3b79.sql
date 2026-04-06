-- Add unique constraint on site_settings key for proper upserts
ALTER TABLE public.site_settings ADD CONSTRAINT site_settings_key_unique UNIQUE (key);

-- Add RLS policy so guests can insert order items (for guest checkout)
CREATE POLICY "Anyone can insert order items"
ON public.order_items FOR INSERT
WITH CHECK (true);