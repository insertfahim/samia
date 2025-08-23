// Script to test image URLs
const https = require("https");
const http = require("http");

const imageUrls = [
    {
        name: "Paris",
        url: "https://images.unsplash.com/photo-1502602898535-b8da25abf50c?w=800",
    },
    {
        name: "Bangkok",
        url: "https://images.unsplash.com/photo-1508009603885-50cf7c079365?w=800",
    },
    {
        name: "Amsterdam",
        url: "https://images.unsplash.com/photo-1512470876302-972faa02aa51?w=800",
    },
];

async function testImageUrls() {
    console.log("🔍 Testing image URLs...\n");

    for (const { name, url } of imageUrls) {
        try {
            console.log(`Testing ${name}: ${url}`);
            const response = await fetch(url, { method: "HEAD" });

            if (response.ok) {
                console.log(`✅ ${name}: Image loads successfully`);
            } else {
                console.log(
                    `❌ ${name}: Image failed to load (Status: ${response.status})`
                );
            }
        } catch (error) {
            console.log(`❌ ${name}: Network error - ${error.message}`);
        }
        console.log("");
    }
}

testImageUrls();
