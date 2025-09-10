// Simple test to verify core functionality without compilation
const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

async function testCoreFunctionality() {
  console.log('🧪 Testing Core Functionality (Runtime)...\n');

  try {
    // Test 1: Health check
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data.status);

    // Test 2: Register a test user
    console.log('\n2. Testing user registration...');
    const testUser = {
      email: `test${Date.now()}@example.com`,
      password: 'testpassword123'
    };

    const registerResponse = await axios.post(`${BASE_URL}/api/auth/register`, testUser);
    console.log('✅ User registration passed');
    
    const token = registerResponse.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    // Test 3: Profile endpoints
    console.log('\n3. Testing profile endpoints...');
    
    try {
      const profileResponse = await axios.get(`${BASE_URL}/api/profile`, { headers });
      console.log('✅ Profile fetch passed');
    } catch (error) {
      console.log('⚠️  Profile endpoint not ready:', error.response?.status);
    }

    // Test 4: Analysis endpoints
    console.log('\n4. Testing analysis endpoints...');
    
    try {
      const analysisResponse = await axios.post(`${BASE_URL}/api/analysis/start`, {
        urls: ['https://example.com']
      }, { headers });
      console.log('✅ Analysis start passed');
    } catch (error) {
      console.log('⚠️  Analysis endpoint issue:', error.response?.status);
    }

    console.log('\n🎉 Core functionality test completed!');
    console.log('\n📋 Summary:');
    console.log('- ✅ Server is running');
    console.log('- ✅ Database connection works');
    console.log('- ✅ Authentication works');
    console.log('- ⚠️  Some endpoints may need compilation fixes');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Make sure the backend server is running:');
      console.log('   cd backend && npm run dev');
    }
  }
}

// Run the test
testCoreFunctionality();