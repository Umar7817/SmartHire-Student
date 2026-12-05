
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../lib/supabase.js';
import '../styles/student-dashboard.css';
import Assessment from '../assessment/Assessment.jsx';
import { extractPdfText } from '../utils/pdfReader.js';

export default function StudentDashboard() {
  const { user, logout } = useAuth();

  const [active, setActive] = useState('Dashboard');
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
const [loadingInterviews, setLoadingInterviews] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [jobSearch, setJobSearch] = useState('');
  const [jobType, setJobType] = useState('All');
  const [applicationFilter, setApplicationFilter] = useState('All');
  const [applicationSearch, setApplicationSearch] = useState('');

  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    course: '',
    branch: '',
    year: 'Final Year',
    skills: '',
  });

  const [resumeData, setResumeData] = useState(null);
const [uploadingResume, setUploadingResume] = useState(false);
const [analyzingResume, setAnalyzingResume] = useState(false);
const [resumeAnalysis, setResumeAnalysis] = useState(null);
const [resumeText, setResumeText] = useState('');

  const [message, setMessage] = useState('');
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [loadingJobs, setLoadingJobs] = useState(true);

  const menu = [
    ['▦', 'Dashboard'],
    ['◉', 'My Profile'],
    ['▤', 'My Resume'],
    ['⌕', 'Browse Jobs'],
    ['▣', 'My Applications'],
    ['✧', 'Assessments'],
    ['▧', 'My Interviews'],
  ];

  // LOAD STUDENT PROFILE
  useEffect(() => {
    if (!user?.id) return;

    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select(
  'full_name, email, phone, course, branch, academic_year, skills, resume_url'
)
        .eq('id', user.id)
        .single();

      if (error) {
        console.error('Profile fetch error:', error);
        setMessage('Unable to load profile.');
        return;
      }

      setProfile({
        name: data.full_name || user.name || '',
        email: data.email || user.email || '',
        phone: data.phone || '',
        course: data.course || '',
        branch: data.branch || '',
        year: data.academic_year || 'Final Year',
        skills: data.skills || '',
      });

      if (data.resume_url) {
  const fileName = data.resume_url.split('/').pop();

  setResumeData({
    name: fileName.replace(/^\d+-/, ''),
    path: data.resume_url,
    uploadedAt: 'Saved in your account',
  });
} else {
  setResumeData(null);
}
    };

    fetchProfile();
  }, [user?.id]);

  // LOAD LIVE JOBS FROM RECRUITER PORTAL
  useEffect(() => {
    const fetchJobs = async () => {
      setLoadingJobs(true);

      const { data, error } = await supabase
        .from('jobs')
        .select(`
          id,
          recruiter_id,
          title,
          department,
          location,
          type,
          experience,
          salary,
          description,
          requirements,
          status,
          openings,
          qualification,
          skills,
          responsibilities
        `)
        .eq('status', 'Active')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Jobs fetch error:', error);
        setMessage('Unable to load jobs. Please try again.');
        setLoadingJobs(false);
        return;
      }

      const recruiterIds = [
        ...new Set((data || []).map(job => job.recruiter_id))
      ];

      let companies = [];

      if (recruiterIds.length > 0) {
        const { data: companyData, error: companyError } = await supabase
          .from('companies')
          .select('recruiter_id, name')
          .in('recruiter_id', recruiterIds);

        if (companyError) {
          console.error('Company fetch error:', companyError);
        } else {
          companies = companyData || [];
        }
      }

      const companyMap = Object.fromEntries(
        companies.map(company => [
          company.recruiter_id,
          company.name
        ])
      );

      const formattedJobs = (data || []).map(job => {
        const skillText = job.skills || job.requirements || '';

        return {
          id: job.id,
          recruiterId: job.recruiter_id,
          company: companyMap[job.recruiter_id] || 'Company',
          role: job.title,
          type: job.type || 'Full-time',
          salary: job.salary || 'Not disclosed',
          location: job.location || '',
          skills: skillText,
          requiredSkills: skillText
            .split(',')
            .map(skill => skill.trim())
            .filter(Boolean),
          minYear: '',
        };
      });

      setJobs(formattedJobs);
      setLoadingJobs(false);
    };

    fetchJobs();
  }, []);

  // LOAD STUDENT APPLICATIONS
  const fetchApplications = async () => {
    if (!user?.id) return;

    const { data, error } = await supabase
      .from('applications')
      .select('id, job_id, status, applied_at')
      .eq('student_id', user.id)
      .order('applied_at', { ascending: false });

    if (error) {
      console.error('Applications fetch error:', error);
      return;
    }

    const jobIds = [...new Set((data || []).map(item => item.job_id))];

    let jobDetails = [];

    if (jobIds.length > 0) {
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('id, title, recruiter_id')
        .in('id', jobIds);

      if (jobError) {
        console.error('Application jobs fetch error:', jobError);
      } else {
        jobDetails = jobData || [];
      }
    }

    const recruiterIds = [
      ...new Set(jobDetails.map(job => job.recruiter_id))
    ];

    let companies = [];

    if (recruiterIds.length > 0) {
      const { data: companyData } = await supabase
        .from('companies')
        .select('recruiter_id, name')
        .in('recruiter_id', recruiterIds);

      companies = companyData || [];
    }

    const jobMap = Object.fromEntries(
      jobDetails.map(job => [job.id, job])
    );

    const companyMap = Object.fromEntries(
      companies.map(company => [
        company.recruiter_id,
        company.name
      ])
    );

    setApplications(
      (data || []).map(item => {
        const job = jobMap[item.job_id];

        return {
          id: item.id,
          company: job
            ? companyMap[job.recruiter_id] || 'Company'
            : 'Company',
          role: job?.title || 'Job no longer available',
          status: item.status,
          date: new Date(item.applied_at).toLocaleDateString(
            'en-GB',
            {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }
          ),
        };
      })
    );
  };



  useEffect(() => {
    fetchApplications();
  }, [user?.id]);


