const API_URL = 'http://localhost:5000/api';
const PASSWORD = 'Password@123';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      `${options.method || 'GET'} ${path} returned ${response.status}: ${
        data?.message || JSON.stringify(data)
      }`
    );
  }

  return data;
}

async function login(email) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email,
      password: PASSWORD,
    }),
  });
}

function authHeader(token) {
  return {
    Authorization: `Bearer ${token}`,
  };
}

function pass(message) {
  console.log(`PASS: ${message}`);
}

async function runTests() {
  console.log('\nCampusHire API test started\n');

  // 1. Health endpoint
  const health = await request('/health');

  if (health.status !== 'ok') {
    throw new Error('Health endpoint did not return status: ok');
  }

  pass('Health endpoint');

  // 2. Public branch list
  const branches = await request('/students/branches');

  if (!Array.isArray(branches) || branches.length !== 6) {
    throw new Error(`Expected 6 branches, received ${branches.length}`);
  }

  pass('Public branch list contains 6 branches');

  // 3. Student login
  const studentLogin = await login('aarav@college.edu');

  if (
    !studentLogin.token ||
    studentLogin.user.role !== 'student'
  ) {
    throw new Error('Student login response is invalid');
  }

  const studentToken = studentLogin.token;

  pass('Student login');

  // 4. Student profile
  const studentProfile = await request('/students/me', {
    headers: authHeader(studentToken),
  });

  if (
    studentProfile.roll_no !== '21CSE001' ||
    studentProfile.branch_code !== 'CSE'
  ) {
    throw new Error('Unexpected student profile data');
  }

  pass('Student profile');

  // 5. Eligible jobs
  const eligibleJobs = await request('/jobs/eligible', {
    headers: authHeader(studentToken),
  });

  if (!Array.isArray(eligibleJobs)) {
    throw new Error('Eligible jobs response is not an array');
  }

  pass(`Student eligible jobs (${eligibleJobs.length} found)`);

  // 6. Student applications
  const studentApplications = await request('/applications/mine', {
    headers: authHeader(studentToken),
  });

  if (
    !Array.isArray(studentApplications) ||
    studentApplications.length < 1
  ) {
    throw new Error('Expected Aarav to have at least one application');
  }

  pass(`Student applications (${studentApplications.length} found)`);

  // 7. Student notifications
  const studentNotifications = await request('/notifications', {
    headers: authHeader(studentToken),
  });

  if (!Array.isArray(studentNotifications.notifications)) {
    throw new Error('Notifications response is invalid');
  }

  pass(
    `Student notifications (${studentNotifications.notifications.length} found)`
  );

  // 8. Student blocked from admin route
  const forbiddenResponse = await fetch(`${API_URL}/admin/stats`, {
    headers: {
      Authorization: `Bearer ${studentToken}`,
    },
  });

  if (forbiddenResponse.status !== 403) {
    throw new Error(
      `Expected student admin request to return 403, received ${forbiddenResponse.status}`
    );
  }

  pass('Role protection blocks student from admin route');

  // 9. Approved company login
  const companyLogin = await login('hr@technova.com');

  if (
    !companyLogin.token ||
    companyLogin.user.role !== 'company'
  ) {
    throw new Error('Company login response is invalid');
  }

  const companyToken = companyLogin.token;

  pass('Approved company login');

  // 10. Company profile
  const companyProfile = await request('/companies/me', {
    headers: authHeader(companyToken),
  });

  if (
    companyProfile.company_name !== 'TechNova Solutions' ||
    !companyProfile.is_approved
  ) {
    throw new Error('Unexpected company profile data');
  }

  pass('Approved company profile');

  // 11. Company jobs
  const companyJobs = await request('/jobs/mine', {
    headers: authHeader(companyToken),
  });

  if (!Array.isArray(companyJobs) || companyJobs.length !== 2) {
    throw new Error(
      `Expected TechNova to have 2 jobs, received ${companyJobs.length}`
    );
  }

  pass('Company job list contains 2 jobs');

  // 12. Applicants for the first TechNova job
  const softwareJob =
    companyJobs.find((job) => job.title === 'Software Engineer') ||
    companyJobs[0];

  const applicantsResponse = await request(
    `/applications/job/${softwareJob.id}`,
    {
      headers: authHeader(companyToken),
    }
  );

  if (!Array.isArray(applicantsResponse.applicants)) {
    throw new Error('Applicant response is invalid');
  }

  pass(
    `Company applicant list (${applicantsResponse.applicants.length} found)`
  );

  // 13. Pending company login and profile
  const pendingCompanyLogin = await login('jobs@dataleaf.ai');
  const pendingCompanyProfile = await request('/companies/me', {
    headers: authHeader(pendingCompanyLogin.token),
  });

  if (pendingCompanyProfile.is_approved) {
    throw new Error('DataLeaf should still be pending approval');
  }

  pass('Pending company profile');

  // 14. Pending company blocked from posting
  const blockedJobResponse = await fetch(`${API_URL}/jobs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${pendingCompanyLogin.token}`,
    },
    body: JSON.stringify({
      title: 'Test Job',
      description: 'This test job must not be created.',
      job_type: 'full_time',
      package_lpa: 5,
      location: 'Remote',
      min_cgpa: 7,
      eligible_year: 4,
      deadline: '2027-03-31',
      branch_ids: [1],
    }),
  });

  if (blockedJobResponse.status !== 403) {
    const body = await blockedJobResponse.text();

    throw new Error(
      `Expected pending company job post to return 403, received ${blockedJobResponse.status}: ${body}`
    );
  }

  pass('Pending company is blocked from posting jobs');

  // 15. Admin login
  const adminLogin = await login('admin@campushire.com');

  if (
    !adminLogin.token ||
    adminLogin.user.role !== 'admin'
  ) {
    throw new Error('Admin login response is invalid');
  }

  const adminToken = adminLogin.token;

  pass('Admin login');

  // 16. Admin dashboard stats
  const stats = await request('/admin/stats', {
    headers: authHeader(adminToken),
  });

  const expectedTotals = {
    total_students: 6,
    placed_students: 1,
    approved_companies: 2,
    pending_companies: 1,
    total_jobs: 4,
    total_applications: 5,
  };

  for (const [key, expected] of Object.entries(expectedTotals)) {
    if (stats.totals[key] !== expected) {
      throw new Error(
        `Expected ${key} to equal ${expected}, received ${stats.totals[key]}`
      );
    }
  }

  pass('Admin dashboard totals');

  // 17. Admin company list
  const companies = await request('/companies', {
    headers: authHeader(adminToken),
  });

  if (!Array.isArray(companies) || companies.length !== 3) {
    throw new Error(`Expected 3 companies, received ${companies.length}`);
  }

  pass('Admin company list contains 3 companies');

  // 18. Admin student list
  const students = await request('/students', {
    headers: authHeader(adminToken),
  });

  if (!Array.isArray(students) || students.length !== 6) {
    throw new Error(`Expected 6 students, received ${students.length}`);
  }

  pass('Admin student list contains 6 students');

  console.log('\nAll CampusHire API tests passed.\n');
}

runTests().catch((error) => {
  console.error('\nTEST FAILED');
  console.error(error.message);
  console.error('\nCheck the backend terminal for the full server error.\n');
  process.exit(1);
});