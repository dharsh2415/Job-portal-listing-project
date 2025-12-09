import axios from 'axios';
import ExternalJob from '../models/ExternalJob.js';

// RapidAPI Configuration - read dynamically to ensure dotenv has loaded
const getRapidApiKey = () => process.env.RAPIDAPI_KEY || '';
const RAPIDAPI_HOST_JSEARCH = 'jsearch.p.rapidapi.com';
const RAPIDAPI_HOST_INTERNSHALA = 'internshala-api2.p.rapidapi.com';

// Default search queries for job aggregation
const DEFAULT_QUERIES = [
    'software developer',
    'web developer',
    'data analyst',
    'marketing manager',
    'business analyst'
];

const DEFAULT_LOCATION = 'India';

/**
 * Normalize job type to our enum values
 */
function normalizeJobType(type) {
    if (!type) return 'unknown';
    const lower = type.toLowerCase();
    if (lower.includes('full') || lower.includes('permanent')) return 'full-time';
    if (lower.includes('part')) return 'part-time';
    if (lower.includes('contract') || lower.includes('freelance')) return 'contract';
    if (lower.includes('intern')) return 'internship';
    if (lower.includes('remote')) return 'remote';
    return 'unknown';
}

/**
 * Determine source from job data
 */
function determineSource(job) {
    const publisher = (job.job_publisher || '').toLowerCase();
    if (publisher.includes('indeed')) return 'indeed';
    if (publisher.includes('linkedin')) return 'linkedin';
    if (publisher.includes('glassdoor')) return 'glassdoor';
    if (publisher.includes('google')) return 'google';
    return 'indeed'; // Default to indeed for JSearch results
}

/**
 * Fetch jobs from JSearch API (Indeed, LinkedIn, Google Jobs)
 */
export async function fetchJSearchJobs(query = 'software developer', location = DEFAULT_LOCATION) {
    const RAPIDAPI_KEY = getRapidApiKey();
    if (!RAPIDAPI_KEY) {
        console.log('⚠️ RAPIDAPI_KEY not set. Skipping JSearch fetch.');
        return [];
    }

    try {
        console.log(`🔍 Fetching jobs from JSearch: "${query}" in "${location}"`);

        const response = await axios.get('https://jsearch.p.rapidapi.com/search', {
            params: {
                query: `${query} in ${location}`,
                page: '1',
                num_pages: '2',
                date_posted: 'week'
            },
            headers: {
                'X-RapidAPI-Key': RAPIDAPI_KEY,
                'X-RapidAPI-Host': RAPIDAPI_HOST_JSEARCH
            },
            timeout: 30000
        });

        const jobs = response.data?.data || [];
        console.log(`✅ Found ${jobs.length} jobs from JSearch for "${query}"`);

        return jobs.map(job => ({
            sourceId: job.job_id,
            source: determineSource(job),
            title: job.job_title || 'Untitled',
            company: job.employer_name || 'Unknown Company',
            companyLogo: job.employer_logo || null,
            location: job.job_city ? `${job.job_city}, ${job.job_country}` : (job.job_country || 'Remote'),
            jobType: normalizeJobType(job.job_employment_type),
            salary: job.job_min_salary && job.job_max_salary
                ? `${job.job_salary_currency || '$'}${job.job_min_salary} - ${job.job_max_salary}`
                : (job.job_salary_period ? 'Competitive' : 'Not Specified'),
            description: job.job_description?.substring(0, 2000) || '',
            requirements: job.job_highlights?.Qualifications?.join('\n') || '',
            applyUrl: job.job_apply_link || job.job_google_link || '#',
            postedDate: job.job_posted_at_datetime_utc ? new Date(job.job_posted_at_datetime_utc) : new Date(),
            category: query,
            isActive: !job.job_is_remote ? true : true
        }));
    } catch (error) {
        console.error(`❌ JSearch API Error for "${query}":`, error.message);
        return [];
    }
}

/**
 * Fetch internships from Internshala API
 */
