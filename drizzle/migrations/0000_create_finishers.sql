CREATE TABLE public.finishers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 30 AND name = btrim(name)),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX finishers_created_at_idx ON public.finishers (created_at DESC, id);
GRANT SELECT, INSERT ON public.finishers TO anon, authenticated;
GRANT ALL ON public.finishers TO service_role;
ALTER TABLE public.finishers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read finishers" ON public.finishers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can add a finisher" ON public.finishers FOR INSERT TO anon, authenticated WITH CHECK (char_length(name) BETWEEN 1 AND 30);