// LOAD STUDENT INTERVIEWS
const fetchInterviews = async () => {
  if (!user?.id) return;

  try {
    setLoadingInterviews(true);

    const { data, error } = await supabase
      .from('interviews')
      .select(`
        id,
        job_id,
        recruiter_id,
        interview_date,
        interview_time,
        mode,
        location,
        status,
        notes
      `)
      .eq('student_id', user.id)
      .order('interview_date', { ascending: true });

    if (error) throw error;

    const jobIds = [...new Set((data || []).map(i => i.job_id))];
    const recruiterIds = [...new Set((data || []).map(i => i.recruiter_id))];

    let jobDetails = [];
    let companies = [];

    if (jobIds.length > 0) {
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select('id, title, recruiter_id')
        .in('id', jobIds);

      if (jobsError) throw jobsError;
      jobDetails = jobsData || [];
    }

    if (recruiterIds.length > 0) {
      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('recruiter_id, name')
        .in('recruiter_id', recruiterIds);

      if (companyError) throw companyError;
      companies = companyData || [];
    }

    const jobMap = Object.fromEntries(
      jobDetails.map(job => [job.id, job])
    );

    const companyMap = Object.fromEntries(
      companies.map(company => [company.recruiter_id, company.name])
    );

    setInterviews(
      (data || []).map(item => ({
        id: item.id,
        role: jobMap[item.job_id]?.title || 'Job Position',
        company: companyMap[item.recruiter_id] || 'Company',
        date: item.interview_date,
        time: item.interview_time?.slice(0, 5) || '',
        mode: item.mode,
        location: item.location,
        status: item.status,
        notes: item.notes || ''
      }))
    );

  } catch (error) {
    console.error('Interview fetch error:', error);
    setMessage('Unable to load interviews.');
  } finally {
    setLoadingInterviews(false);
  }
};

