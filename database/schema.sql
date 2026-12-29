-- =====================================================
-- PATHWEAVER DATABASE SCHEMA
-- PostgreSQL / Supabase
-- Version: 1.0
-- =====================================================


-- =====================================================
-- 1. COMMON UPDATED_AT FUNCTION
-- =====================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;


-- =====================================================
-- 2. USER ROLES
-- =====================================================

CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,

    role VARCHAR(20) NOT NULL DEFAULT 'student'
        CHECK (role IN ('student', 'admin')),

    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- =====================================================
-- 3. STUDENT PROFILES
-- =====================================================

CREATE TABLE IF NOT EXISTS public.student_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL UNIQUE
        REFERENCES auth.users(id) ON DELETE CASCADE,

    full_name VARCHAR(150),
    email VARCHAR(255),

    education_level VARCHAR(100),
    current_course VARCHAR(150),
    graduation_year INTEGER,

    preferred_pathway VARCHAR(100),
    preferred_location VARCHAR(150),

    budget_min NUMERIC(12,2),
    budget_max NUMERIC(12,2),

    category VARCHAR(50),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =====================================================
-- 4. COLLEGES
-- =====================================================

CREATE TABLE IF NOT EXISTS public.colleges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(255) NOT NULL,
    short_name VARCHAR(100),

    city VARCHAR(100),
    district VARCHAR(100),
    state VARCHAR(100) DEFAULT 'Maharashtra',

    college_type VARCHAR(50),

    official_website TEXT,
    address TEXT,

    affiliation VARCHAR(255),
    accreditation VARCHAR(100),

    description TEXT,

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT unique_college_name_city
        UNIQUE (name, city)
);


-- =====================================================
-- 5. COURSES
-- =====================================================

CREATE TABLE IF NOT EXISTS public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    course_name VARCHAR(200) NOT NULL,
    course_code VARCHAR(50),

    course_level VARCHAR(50),
    stream VARCHAR(100),

    duration_years NUMERIC(3,1),

    description TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT unique_course_name UNIQUE (course_name)
);


-- =====================================================
-- 6. COLLEGE COURSES
-- Connects colleges with the courses they offer
-- =====================================================

CREATE TABLE IF NOT EXISTS public.college_courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    college_id UUID NOT NULL
        REFERENCES public.colleges(id) ON DELETE CASCADE,

    course_id UUID NOT NULL
        REFERENCES public.courses(id) ON DELETE CASCADE,

    academic_year VARCHAR(20) NOT NULL,

    duration_years NUMERIC(3,1),

    annual_fees NUMERIC(12,2),
    total_fees NUMERIC(12,2),

    eligibility TEXT,

    intake_capacity INTEGER,

    verification_status VARCHAR(30) DEFAULT 'pending'
        CHECK (
            verification_status IN (
                'pending',
                'verified',
                'rejected'
            )
        ),

    source_id UUID,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT unique_college_course_year
        UNIQUE (college_id, course_id, academic_year)
);


-- =====================================================
-- 7. ENTRANCE EXAMS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.entrance_exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    exam_name VARCHAR(200) NOT NULL,
    exam_code VARCHAR(100),

    conducting_authority VARCHAR(255),

    official_website TEXT,

    exam_level VARCHAR(50),

    description TEXT,

    application_start_date DATE,
    application_end_date DATE,
    exam_date DATE,

    academic_year VARCHAR(20),

    status VARCHAR(30) DEFAULT 'upcoming'
        CHECK (
            status IN (
                'upcoming',
                'ongoing',
                'completed',
                'not_announced'
            )
        ),

    source_id UUID,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =====================================================
-- 8. COURSE EXAMS
-- Connects courses with required entrance exams
-- =====================================================

CREATE TABLE IF NOT EXISTS public.course_exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    course_id UUID NOT NULL
        REFERENCES public.courses(id) ON DELETE CASCADE,

    exam_id UUID NOT NULL
        REFERENCES public.entrance_exams(id) ON DELETE CASCADE,

    is_mandatory BOOLEAN DEFAULT TRUE,

    admission_notes TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT unique_course_exam
        UNIQUE (course_id, exam_id)
);


-- =====================================================
-- 9. SOURCES
-- Stores official information sources
-- =====================================================

CREATE TABLE IF NOT EXISTS public.sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    source_name VARCHAR(255) NOT NULL,

    source_url TEXT NOT NULL,

    source_type VARCHAR(50),

    issuing_authority VARCHAR(255),

    academic_year VARCHAR(20),

    document_title TEXT,

    last_checked_at TIMESTAMPTZ,

    last_updated_at TIMESTAMPTZ,

    verification_status VARCHAR(30) DEFAULT 'pending'
        CHECK (
            verification_status IN (
                'pending',
                'verified',
                'rejected',
                'outdated'
            )
        ),

    notes TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- Add source foreign keys now that sources exists

