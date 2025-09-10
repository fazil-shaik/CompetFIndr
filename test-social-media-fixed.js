const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

// Test with real companies that have known social media presence
const testCompanies = [
  { name: 'Microsoft', domain: 'microsoft.com' },
  { name: 'Apple', domain: 'apple.com' },
  { name: 'Google', domain: 'google.com' },
  { name: 'TestCompany123', domain: 'nonexistentcompany123.com' } // This should use demo data
];

async function testSocialMediaIntelligenceFixed() {
  console.log('🚀 Testing Fixed Social Media Intelligence Feature\n');
  console.log('This test will:');
  console.log('1. Try to find real social media profiles');
  console.log('2. Validate URLs to prevent google.com redirects');
  console.log('3. Use demo data with clear indicators when real profiles not found');
  console.log('4. Extract social links from company websites\n');

  try {
    // Test each company
    for (const company of testCompanies) {
      console.log(`\n🏢 Testing: ${company.name} (${company.domain})`);
      console.log('=' .repeat(50));
      
      try {
        const response = await axios.post(`${API_BASE_URL}/test/social-media-analyze`, {
          companyName: company.name,
          domain: company.domain
        }, {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        const analysis = response.data.data;
        
        console.log(`✅ Analysis completed for ${company.name}`);
        console.log(`   📊 Platforms found: ${analysis.platforms.length}`);
        console.log(`   📈 Overall engagement: ${analysis.overallEngagement}%`);
        console.log(`   🏆 Best platform: ${analysis.bestPerformingPlatform}`);
        console.log(`   🔥 Viral content: ${analysis.viralContent.length} posts`);
        
        // Show platform details
        console.log('\n   📱 Platform Details:');
        analysis.platforms.forEach(platform => {
          const urlType = platform.url.startsWith('#demo-') ? '(DEMO)' : '(REAL)';
          const source = platform.source ? `[${platform.source.toUpperCase()}]` : '';
          console.log(`      ${platform.platform}: ${platform.url} ${urlType} ${source}`);
          console.log(`         Handle: ${platform.handle}`);
          console.log(`         Followers: ${platform.followers.toLocaleString()}`);
          console.log(`         Engagement: ${platform.engagementRate}%`);
        });

        // Show content strategy
        console.log('\n   🎯 Content Strategy:');
        console.log(`      Primary themes: ${analysis.contentStrategy.primaryThemes.join(', ')}`);
        console.log(`      Posting pattern: ${analysis.contentStrategy.postingPattern}`);
        
        // Show competitive insights
        console.log('\n   💡 Competitive Insights:');
        console.log(`      Strengths: ${analysis.competitiveInsights.strengths.length}`);
        console.log(`      Weaknesses: ${analysis.competitiveInsights.weaknesses.length}`);
        console.log(`      Opportunities: ${analysis.competitiveInsights.opportunities.length}`);

      } catch (error) {
        console.log(`❌ ${company.name}: ${error.response?.data?.error || error.message}`);
      }
    }

    console.log('\n\n🎉 Testing completed!');
    console.log('\n📋 Key Improvements Made:');
    console.log('✅ Real URL validation to prevent google.com redirects');
    console.log('✅ Website social link extraction');
    console.log('✅ Demo data clearly marked with #demo- URLs');
    console.log('✅ Multiple URL variations tested per platform');
    console.log('✅ Proper error handling and fallbacks');
    console.log('✅ Source tracking (website vs search vs demo)');

  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
  }
}

// Test URL validation function
async function testUrlValidation() {
  console.log('\n🔍 Testing URL Validation Function\n');
  
  const testUrls = [
    'https://www.linkedin.com/company/microsoft',
    'https://twitter.com/microsoft',
    'https://www.facebook.com/Microsoft',
    'https://www.linkedin.com/company/nonexistentcompany12345',
    'https://twitter.com/nonexistentcompany12345'
  ];

  for (const url of testUrls) {
    try {
      console.log(`Testing: ${url}`);
      
      const response = await axios.head(url, {
        timeout: 5000,
        validateStatus: (status) => status < 400,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      
      console.log(`✅ Valid (${response.status})`);
    } catch (error) {
      if (error.response) {
        console.log(`❌ Invalid (${error.response.status})`);
      } else {
        console.log(`❌ Error: ${error.code || error.message}`);
      }
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testUrlValidation().then(() => {
    testSocialMediaIntelligenceFixed();
  });
}

module.exports = { testSocialMediaIntelligenceFixed, testUrlValidation };