useEffect(() => {
  fetchInterviews();
}, [user?.id]);


  // PROFILE UPDATE
  const updateProfile = async (e) => {
    e.preventDefault();

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: profile.name.trim(),
        email: profile.email.trim().toLowerCase(),
        phone: profile.phone,
        course: profile.course,
        branch: profile.branch,
        academic_year: profile.year,
        skills: profile.skills,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (error) {
      console.error('Profile update error:', error);
      setMessage(error.message);
      return;
    }

    setMessage('Profile saved successfully!');
  };

  // JOB ELIGIBILITY
  const checkEligibility = (job) => {
    const studentSkills = (profile.skills || '')
      .toLowerCase()
      .split(',')
      .map(skill => skill.trim())
      .filter(Boolean);

    const requiredSkills = job.requiredSkills || [];

    const matchedSkills = requiredSkills.filter(skill =>
      studentSkills.includes(skill.toLowerCase())
    );

    const missingSkills = requiredSkills.filter(skill =>
      !studentSkills.includes(skill.toLowerCase())
    );

    const percentage = requiredSkills.length
      ? Math.round(
          (matchedSkills.length / requiredSkills.length) * 100
        )
      : 0;

    const yearEligible =
      !job.minYear || profile.year === job.minYear;

    return {
      eligible: missingSkills.length === 0 && yearEligible,
      percentage,
      matchedSkills,
      missingSkills,
      yearEligible,
    };
  };

  // APPLY FOR JOB
  const applyJob = async (job) => {
    const alreadyApplied = applications.some(
      item => item.role === job.role && item.company === job.company
    );

    if (alreadyApplied) {
      setMessage('You have already applied for this job.');
      return;
    }

    if (!checkEligibility(job).eligible) {
      setMessage('You are not eligible for this job.');
      return;
    }

    if (!profile.phone || !profile.course || !profile.skills) {
      setMessage('Please complete your profile before applying.');
      setActive('My Profile');
      return;
    }

    const { error } = await supabase
      .from('applications')
      .insert({
        job_id: job.id,
        student_id: user.id,
        recruiter_id: job.recruiterId,
        status: 'Under Review',
      });

    if (error) {
      console.error('Application submission error:', error);

      if (error.code === '23505') {
        setMessage('You have already applied for this job.');
      } else {
        setMessage(error.message || 'Application failed.');
      }

      return;
    }

    await fetchApplications();
    setMessage('Application submitted successfully!');
  };

  // RESUME UPLOAD - TEMPORARILY PRESERVED IN LOCAL STORAGE
  // RESUME UPLOAD TO SUPABASE STORAGE
