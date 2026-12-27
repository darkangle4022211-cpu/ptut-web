// ==========================================================================
// ASTC PTUT - Landing Page Logic & Three.js 3D Globe
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    
    // --- 1. Tilt Effect for Cards ---
    const tiltCards = document.querySelectorAll('.tilt-card');

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; 
            const y = e.clientY - rect.top;  
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // --- 2. Three.js Network Globe Setup ---

    const canvasContainer = document.getElementById('canvas-container');

    if (canvasContainer) {
        // Scene, Camera, Renderer
        const scene = new THREE.Scene();

        // We put the globe more to the right, so we offset the camera slightly
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 15;
        camera.position.x = -5; // Move camera left to push globe right

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        canvasContainer.appendChild(renderer.domElement);

        // Group to hold globe and particles
        const globeGroup = new THREE.Group();
        scene.add(globeGroup);

        // The Globe Wireframe (Green like ASTC logo)
        const geometry = new THREE.SphereGeometry(8, 32, 32);
        const material = new THREE.MeshBasicMaterial({ 
            color: 0x117843, 
            wireframe: true,
            transparent: true,
            opacity: 0.3
        });
        const globe = new THREE.Mesh(geometry, material);
        globeGroup.add(globe);

        // Outer Particles (Blue like ASTC logo)
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = 800;
        const posArray = new Float32Array(particlesCount * 3);

        for(let i = 0; i < particlesCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 25;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.05,
            color: 0x004e92,
            transparent: true,
            opacity: 0.8
        });

        const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
        globeGroup.add(particlesMesh);

        // Accent Stars (Red like ASTC logo)
        const redStarsGeometry = new THREE.BufferGeometry();
        const redStarsCount = 50;
        const redPosArray = new Float32Array(redStarsCount * 3);

        for(let i = 0; i < redStarsCount * 3; i++) {
            redPosArray[i] = (Math.random() - 0.5) * 20;
        }

        redStarsGeometry.setAttribute('position', new THREE.BufferAttribute(redPosArray, 3));
        const redStarsMaterial = new THREE.PointsMaterial({
            size: 0.15,
            color: 0xD32F2F,
            transparent: true,
            opacity: 1
        });

        const redStarsMesh = new THREE.Points(redStarsGeometry, redStarsMaterial);
        globeGroup.add(redStarsMesh);

        // Mouse Interactivity
        let mouseX = 0;
        let mouseY = 0;

        document.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        });

        // Animation Loop
        const animate = () => {
            requestAnimationFrame(animate);

            // Base rotation
            globe.rotation.y += 0.001;
            globe.rotation.x += 0.0005;
            
            particlesMesh.rotation.y -= 0.0005;
            redStarsMesh.rotation.y += 0.001;
            redStarsMesh.rotation.x -= 0.0005;

            // Parallax based on mouse
            globeGroup.rotation.y += (mouseX * 0.5 - globeGroup.rotation.y) * 0.05;
            globeGroup.rotation.x += (-mouseY * 0.5 - globeGroup.rotation.x) * 0.05;

            renderer.render(scene, camera);
        };

        animate();

        // Responsive Resize
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    // --- 3. Smooth Scrolling for Navigation ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if(target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- 4. Fetch dynamic course data from Flask backend ---
    fetch('http://localhost:5000/api/courses')
        .then(response => {
            if(!response.ok) throw new Error("API not ready");
            return response.json();
        })
        .then(data => {
            console.log("Loaded data from Flask backend:", data);
        })
        .catch(err => console.log("Backend not reachable or no route yet", err));
});