export async function fetchInternshalaJobs(category = 'web development') {
    const RAPIDAPI_KEY = getRapidApiKey();
    if (!RAPIDAPI_KEY) {
        console.log('⚠️ RAPIDAPI_KEY not set. Skipping Internshala fetch.');
        return [];
    }

    try {
        console.log(`🔍 Fetching internships from Internshala: "${category}"`);

        const response = await axios.get('https://internshala-api2.p.rapidapi.com/internships', {
            params: {
                category: category
            },
            headers: {
                'X-RapidAPI-Key': RAPIDAPI_KEY,
                'X-RapidAPI-Host': RAPIDAPI_HOST_INTERNSHALA
            },
            timeout: 30000
        });

        const internships = response.data?.internships || response.data || [];
        console.log(`✅ Found ${internships.length} internships from Internshala`);

        return internships.map((intern, index) => ({
            sourceId: intern.id?.toString() || `internshala_${Date.now()}_${index}`,
            source: 'internshala',
            title: intern.title || 'Internship Position',
            company: intern.company_name || intern.company || 'Unknown Company',
            companyLogo: intern.company_logo || null,
            location: intern.location || intern.locations?.join(', ') || 'Remote',
            jobType: 'internship',
            salary: intern.stipend || intern.stipend_text || 'Unpaid/Stipend Based',
            description: intern.description || '',
            requirements: intern.skills?.join(', ') || '',
            applyUrl: intern.link || intern.apply_link || `https://internshala.com`,
            postedDate: intern.posted_on ? new Date(intern.posted_on) : new Date(),
            category: category,
            isActive: true
        }));
    } catch (error) {
        console.error(`❌ Internshala API Error:`, error.message);
        return [];
    }
}

/**
 * Save jobs to database with deduplication
 */
export async function saveJobsToDatabase(jobs) {
    let saved = 0;
    let skipped = 0;
    let errors = 0;

    for (const jobData of jobs) {
        try {
            await ExternalJob.findOneAndUpdate(
                { sourceId: jobData.sourceId, source: jobData.source },
                {
                    ...jobData,
                    fetchedAt: new Date(),
                    isActive: true
                },
                { upsert: true, new: true }
            );
            saved++;
        } catch (error) {
            if (error.code === 11000) {
                skipped++;
            } else {
                errors++;
                console.error('Error saving job:', error.message);
            }
        }
    }

    return { saved, skipped, errors };
}

/**
 * Main aggregation function - fetches from all sources
 */
export async function aggregateAllJobs() {
    console.log('\n🚀 Starting job aggregation...');
    console.log('================================');

    const startTime = Date.now();
    let totalJobs = [];

    // Fetch from JSearch (Indeed, LinkedIn, Google)
    for (const query of DEFAULT_QUERIES) {
        try {
            const jobs = await fetchJSearchJobs(query, DEFAULT_LOCATION);
            totalJobs = [...totalJobs, ...jobs];
            // Rate limiting - wait 1 second between requests
            await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (error) {
            console.error(`Error fetching "${query}":`, error.message);
        }
    }

    // Fetch from Internshala
    const internshalaCategories = ['web development', 'software development', 'data science'];
    for (const category of internshalaCategories) {
        try {
            const internships = await fetchInternshalaJobs(category);
            totalJobs = [...totalJobs, ...internships];
            await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (error) {
            console.error(`Error fetching Internshala "${category}":`, error.message);
        }
    }

    // Save to database
    console.log(`\n📥 Saving ${totalJobs.length} jobs to database...`);
    const result = await saveJobsToDatabase(totalJobs);

    // Mark old jobs as inactive (older than 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    await ExternalJob.updateMany(
        { fetchedAt: { $lt: thirtyDaysAgo } },
        { isActive: false }
    );

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('\n================================');
    console.log('📊 Aggregation Complete!');
    console.log(`   Total fetched: ${totalJobs.length}`);
    console.log(`   Saved/Updated: ${result.saved}`);
    console.log(`   Skipped: ${result.skipped}`);
    console.log(`   Errors: ${result.errors}`);
    console.log(`   Duration: ${duration}s`);
    console.log('================================\n');

    return {
        totalFetched: totalJobs.length,
        ...result,
        duration: parseFloat(duration)
    };
}

/**
 * Get stats about external jobs in database
 */
export async function getJobStats() {
    const stats = await ExternalJob.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$source', count: { $sum: 1 } } }
    ]);

    const total = await ExternalJob.countDocuments({ isActive: true });
    const lastFetch = await ExternalJob.findOne().sort({ fetchedAt: -1 }).select('fetchedAt');

    return {
        total,
        bySource: stats.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
        lastUpdated: lastFetch?.fetchedAt || null
    };
}

/**
 * Test function for manual verification
 */
export async function testFetch() {
    console.log('🧪 Running test fetch...');
    const jobs = await fetchJSearchJobs('software developer', 'Bangalore');
    console.log('Sample job:', JSON.stringify(jobs[0], null, 2));
    return jobs;
}