const uploadResume = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (file.type !== 'application/pdf') {
    setMessage('Please upload a PDF file only.');
    e.target.value = '';
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    setMessage('File size must be under 2 MB.');
    e.target.value = '';
    return;
  }

  setUploadingResume(true);
  setMessage('');

  try {
    const oldPath = resumeData?.path || null;

    const filePath = `${user.id}/${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from('student-resumes')
      .upload(filePath, file, {
        contentType: 'application/pdf',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        resume_url: filePath,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (profileError) {
      await supabase.storage
        .from('student-resumes')
        .remove([filePath]);

      throw profileError;
    }

    if (oldPath) {
      const { error: deleteError } = await supabase.storage
        .from('student-resumes')
        .remove([oldPath]);

      if (deleteError) {
        console.error('Old resume deletion error:', deleteError);
      }
    }

    setResumeData({
      name: file.name,
      path: filePath,
      uploadedAt: new Date().toLocaleDateString(),
    });

    setMessage('Resume uploaded successfully!');
  } catch (error) {
    console.error('Resume upload error:', error);
    setMessage(error.message || 'Resume upload failed.');
  } finally {
    setUploadingResume(false);
    e.target.value = '';
  }
};

const downloadResume = async () => {
  if (!resumeData?.path) {
    setMessage('No resume found. Please upload your resume.');
    return;
  }

  const { data, error } = await supabase.storage
    .from('student-resumes')
    .createSignedUrl(resumeData.path, 60);

  if (error) {
    console.error('Resume download error:', error);
    setMessage(error.message || 'Unable to download resume.');
    return;
  }

  const link = document.createElement('a');
  link.href = data.signedUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.click();
};


// READ EXISTING RESUME FOR AI ANALYSIS

const prepareResumeAnalysis = async () => {
  if (!resumeData?.path) {
    setMessage('Please upload your resume first.');
    return;
  }

  setAnalyzingResume(true);
  setResumeAnalysis(null);
  setResumeText('');
  setMessage('');

  try {
    // 1. Download existing resume from Supabase
    const { data: file, error } = await supabase.storage
      .from('student-resumes')
      .download(resumeData.path);

    if (error) throw error;

    // 2. Extract PDF text
    const pdfFile = new File(
      [file],
      resumeData.name || 'resume.pdf',
      { type: 'application/pdf' }
    );

    const extractedText = await extractPdfText(pdfFile);

    setResumeText(extractedText);

    // 3. Send extracted text to AI Edge Function
    setMessage('AI is analyzing your resume...');

    const { data, error: aiError } =
      await supabase.functions.invoke('smooth-task', {
        body: {
          resumeText: extractedText,
          job: null
        }
      });

    
if (aiError) {
  console.error('AI FUNCTION ERROR:', aiError);

  const errorBody = await aiError.context?.json().catch(() => null);

  console.error('SERVER RESPONSE:', errorBody);

  throw new Error(errorBody?.error || aiError.message);
}


    if (!data?.success || !data?.analysis) {
      throw new Error(data?.error || 'AI analysis failed.');
    }

    // 4. Save AI result
    setResumeAnalysis(data.analysis);

    setMessage('Resume analysis completed successfully!');

  } catch (error) {
    console.error('Resume analysis error:', error);

    setMessage(
      error.message || 'Unable to analyze resume.'
    );

  } finally {
    setAnalyzingResume(false);
  }
};



  // FILTER JOBS
  const filteredJobs = jobs.filter(job => {
    const search = jobSearch.toLowerCase();

    const matchesSearch =
      job.role.toLowerCase().includes(search) ||
      job.company.toLowerCase().includes(search) ||
      job.skills.toLowerCase().includes(search);

    const matchesType =
      jobType === 'All' || job.type === jobType;

    return matchesSearch && matchesType;
  });

  // DASHBOARD
  const renderDashboard = () => (
    <>
      <section className="student-welcome">
        <div>
          <span className="welcome-tag">YOUR CAREER JOURNEY</span>
          Welcome back, {profile.name?.split(' ')[0] || 'Student'}! 👋
          <p>Your next opportunity could be just around the corner. Keep moving forward.</p>
        </div>
        <div className="welcome-decoration">✦</div>
      </section>

      <section className="student-stats">
        <article className="stat-card">
          <span className="stat-icon blue">▤</span>
          <p>Total Applications</p>
          <h2>{String(applications.length).padStart(2, '0')}</h2>
          <small>Jobs you've applied to</small>
        </article>

        <article className="stat-card">
          <span className="stat-icon green">✓</span>
          <p>Shortlisted</p>
          <h2>
            {String(
              applications.filter(a => a.status === 'Shortlisted').length
            ).padStart(2, '0')}
          </h2>
          <small>You're moving forward</small>
        </article>

        <article className="stat-card">
          <span className="stat-icon purple">✧</span>
          <p>Assessments</p>
          <h2>02</h2>
          <small>Assessments available</small>
        </article>

        <article className="stat-card">
          <span className="stat-icon orange">◎</span>
          <p>Profile Completion</p>
          <h2>
            {profile.phone && profile.course && profile.skills
              ? '100%'
              : '65%'}
          </h2>
          <small>Complete your profile</small>
        </article>
      </section>

      <section className="student-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Applications</h3>
            <p>Track your latest job applications</p>
          </div>
          <button onClick={() => setActive('My Applications')}>
            View all →
          </button>
        </div>

        {applications.slice(0, 3).map(item => (
          <div className="application-row" key={item.id}>
            <div className="company-avatar">
              {item.company.charAt(0)}
            </div>
            <div className="application-info">
              <strong>{item.role}</strong>
              <span>{item.company}</span>
            </div>
            <div className="application-meta">
              <span className={`application-status ${item.status.toLowerCase().replaceAll(' ', '-')}`}>
                {item.status}
              </span>
              <small>{item.date}</small>
            </div>
          </div>
        ))}

        {applications.length === 0 && (
          <p className="job-empty">You haven't applied for any jobs yet.</p>
        )}
      </section>

      <section className="student-panel jobs-panel">
        <div className="panel-heading">
          <div>
            <h3>Recommended Opportunities</h3>
            <p>Explore roles that match your interests</p>
          </div>
          <button onClick={() => setActive('Browse Jobs')}>
            Browse jobs →
          </button>
        </div>

        <div className="recommended-grid">
          {jobs.slice(0, 3).map(job => (
            <article className="recommended-card" key={job.id}>
              <div className="job-top">
                <div className="company-avatar">
                  {job.company.charAt(0)}
                </div>
                <span className="match-label">
                  {checkEligibility(job).percentage}% match
                </span>
              </div>
              <h4>{job.role}</h4>
              <p>{job.company}</p>
              <div className="job-details">
                <span>{job.type}</span>
                <span>{job.salary}</span>
              </div>
              <button onClick={() => setActive('Browse Jobs')}>
                View opportunity →
              </button>
            </article>
          ))}
        </div>

        {jobs.length === 0 && (
          <p className="job-empty">No active jobs available right now.</p>
        )}
      </section>
    </>
  );

  // PROFILE
  const renderProfile = () => (
    <section className="student-panel">
      <div className="panel-heading">
        <div>
          <h3>My Student Profile</h3>
          <p>Manage your personal and academic details</p>
        </div>
      </div>

      <form onSubmit={updateProfile} className="student-form">
        {[
          ['name', 'Full Name', 'text'],
          ['email', 'Email Address', 'email'],
          ['phone', 'Phone Number', 'tel'],
          ['course', 'Course', 'text'],
          ['branch', 'Branch / Specialization', 'text'],
          ['skills', 'Skills (e.g. Java, React, SQL)', 'text'],
        ].map(([key, label, type]) => (
          <label className="field" key={key}>
            <span>{label}</span>
            <input
              type={type}
              value={profile[key]}
              onChange={e =>
                setProfile({ ...profile, [key]: e.target.value })
              }
              required={key !== 'branch'}
            />
          </label>
        ))}

        <label className="field">
          <span>Academic Year</span>
          <select
            value={profile.year}
            onChange={e =>
              setProfile({ ...profile, year: e.target.value })
            }
          >
            <option>Final Year</option>
            <option>Third Year</option>
            <option>Second Year</option>
            <option>First Year</option>
          </select>
        </label>

        <button className="profile-action" type="submit">
          Save Profile
        </button>
      </form>
    </section>
  );

  // RESUME
  const renderResume = () => (
    <section className="student-panel">
      <div className="panel-heading">
        <div>
          <h3>My Resume</h3>
          <p>Upload and manage your latest resume</p>
        </div>
      </div>

      <div className="resume-upload">
        <div className="resume-symbol">PDF</div>

        {resumeData ? (
          <>
            <h3>{resumeData.name}</h3>
            <p>Uploaded on: {resumeData.uploadedAt}</p>
            <button
  type="button"
  onClick={downloadResume}
  className="profile-action"
>
  Download Resume ↓
</button>
<button
  type="button"
  onClick={prepareResumeAnalysis}
  className="profile-action"
  disabled={analyzingResume}
>
  {analyzingResume ? 'Reading Resume...' : 'Analyze My Resume ✨'}
</button>

            <p>You can replace your existing resume below.</p>
          </>
        ) : (
          <>
            <h3>Upload your resume</h3>
            <p>PDF format only · Maximum file size 2 MB</p>
          </>
        )}

        <label className="profile-action upload-label">
          {uploadingResume
  ? 'Uploading...'
  : resumeData
    ? 'Replace Resume'
    : 'Choose PDF File'}
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={uploadResume}
            hidden
          />
        </label>
      </div>
      

{resumeAnalysis && (
  <div className="resume-analysis">
    <h3>🤖 AI Resume Analysis</h3>

    <div className="resume-score-grid">
      <div className="resume-score-card">
        <h4>Overall Resume Score</h4>
        <strong>{resumeAnalysis.overallScore}/100</strong>
      </div>

      <div className="resume-score-card">
        <h4>ATS Compatibility</h4>
        <strong>{resumeAnalysis.atsScore}/100</strong>
      </div>
    </div>

    <p>{resumeAnalysis.summary}</p>

    <h4>💪 Strengths</h4>
    <ul>
      {resumeAnalysis.strengths?.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>

    <h4>⚠️ Weak Points</h4>
    <ul>
      {resumeAnalysis.weaknesses?.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>

    <h4>📌 Missing Information</h4>
    <ul>
      {resumeAnalysis.missingInformation?.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>

    <h4>🚀 Improvement Suggestions</h4>
    <ul>
      {resumeAnalysis.improvements?.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>

    <h4>🔍 Missing Keywords</h4>
    <ul>
      {resumeAnalysis.missingKeywords?.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  </div>
)}

    </section>
    
  );



  // BROWSE JOBS
  const renderJobs = () => (
    <section className="student-panel">
      <div className="panel-heading">
        <div>
          <h3>Explore Job Opportunities</h3>
          <p>Discover and apply for your dream job</p>
        </div>
      </div>

      <div className="job-filters">
        <input
          type="search"
          placeholder="Search company, role or skills..."
          value={jobSearch}
          onChange={e => setJobSearch(e.target.value)}
        />

        <select
          value={jobType}
          onChange={e => setJobType(e.target.value)}
        >
          <option value="All">All Job Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Internship">Internship</option>
        </select>
      </div>

      <p className="job-result-count">
        {loadingJobs
          ? 'Loading opportunities...'
          : `Showing ${filteredJobs.length} opportunities`}
      </p>

      <div className="recommended-grid">
        {filteredJobs.map(job => {
          const alreadyApplied = applications.some(
            a => a.role === job.role && a.company === job.company
          );

          const result = checkEligibility(job);

          return (
            <article className="recommended-card" key={job.id}>
              <div className="job-top">
                <div className="company-avatar">
                  {job.company.charAt(0)}
                </div>
                <span className="match-label">
                  {result.percentage}% match
                </span>
              </div>

              <h4>{job.role}</h4>
              <p>{job.company}</p>

              <div className="job-details">
                <span>{job.type}</span>
                <span>{job.salary}</span>
              </div>

              <p><strong>Skills:</strong> {job.skills || 'Not specified'}</p>

              <div className="eligibility-box">
                <div className="eligibility-heading">
                  <strong>Job Eligibility</strong>
                  <span>{result.percentage}% Match</span>
                </div>

                <div className="eligibility-progress">
                  <div style={{ width: `${result.percentage}%` }} />
                </div>

                <p>
                  Matched Skills: {result.matchedSkills.join(', ') || 'None'}
                </p>

                {result.eligible ? (
                  <span className="eligibility-success">
                    ✓ Eligible to Apply
                  </span>
                ) : (
                  <>
                    <span className="eligibility-fail">✕ Not Eligible</span>
                    <p>
                      Missing Skills: {result.missingSkills.join(', ') || 'None'}
                    </p>
                  </>
                )}
              </div>

              <button
                className={alreadyApplied ? 'already-applied' : ''}
                disabled={alreadyApplied || !result.eligible}
                onClick={() => applyJob(job)}
              >
                {alreadyApplied
                  ? 'Already Applied ✓'
                  : result.eligible
                    ? 'Apply Now →'
                    : 'Not Eligible'}
              </button>
            </article>
          );
        })}
      </div>

      {!loadingJobs && filteredJobs.length === 0 && (
        <p className="job-empty">
          No matching jobs found. Try another search.
        </p>
      )}
    </section>
  );

  // APPLICATIONS
  const renderApplications = () => {
    const filteredApplications = applications.filter(item => {
      const search = applicationSearch.toLowerCase();

      const matchesSearch =
        item.company.toLowerCase().includes(search) ||
        item.role.toLowerCase().includes(search);

      const matchesStatus =
        applicationFilter === 'All' ||
        item.status === applicationFilter;

      return matchesSearch && matchesStatus;
    });

    return (
      <section className="student-panel">
        <div className="panel-heading">
          <div>
            <h3>My Applications</h3>
            <p>Track the status of your applications</p>
          </div>
        </div>

        <div className="job-filters">
          <input
            type="search"
            placeholder="Search company or job role..."
            value={applicationSearch}
            onChange={e => setApplicationSearch(e.target.value)}
          />

          <select
            value={applicationFilter}
            onChange={e => setApplicationFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Under Review">Under Review</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <p className="job-result-count">
          Showing {filteredApplications.length} applications
        </p>

        {filteredApplications.map(item => (
          <div className="application-row" key={item.id}>
            <div className="company-avatar">
              {item.company.charAt(0)}
            </div>

            <div className="application-info">
              <strong>{item.role}</strong>
              <span>{item.company}</span>
            </div>

            <div className="application-meta">
              <span className={`application-status ${item.status.toLowerCase().replaceAll(' ', '-')}`}>
                {item.status}
              </span>
              <small>{item.date}</small>
            </div>
          </div>
        ))}

        {filteredApplications.length === 0 && (
          <p className="job-empty">
            No applications found. Try another search or status.
          </p>
        )}
      </section>
    );
  };

  const renderInterviews = () => {
  if (loadingInterviews) {
    return <div className="student-panel">Loading interviews...</div>;
  }

  if (interviews.length === 0) {
    return (
      <div className="student-panel">
        <div className="panel-heading">
          <h2>My Interviews</h2>
        </div>
        <p>No interviews scheduled yet.</p>
      </div>
    );
  }

  return (
    <div className="student-panel">
      <div className="panel-heading">
        <h2>My Interviews</h2>
      </div>

      {interviews.map((item) => (
        <div className="application-row" key={item.id}>
          <div className="company-avatar">
            {item.company?.charAt(0)?.toUpperCase() || 'C'}
          </div>

          <div className="application-info">
            <h3>{item.role}</h3>
            <p>{item.company}</p>

            <div className="application-meta">
              <span>📅 {item.date}</span>
              <span>🕒 {item.time}</span>
              <span>{item.mode}</span>
            </div>

            {item.location && (
              <p>
                {/^https?:\/\//i.test(item.location) ? (
                  <a
                    href={item.location}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Join Interview
                  </a>
                ) : (
                  item.location
                )}
              </p>
            )}

            {item.notes && <p>Notes: {item.notes}</p>}
          </div>

          <span className="application-status">
            {item.status}
          </span>
        </div>
      ))}
    </div>
  );
};
  // ASSESSMENTS
  const renderAssessments = () => (
    <section className="student-panel">
      <div className="panel-heading">
        <div>
          <h3>Assessments</h3>
          <p>Test your skills and prepare for placements</p>
        </div>
      </div>

      <div className="recommended-grid">
        {[
          'Aptitude Assessment',
          'Technical Fundamentals'
        ].map((test, i) => (
          <article className="recommended-card" key={test}>
            <div className="company-avatar">{i + 1}</div>
            <h4>{test}</h4>
            <p>
              {i === 0
                ? 'Quantitative aptitude and logical reasoning'
                : 'Programming and computer science basics'}
            </p>
            <div className="job-details">
              <span>20 Questions</span>
              <span>20 Minutes</span>
            </div>
            <button onClick={() => setSelectedAssessment(test)}>
              Start Assessment →
            </button>
          </article>
        ))}
      </div>

      <div className="student-panel" style={{ marginTop: 25 }}>
        <div className="panel-heading">
          <div>
            <h3>My Assessment History</h3>
            <p>Your previous test results</p>
          </div>
        </div>

        {(() => {
          let allResults = {};

          try {
            allResults = JSON.parse(
              localStorage.getItem('smart_hire_assessment_results') || '{}'
            );
          } catch {
            allResults = {};
          }

          const studentKey =
            localStorage.getItem('smart_hire_session') || 'guest';

          const history = allResults[studentKey] || [];

          return history.length > 0 ? (
            history.map((result, index) => (
              <div className="application-row" key={index}>
                <div className="company-avatar">✓</div>

                <div className="application-info">
                  <strong>{result.type}</strong>
                  <span>{result.date}</span>
                </div>

                <div className="application-meta">
                  <span className={`application-status ${result.status === 'Passed' ? 'shortlisted' : 'under-review'}`}>
                    {result.status}
                  </span>
                  <small>
                    {result.score}/{result.total} · {result.percentage}%
                  </small>
                </div>
              </div>
            ))
          ) : (
            <p style={{ padding: 20, color: '#9296a9' }}>
              No assessment history yet. Complete a test to see your result here.
            </p>
          );
        })()}
      </div>
    </section>
  );

  const sections = {
    Dashboard: renderDashboard,
    'My Profile': renderProfile,
    'My Resume': renderResume,
    'Browse Jobs': renderJobs,
    'My Applications': renderApplications,
    Assessments: renderAssessments,
    'My Interviews': renderInterviews,
  };

  if (selectedAssessment) {
    return (
      <Assessment
        type={selectedAssessment}
        onBack={() => setSelectedAssessment(null)}
      />
    );
  }

  return (
    <div className="student-layout">
      <aside className="student-sidebar">
        <div className="student-brand">
          <span className="brand-icon">S</span>
          <span>
            SMART HIRE
            <small>STUDENT PORTAL</small>
          </span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav>
          {menu.map(([icon, label]) => (
            <button
              key={label}
              className={
                active === label
                  ? 'student-nav active'
                  : 'student-nav'
              }
              onClick={() => {
                setActive(label);
                setMessage('');
              }}
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="student-avatar">
            {(profile.name || 'S').charAt(0).toUpperCase()}
          </div>
          <div className="sidebar-user">
            <strong>{profile.name || 'Student'}</strong>
            <small>Student Account</small>
          </div>
          <button
            className="logout-btn"
            onClick={logout}
            title="Logout"
          >
            ↗
          </button>
        </div>
      </aside>

      <main className="student-main">
        <header className="student-header">
          <div>
            <span className="header-eyebrow">STUDENT WORKSPACE</span>
            <h2>{active}</h2>
          </div>

          <div className="header-right">
            <span className="status-dot"></span>
            <span>Academic Year 2026–27</span>
            <div className="header-avatar">
              {(user?.name || 'S').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {message && (
          <div className="student-message">
            {message}
            <button onClick={() => setMessage('')}>×</button>
          </div>
        )}

        <div className="active-section">
          <h2 style={{ marginBottom: 20 }}>{active}</h2>
          {sections[active]()}
        </div>

        <footer className="student-footer">
          SMART HIRE © 2026 · Empowering your career journey.
        </footer>
      </main>
    </div>
  );
}