ALTER TABLE public.college_courses
ADD CONSTRAINT fk_college_courses_source
FOREIGN KEY (source_id)
REFERENCES public.sources(id)
ON DELETE SET NULL;

ALTER TABLE public.entrance_exams
ADD CONSTRAINT fk_entrance_exams_source
FOREIGN KEY (source_id)
REFERENCES public.sources(id)
ON DELETE SET NULL;


-- =====================================================
-- 10. CUTOFFS
-- Stores historical admission cutoff information
-- =====================================================

CREATE TABLE IF NOT EXISTS public.cutoffs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    college_course_id UUID NOT NULL
        REFERENCES public.college_courses(id) ON DELETE CASCADE,

    academic_year VARCHAR(20) NOT NULL,

    category VARCHAR(100) NOT NULL,

    admission_round VARCHAR(100),

    percentile NUMERIC(7,4),

    merit_rank INTEGER,

    seat_type VARCHAR(100),

    source_id UUID
        REFERENCES public.sources(id) ON DELETE SET NULL,

    verification_status VARCHAR(30) DEFAULT 'pending'
        CHECK (
            verification_status IN (
                'pending',
                'verified',
                'rejected'
            )
        ),

    last_verified_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =====================================================
-- 11. PATHWAYS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.pathways (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title VARCHAR(200) NOT NULL,

    slug VARCHAR(200) UNIQUE,

    description TEXT,

    pathway_type VARCHAR(100),

    duration_description VARCHAR(100),

    eligibility TEXT,

    career_opportunities TEXT,

    status VARCHAR(30) DEFAULT 'draft'
        CHECK (
            status IN (
                'draft',
                'published',
                'archived'
            )
        ),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- =====================================================
-- 12. PATHWAY STEPS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.pathway_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    pathway_id UUID NOT NULL
        REFERENCES public.pathways(id) ON DELETE CASCADE,

    step_number INTEGER NOT NULL,

    title VARCHAR(200) NOT NULL,

    description TEXT,

    step_type VARCHAR(50),

    course_id UUID
        REFERENCES public.courses(id) ON DELETE SET NULL,

    exam_id UUID
        REFERENCES public.entrance_exams(id) ON DELETE SET NULL,

    source_id UUID
        REFERENCES public.sources(id) ON DELETE SET NULL,

    extra_data JSONB DEFAULT '{}'::JSONB,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT unique_pathway_step
        UNIQUE (pathway_id, step_number)
);


-- =====================================================
-- 13. SAVED OPTIONS
-- =====================================================

CREATE TABLE IF NOT EXISTS public.saved_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id UUID NOT NULL
        REFERENCES public.student_profiles(id) ON DELETE CASCADE,

    college_id UUID
        REFERENCES public.colleges(id) ON DELETE CASCADE,

    course_id UUID
        REFERENCES public.courses(id) ON DELETE CASCADE,

    pathway_id UUID
        REFERENCES public.pathways(id) ON DELETE CASCADE,

    notes TEXT,

    created_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT exactly_one_saved_option CHECK (
        num_nonnulls(college_id, course_id, pathway_id) = 1
    )
);


-- =====================================================
-- 14. DATA UPDATES
-- Stores information detected by the data pipeline
-- for admin review before publication
-- =====================================================

CREATE TABLE IF NOT EXISTS public.data_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    source_id UUID
        REFERENCES public.sources(id) ON DELETE SET NULL,

    entity_type VARCHAR(100) NOT NULL,

    entity_id UUID,

    update_type VARCHAR(50),

    previous_data JSONB,
    proposed_data JSONB NOT NULL,

    status VARCHAR(30) DEFAULT 'pending'
        CHECK (
            status IN (
                'pending',
                'approved',
                'rejected'
            )
        ),

    review_notes TEXT,

    reviewed_by UUID
        REFERENCES auth.users(id) ON DELETE SET NULL,

    reviewed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- =====================================================
-- 15. PIPELINE RUNS
-- Tracks automated source-checking jobs
-- =====================================================

CREATE TABLE IF NOT EXISTS public.pipeline_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    started_at TIMESTAMPTZ DEFAULT NOW(),

    completed_at TIMESTAMPTZ,

    status VARCHAR(30) DEFAULT 'running'
        CHECK (
            status IN (
                'running',
                'completed',
                'failed'
            )
        ),

    sources_checked INTEGER DEFAULT 0,
    documents_found INTEGER DEFAULT 0,
    updates_detected INTEGER DEFAULT 0,

    error_message TEXT,

    execution_details JSONB DEFAULT '{}'::JSONB
);


-- =====================================================
-- 16. ADMIN CHECK FUNCTION
-- =====================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = (SELECT auth.uid())
          AND role = 'admin'
    );
$$;


-- =====================================================
-- 17. ENABLE ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.college_courses ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.entrance_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_exams ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cutoffs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.pathways ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pathway_steps ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.saved_options ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.data_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pipeline_runs ENABLE ROW LEVEL SECURITY;


