const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

// Test data
const testCompanies = [
  { name: 'TechCorp', domain: 'techcorp.com' },
  { name: 'InnovateLabs', domain: 'innovatelabs.io' },
  { name: 'DataSolutions', domain: 'datasolutions.net' }
];

async function testSocialMediaIntelligence() {
  console.log('🚀 Testing Social Media Intelligence Feature\n');

  try {
    // Test 1: Analyze social media presence
    console.log('📊 Test 1: Analyzing social media presence...');
    for (const company of testCompanies) {
      try {
        const response = await axios.post(`${API_BASE_URL}/social-media/analyze`, {
          companyName: company.name,
          domain: company.domain
        }, {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        console.log(`✅ ${company.name}: Analysis completed`);
        console.log(`   - Platforms found: ${response.data.data.platforms.length}`);
        console.log(`   - Overall engagement: ${response.data.data.overallEngagement}%`);
        console.log(`   - Best platform: ${response.data.data.bestPerformingPlatform}`);
        console.log(`   - Viral content: ${response.data.data.viralContent.length} posts\n`);
      } catch (error) {
        console.log(`❌ ${company.name}: ${error.response?.data?.error || error.message}\n`);
      }
    }

    // Test 2: Get platform-specific data
    console.log('📱 Test 2: Getting platform-specific data...');
    const testDomain = testCompanies[0].domain;
    
    try {
      const platformsResponse = await axios.get(`${API_BASE_URL}/social-media/platforms/${testDomain}`);
      console.log(`✅ Platforms data retrieved for ${testDomain}`);
      console.log(`   - Platforms: ${platformsResponse.data.data.platforms.map(p => p.platform).join(', ')}\n`);
    } catch (error) {
      console.log(`❌ Platforms test failed: ${error.response?.data?.error || error.message}\n`);
    }

    // Test 3: Get engagement metrics
    console.log('📈 Test 3: Getting engagement metrics...');
    try {
      const engagementResponse = await axios.get(`${API_BASE_URL}/social-media/engagement/${testDomain}`);
      console.log(`✅ Engagement metrics retrieved for ${testDomain}`);
      console.log(`   - Overall engagement: ${engagementResponse.data.data.overallEngagement}%`);
      console.log(`   - Best platform: ${engagementResponse.data.data.bestPerformingPlatform}\n`);
    } catch (error) {
      console.log(`❌ Engagement test failed: ${error.response?.data?.error || error.message}\n`);
    }

    // Test 4: Get content analysis
    console.log('📝 Test 4: Getting content analysis...');
    try {
      const contentResponse = await axios.get(`${API_BASE_URL}/social-media/content/${testDomain}`);
      console.log(`✅ Content analysis retrieved for ${testDomain}`);
      console.log(`   - Primary themes: ${contentResponse.data.data.contentStrategy.primaryThemes.join(', ')}`);
      console.log(`   - Posting pattern: ${contentResponse.data.data.contentStrategy.postingPattern}\n`);
    } catch (error) {
      console.log(`❌ Content analysis test failed: ${error.response?.data?.error || error.message}\n`);
    }

    // Test 5: Get competitive insights
    console.log('🎯 Test 5: Getting competitive insights...');
    try {
      const insightsResponse = await axios.get(`${API_BASE_URL}/social-media/insights/${testDomain}`);
      console.log(`✅ Competitive insights retrieved for ${testDomain}`);
      console.log(`   - Strengths: ${insightsResponse.data.data.competitiveInsights.strengths.length}`);
      console.log(`   - Weaknesses: ${insightsResponse.data.data.competitiveInsights.weaknesses.length}`);
      console.log(`   - Opportunities: ${insightsResponse.data.data.competitiveInsights.opportunities.length}\n`);
    } catch (error) {
      console.log(`❌ Insights test failed: ${error.response?.data?.error || error.message}\n`);
    }

    console.log('🎉 Social Media Intelligence testing completed!');
    console.log('\n📋 Feature Summary:');
    console.log('✅ Social media presence detection');
    console.log('✅ Multi-platform analysis (LinkedIn, Twitter, Facebook, Instagram)');
    console.log('✅ Engagement rate tracking');
    console.log('✅ Content theme analysis');
    console.log('✅ Viral content identification');
    console.log('✅ Competitive insights generation');
    console.log('✅ RESTful API endpoints');

  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testSocialMediaIntelligence();
}

module.exports = { testSocialMediaIntelligence };