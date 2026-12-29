-- =====================================================
-- PATHWEAVER INITIAL SAMPLE DATA
-- =====================================================


-- 1. OFFICIAL SOURCES

INSERT INTO public.sources (
    source_name,
    source_url,
    source_type,
    issuing_authority,
    verification_status,
    notes
)
SELECT
    'Maharashtra State CET Cell',
    'https://cetcell.mahacet.org/',
    'official_website',
    'State Common Entrance Test Cell, Maharashtra',
    'verified',
    'Official portal for Maharashtra entrance examination information.'
WHERE NOT EXISTS (
    SELECT 1
    FROM public.sources
    WHERE source_url = 'https://cetcell.mahacet.org/'
);


-- 2. COURSES

INSERT INTO public.courses (
    course_name,
    course_code,
    course_level,
    stream,
    duration_years,
    description
)
VALUES
(
    'Master of Computer Applications',
    'MCA',
    'Postgraduate',
    'Information Technology',
    2,
    'Postgraduate programme focused on computer applications and software development.'
),
(
    'Master of Science in Information Technology',
    'MSc IT',
    'Postgraduate',
    'Information Technology',
    2,
    'Postgraduate programme focused on information technology and computing.'
),
(
    'Master of Business Administration',
    'MBA',
    'Postgraduate',
    'Management',
    2,
    'Postgraduate programme focused on management, business and leadership.'
)
ON CONFLICT (course_name) DO NOTHING;


-- 3. ENTRANCE EXAMS

INSERT INTO public.entrance_exams (
    exam_name,
    exam_code,
    conducting_authority,
    official_website,
    exam_level,
    academic_year,
    status,
    source_id
)
SELECT
    'Maharashtra MCA Common Entrance Test',
    'MAH-MCA-CET',
    'State Common Entrance Test Cell, Maharashtra',
    'https://cetcell.mahacet.org/',
    'State',
    NULL,
    'not_announced',
    s.id
FROM public.sources s
WHERE s.source_url = 'https://cetcell.mahacet.org/'
AND NOT EXISTS (
    SELECT 1
    FROM public.entrance_exams e
    WHERE e.exam_code = 'MAH-MCA-CET'
);


INSERT INTO public.entrance_exams (
    exam_name,
    exam_code,
    conducting_authority,
    official_website,
    exam_level,
    academic_year,
    status,
    source_id
)
SELECT
    'Maharashtra MBA/MMS Common Entrance Test',
    'MAH-MBA/MMS-CET',
    'State Common Entrance Test Cell, Maharashtra',
    'https://cetcell.mahacet.org/',
    'State',
    NULL,
    'not_announced',
    s.id
FROM public.sources s
WHERE s.source_url = 'https://cetcell.mahacet.org/'
AND NOT EXISTS (
    SELECT 1
    FROM public.entrance_exams e
    WHERE e.exam_code = 'MAH-MBA/MMS-CET'
);


-- 4. COURSE AND ENTRANCE EXAM RELATIONSHIPS

INSERT INTO public.course_exams (
    course_id,
    exam_id,
    is_mandatory,
    admission_notes
)
SELECT
    c.id,
    e.id,
    FALSE,
    'Check the official admission notification for applicable eligibility and admission requirements.'
FROM public.courses c
CROSS JOIN public.entrance_exams e
WHERE
    (c.course_code = 'MCA' AND e.exam_code = 'MAH-MCA-CET')
    OR
    (c.course_code = 'MBA' AND e.exam_code = 'MAH-MBA/MMS-CET')
ON CONFLICT (course_id, exam_id) DO NOTHING;


-- 5. PATHWAYS

INSERT INTO public.pathways (
    title,
    slug,
    description,
    pathway_type,
    duration_description,
    status
)
VALUES
(
    'MCA Pathway',
    'mca-pathway',
    'Explore the journey from TY BSc IT to postgraduate computer applications and related career opportunities.',
    'Higher Education',
    'Typically 2 years for the postgraduate course',
    'published'
),
(
    'MSc IT Pathway',
    'msc-it-pathway',
    'Explore postgraduate opportunities in Information Technology after graduation.',
    'Higher Education',
    'Typically 2 years for the postgraduate course',
    'published'
),
(
    'MBA Pathway',
    'mba-pathway',
    'Explore management education and business career opportunities after graduation.',
    'Higher Education',
    'Typically 2 years for the postgraduate course',
    'published'
)
ON CONFLICT (slug) DO NOTHING;


-- 6. PATHWAY STEPS

-- MCA pathway

INSERT INTO public.pathway_steps (
    pathway_id,
    step_number,
    title,
    description,
    step_type,
    course_id
)
SELECT
    p.id,
    1,
    'Complete TY BSc IT',
    'Complete your undergraduate degree and review postgraduate eligibility requirements.',
    'education',
    NULL
FROM public.pathways p
WHERE p.slug = 'mca-pathway'
AND NOT EXISTS (
    SELECT 1 FROM public.pathway_steps ps
    WHERE ps.pathway_id = p.id AND ps.step_number = 1
);


