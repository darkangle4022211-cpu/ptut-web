import * as THREE from 'three';

// --- SETUP SCENE ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

// We want a dark moody environment
scene.fog = new THREE.FogExp2(0x050505, 0.05);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// --- SYSTEM 1: CAMERA RIG ---
const cameraRig = new THREE.Group();
scene.add(cameraRig);
cameraRig.add(camera);
camera.position.set(0, 0, 10);

// --- LIGHTING ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(5, 5, 5);
scene.add(directionalLight);

const pointLight = new THREE.PointLight(0x4f46e5, 5, 20); // Blue accent
pointLight.position.set(-5, 0, 2);
scene.add(pointLight);

// --- MODEL CREATION (Procedural abstract shape) ---
const modelGroup = new THREE.Group();
const tiltGroup = new THREE.Group();
modelGroup.add(tiltGroup);
scene.add(modelGroup);

const geometry = new THREE.IcosahedronGeometry(2, 1);
const objects = [];

// Create a cluster of objects
for (let i = 0; i < 40; i++) {
    const material = new THREE.MeshStandardMaterial({
        color: 0x222222,
        roughness: 0.3,
        metalness: 0.8,
        emissive: 0x000000,
        emissiveIntensity: 0
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    
    // Random position within a radius
    const radius = 2.5;
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    const r = Math.cbrt(Math.random()) * radius;
    
    mesh.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
    );
    
    // Random rotation and scale
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    const scale = Math.random() * 0.3 + 0.1;
    mesh.scale.set(scale, scale, scale);
    
    // Store target intensity for hover
    mesh.userData = {
        targetEmissiveIntensity: 0,
        baseColor: new THREE.Color(0x222222),
        hoverColor: new THREE.Color(0x4f46e5)
    };
    
    tiltGroup.add(mesh);
    objects.push(mesh);
}

// Add a central core
const coreGeo = new THREE.IcosahedronGeometry(1.5, 2);
const coreMat = new THREE.MeshStandardMaterial({
    color: 0x111111,
    wireframe: true,
    transparent: true,
    opacity: 0.3
});
const core = new THREE.Mesh(coreGeo, coreMat);
tiltGroup.add(core);


// --- SYSTEM 2: HOVER RESPONSE ---
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hoveredObject = null;

window.addEventListener('mousemove', (event) => {
    // Normalize mouse coordinates (-1 to +1)
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

function handleHover() {
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(objects);

    // Reset all target intensities
    objects.forEach(obj => {
        obj.userData.targetEmissiveIntensity = 0;
    });

    if (intersects.length > 0) {
        hoveredObject = intersects[0].object;
        hoveredObject.userData.targetEmissiveIntensity = 2.0;
        document.body.style.cursor = 'pointer';
    } else {
        hoveredObject = null;
        document.body.style.cursor = 'auto';
    }

    // Lerp material values for smooth transition
    objects.forEach(obj => {
        obj.material.emissive.lerp(
            obj.userData.targetEmissiveIntensity > 0 ? obj.userData.hoverColor : obj.userData.baseColor,
            0.1
        );
        obj.material.emissiveIntensity = THREE.MathUtils.lerp(
            obj.material.emissiveIntensity,
            obj.userData.targetEmissiveIntensity,
            0.1
        );
    });
}


// --- SYSTEM 3: SCROLL SEQUENCE & MOMENTUM ---
gsap.registerPlugin(ScrollTrigger);

// Animate HTML text elements
gsap.utils.toArray('.content-block').forEach((block, i) => {
    gsap.to(block, {
        scrollTrigger: {
            trigger: block,
            start: "top 80%",
            end: "top 20%",
            toggleActions: "play reverse play reverse"
        },
        y: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out"
    });
});

// Animate Camera Rig and Lighting with Scroll
const tl = gsap.timeline({
    scrollTrigger: {
        trigger: ".scroll-content",
        start: "top top",
        end: "bottom bottom",
        scrub: 1 // Smooth scrubbing
    }
});

// Section 1 to 2
tl.to(cameraRig.position, { x: 5, y: -2, z: 8 }, 0);
tl.to(cameraRig.rotation, { y: Math.PI / 4, z: -Math.PI / 12 }, 0);
tl.to(directionalLight.position, { x: -5, y: 10, z: 0 }, 0);
tl.to(modelGroup.rotation, { x: Math.PI / 2, y: Math.PI / 4 }, 0);

// Section 2 to 3
tl.to(cameraRig.position, { x: -4, y: 3, z: 6 }, 1);
tl.to(cameraRig.rotation, { y: -Math.PI / 6, x: -Math.PI / 8, z: 0 }, 1);
tl.to(modelGroup.rotation, { x: Math.PI, y: -Math.PI / 2 }, 1);

// Section 3 to 4
tl.to(cameraRig.position, { x: 0, y: 0, z: 5 }, 2);
tl.to(cameraRig.rotation, { x: 0, y: 0, z: 0 }, 2);
tl.to(modelGroup.rotation, { x: Math.PI * 2, y: Math.PI * 2 }, 2);


// --- DETAIL: MOMENTUM ---
let scrollPosition = 0;
let scrollVelocity = 0;
let targetTiltX = 0;
let currentTiltX = 0;

window.addEventListener('scroll', () => {
    const newScrollPosition = window.scrollY;
    scrollVelocity = newScrollPosition - scrollPosition;
    scrollPosition = newScrollPosition;
    
    // Map velocity to tilt
    targetTiltX = scrollVelocity * 0.005;
    // Cap the tilt
    targetTiltX = Math.max(-0.5, Math.min(0.5, targetTiltX));
});


// --- ANIMATION LOOP ---
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    // Constant idle rotation
    modelGroup.rotation.y += 0.002;
    core.rotation.x += 0.005;
    core.rotation.y += 0.005;

    // Apply Momentum Tilt (Lerp back to 0)
    targetTiltX = THREE.MathUtils.lerp(targetTiltX, 0, 0.05); // Decay
    currentTiltX = THREE.MathUtils.lerp(currentTiltX, targetTiltX, 0.1);
    
    // Apply tilt to the tiltGroup
    tiltGroup.rotation.x = currentTiltX; 
    tiltGroup.rotation.z = currentTiltX * 0.5;

    handleHover();

    renderer.render(scene, camera);
}

animate();

// --- RESIZE HANDLER ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
