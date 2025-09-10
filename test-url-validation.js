import { head } from 'axios';

async function testUrlValidation() {
  console.log('🔍 Testing URL validation for social media profiles\n');

  const testUrls = [
    'https://www.linkedin.com/company/microsoft',
    'https://twitter.com/microsoft',
    'https://www.facebook.com/Microsoft',
    'https://www.instagram.com/microsoft',
    'https://www.linkedin.com/company/nonexistentcompany12345',
    'https://twitter.com/nonexistentcompany12345',
  ];

  for (const url of testUrls) {
    try {
      console.log(`Testing: ${url}`);
      
      const response = await head(url, {
        timeout: 5000,
        validateStatus: (status) => status < 400,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      
      console.log(`✅ Valid (${response.status}): ${url}\n`);
    } catch (error) {
      if (error.response) {
        console.log(`❌ Invalid (${error.response.status}): ${url}\n`);
      } else {
        console.log(`❌ Error: ${url} - ${error.message}\n`);
      }
    }
  }
}

testUrlValidation();