INSERT INTO public.pathway_steps (
    pathway_id,
    step_number,
    title,
    description,
    step_type,
    course_id,
    exam_id
)
SELECT
    p.id,
    2,
    'Explore MCA Admission',
    'Review applicable entrance examinations and official admission requirements.',
    'entrance_exam',
    c.id,
    e.id
FROM public.pathways p
JOIN public.courses c ON c.course_code = 'MCA'
JOIN public.entrance_exams e ON e.exam_code = 'MAH-MCA-CET'
WHERE p.slug = 'mca-pathway'
AND NOT EXISTS (
    SELECT 1 FROM public.pathway_steps ps
    WHERE ps.pathway_id = p.id AND ps.step_number = 2
);


INSERT INTO public.pathway_steps (
    pathway_id,
    step_number,
    title,
    description,
    step_type,
    course_id
)
SELECT
    p.id,
    3,
    'Complete MCA',
    'Explore postgraduate study options and the skills developed during the programme.',
    'education',
    c.id
FROM public.pathways p
JOIN public.courses c ON c.course_code = 'MCA'
WHERE p.slug = 'mca-pathway'
AND NOT EXISTS (
    SELECT 1 FROM public.pathway_steps ps
    WHERE ps.pathway_id = p.id AND ps.step_number = 3
);


-- MSc IT pathway

INSERT INTO public.pathway_steps (
    pathway_id,
    step_number,
    title,
    description,
    step_type,
    course_id
)
SELECT
    p.id,
    1,
    'Complete TY BSc IT',
    'Complete your undergraduate degree and review MSc IT eligibility.',
    'education',
    NULL
FROM public.pathways p
WHERE p.slug = 'msc-it-pathway'
AND NOT EXISTS (
    SELECT 1 FROM public.pathway_steps ps
    WHERE ps.pathway_id = p.id AND ps.step_number = 1
);


INSERT INTO public.pathway_steps (
    pathway_id,
    step_number,
    title,
    description,
    step_type,
    course_id
)
SELECT
    p.id,
    2,
    'Explore MSc IT Admissions',
    'Identify universities and colleges offering MSc IT and check their admission procedures.',
    'admission',
    c.id
FROM public.pathways p
JOIN public.courses c ON c.course_code = 'MSc IT'
WHERE p.slug = 'msc-it-pathway'
AND NOT EXISTS (
    SELECT 1 FROM public.pathway_steps ps
    WHERE ps.pathway_id = p.id AND ps.step_number = 2
);


INSERT INTO public.pathway_steps (
    pathway_id,
    step_number,
    title,
    description,
    step_type,
    course_id
)
SELECT
    p.id,
    3,
    'Complete MSc IT',
    'Develop advanced IT knowledge and explore relevant career opportunities.',
    'education',
    c.id
FROM public.pathways p
JOIN public.courses c ON c.course_code = 'MSc IT'
WHERE p.slug = 'msc-it-pathway'
AND NOT EXISTS (
    SELECT 1 FROM public.pathway_steps ps
    WHERE ps.pathway_id = p.id AND ps.step_number = 3
);


-- MBA pathway

INSERT INTO public.pathway_steps (
    pathway_id,
    step_number,
    title,
    description,
    step_type,
    course_id
)
SELECT
    p.id,
    1,
    'Complete TY BSc IT',
    'Complete your undergraduate degree and explore management education.',
    'education',
    NULL
FROM public.pathways p
WHERE p.slug = 'mba-pathway'
AND NOT EXISTS (
    SELECT 1 FROM public.pathway_steps ps
    WHERE ps.pathway_id = p.id AND ps.step_number = 1
);


INSERT INTO public.pathway_steps (
    pathway_id,
    step_number,
    title,
    description,
    step_type,
    course_id,
    exam_id
)
SELECT
    p.id,
    2,
    'Explore MBA Admission',
    'Review entrance examination requirements and available management programmes.',
    'entrance_exam',
    c.id,
    e.id
FROM public.pathways p
JOIN public.courses c ON c.course_code = 'MBA'
JOIN public.entrance_exams e ON e.exam_code = 'MAH-MBA/MMS-CET'
WHERE p.slug = 'mba-pathway'
AND NOT EXISTS (
    SELECT 1 FROM public.pathway_steps ps
    WHERE ps.pathway_id = p.id AND ps.step_number = 2
);


INSERT INTO public.pathway_steps (
    pathway_id,
    step_number,
    title,
    description,
    step_type,
    course_id
)
SELECT
    p.id,
    3,
    'Complete MBA',
    'Explore management specializations and potential business career opportunities.',
    'education',
    c.id
FROM public.pathways p
JOIN public.courses c ON c.course_code = 'MBA'
WHERE p.slug = 'mba-pathway'
AND NOT EXISTS (
    SELECT 1 FROM public.pathway_steps ps
    WHERE ps.pathway_id = p.id AND ps.step_number = 3
);


-- =====================================================
-- INITIAL SAMPLE DATA COMPLETE
-- =====================================================