-- =====================================================
-- 18. STUDENT PROFILE POLICIES
-- =====================================================

CREATE POLICY "Students can view own profile"
ON public.student_profiles
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Students can create own profile"
ON public.student_profiles
FOR INSERT
TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Students can update own profile"
ON public.student_profiles
FOR UPDATE
TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));


-- =====================================================
-- 19. USER ROLE POLICIES
-- =====================================================

CREATE POLICY "Users can view own role"
ON public.user_roles
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Admins can manage roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- =====================================================
-- 20. PUBLICLY READABLE VERIFIED DATA
-- =====================================================

CREATE POLICY "Anyone can view colleges"
ON public.colleges
FOR SELECT
TO anon, authenticated
USING (is_active = TRUE);

CREATE POLICY "Anyone can view courses"
ON public.courses
FOR SELECT
TO anon, authenticated
USING (TRUE);

CREATE POLICY "Anyone can view verified college courses"
ON public.college_courses
FOR SELECT
TO anon, authenticated
USING (verification_status = 'verified');

CREATE POLICY "Anyone can view entrance exams"
ON public.entrance_exams
FOR SELECT
TO anon, authenticated
USING (TRUE);

CREATE POLICY "Anyone can view course exams"
ON public.course_exams
FOR SELECT
TO anon, authenticated
USING (TRUE);

CREATE POLICY "Anyone can view verified sources"
ON public.sources
FOR SELECT
TO anon, authenticated
USING (verification_status = 'verified');

CREATE POLICY "Anyone can view verified cutoffs"
ON public.cutoffs
FOR SELECT
TO anon, authenticated
USING (verification_status = 'verified');

CREATE POLICY "Anyone can view published pathways"
ON public.pathways
FOR SELECT
TO anon, authenticated
USING (status = 'published');

CREATE POLICY "Anyone can view published pathway steps"
ON public.pathway_steps
FOR SELECT
TO anon, authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.pathways
        WHERE pathways.id = pathway_steps.pathway_id
          AND pathways.status = 'published'
    )
);


-- =====================================================
-- 21. SAVED OPTIONS POLICIES
-- =====================================================

CREATE POLICY "Students can view own saved options"
ON public.saved_options
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.student_profiles
        WHERE student_profiles.id = saved_options.student_id
          AND student_profiles.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Students can save own options"
ON public.saved_options
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.student_profiles
        WHERE student_profiles.id = saved_options.student_id
          AND student_profiles.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Students can delete own saved options"
ON public.saved_options
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.student_profiles
        WHERE student_profiles.id = saved_options.student_id
          AND student_profiles.user_id = (SELECT auth.uid())
    )
);


-- =====================================================
-- 22. ADMIN POLICIES
-- =====================================================

CREATE POLICY "Admins can manage data updates"
ON public.data_updates
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can manage pipeline runs"
ON public.pipeline_runs
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- =====================================================
-- 23. INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_colleges_city
ON public.colleges(city);

CREATE INDEX IF NOT EXISTS idx_colleges_district
ON public.colleges(district);

CREATE INDEX IF NOT EXISTS idx_courses_level
ON public.courses(course_level);

CREATE INDEX IF NOT EXISTS idx_college_courses_college
ON public.college_courses(college_id);

CREATE INDEX IF NOT EXISTS idx_college_courses_course
ON public.college_courses(course_id);

CREATE INDEX IF NOT EXISTS idx_cutoffs_year
ON public.cutoffs(academic_year);

CREATE INDEX IF NOT EXISTS idx_cutoffs_category
ON public.cutoffs(category);

CREATE INDEX IF NOT EXISTS idx_cutoffs_course
ON public.cutoffs(college_course_id);

CREATE INDEX IF NOT EXISTS idx_pathway_steps_pathway
ON public.pathway_steps(pathway_id);

CREATE INDEX IF NOT EXISTS idx_saved_options_student
ON public.saved_options(student_id);

CREATE INDEX IF NOT EXISTS idx_sources_status
ON public.sources(verification_status);

CREATE INDEX IF NOT EXISTS idx_data_updates_status
ON public.data_updates(status);


-- =====================================================
-- 24. UPDATED_AT TRIGGERS
-- =====================================================

DO $$
DECLARE
    table_name TEXT;
BEGIN
    FOREACH table_name IN ARRAY ARRAY[
        'student_profiles',
        'colleges',
        'courses',
        'college_courses',
        'entrance_exams',
        'sources',
        'cutoffs',
        'pathways',
        'pathway_steps'
    ]
    LOOP
        EXECUTE format(
            'CREATE TRIGGER set_updated_at
             BEFORE UPDATE ON public.%I
             FOR EACH ROW
             EXECUTE FUNCTION public.set_updated_at()',
            table_name
        );
    END LOOP;
END;
$$;


-- =====================================================
-- PATHWEAVER INITIAL SCHEMA COMPLETE
-- =====================================================