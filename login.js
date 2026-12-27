// ==========================================================================
// ASTC PTUT - Login Page Logic & Three.js Particle Background
// ==========================================================================

// --- 1. Tilt Effect for Login Panel ---
const loginPanel = document.querySelector('.login-glass-panel');

if (loginPanel) {
    loginPanel.addEventListener('mousemove', (e) => {
        const rect = loginPanel.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Very subtle tilt for the login panel
        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;
        
        loginPanel.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });
    
    loginPanel.addEventListener('mouseleave', () => {
        loginPanel.style.transform = '';
    });
}

// --- 2. Three.js Particle Background Setup ---

const canvasContainer = document.getElementById('login-canvas-container');

// Scene, Camera, Renderer
const scene = new THREE.Scene();
// Fog to make particles fade in the distance
scene.fog = new THREE.FogExp2(0x060B19, 0.001); 

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 100;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
canvasContainer.appendChild(renderer.domElement);

// --- 2a. The Particles (Neural Network / Digital Rain feel) ---
const particleCount = 2000;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
const velocities = [];

for (let i = 0; i < particleCount; i++) {
    // Random positions spread across a wide area
    positions[i * 3] = (Math.random() - 0.5) * 400;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 400;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 400;

    // Velocity moving upwards and slightly sideways
    velocities.push({
        x: (Math.random() - 0.5) * 0.1,
        y: Math.random() * 0.2 + 0.1, 
        z: (Math.random() - 0.5) * 0.1
    });
}

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

// Mix of Green and Blue particles
const material = new THREE.PointsMaterial({
    color: 0x00d2ff, // ASTC Blue
    size: 0.8,
    transparent: true,
    opacity: 0.6
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);

// Create a second set of red particles (sparser)
const redParticleCount = 100;
const redGeometry = new THREE.BufferGeometry();
const redPositions = new Float32Array(redParticleCount * 3);
const redVelocities = [];

for (let i = 0; i < redParticleCount; i++) {
    redPositions[i * 3] = (Math.random() - 0.5) * 400;
    redPositions[i * 3 + 1] = (Math.random() - 0.5) * 400;
    redPositions[i * 3 + 2] = (Math.random() - 0.5) * 400;

    redVelocities.push({
        x: (Math.random() - 0.5) * 0.1,
        y: Math.random() * 0.2 + 0.1, 
        z: (Math.random() - 0.5) * 0.1
    });
}
redGeometry.setAttribute('position', new THREE.BufferAttribute(redPositions, 3));
const redMaterial = new THREE.PointsMaterial({
    color: 0xff4d4d, // ASTC Red Glow
    size: 1.2,
    transparent: true,
    opacity: 0.8
});
const redParticles = new THREE.Points(redGeometry, redMaterial);
scene.add(redParticles);


// --- 2b. Mouse Tracking for subtle camera movement ---
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

// --- 2c. Animation Loop ---
function animate() {
    requestAnimationFrame(animate);

    // Update particle positions
    const posAttribute = geometry.attributes.position;
    for (let i = 0; i < particleCount; i++) {
        let y = posAttribute.getY(i);
        
        y += velocities[i].y;
        
        // Reset if it goes too high
        if (y > 200) {
            y = -200;
        }
        
        posAttribute.setY(i, y);
    }
    posAttribute.needsUpdate = true;

    // Update red particles
    const redPosAttribute = redGeometry.attributes.position;
    for (let i = 0; i < redParticleCount; i++) {
        let y = redPosAttribute.getY(i);
        y += redVelocities[i].y;
        if (y > 200) y = -200;
        redPosAttribute.setY(i, y);
    }
    redPosAttribute.needsUpdate = true;


    // Gentle camera drift based on mouse
    targetX = mouseX * 0.05;
    targetY = mouseY * 0.05;
    
    camera.position.x += (targetX - camera.position.x) * 0.02;
    camera.position.y += (-targetY - camera.position.y) * 0.02;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
}

animate();

// --- 3. Window Resize Handler ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
