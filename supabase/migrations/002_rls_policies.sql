-- RLS Policies for profiles table
CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- RLS Policies for user_subscriptions table
CREATE POLICY "Users can view their own subscription"
  ON public.user_subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscription"
  ON public.user_subscriptions
  FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for cvs table
CREATE POLICY "Users can view their own CVs"
  ON public.cvs
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own CVs"
  ON public.cvs
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own CVs"
  ON public.cvs
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own CVs"
  ON public.cvs
  FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for cv_versions table
CREATE POLICY "Users can view their own CV versions"
  ON public.cv_versions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own CV versions"
  ON public.cv_versions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own CV versions"
  ON public.cv_versions
  FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for job_postings table
CREATE POLICY "Users can view their own job postings"
  ON public.job_postings
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own job postings"
  ON public.job_postings
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own job postings"
  ON public.job_postings
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own job postings"
  ON public.job_postings
  FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for cv_adaptations table
CREATE POLICY "Users can view their own CV adaptations"
  ON public.cv_adaptations
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own CV adaptations"
  ON public.cv_adaptations
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own CV adaptations"
  ON public.cv_adaptations
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own CV adaptations"
  ON public.cv_adaptations
  FOR DELETE
  USING (auth.uid() = user_id);
