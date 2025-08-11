// Game variables
let scene, camera, renderer, bird, pipes = [], particles = [];
let gameState = 'welcome'; // welcome, playing, paused, gameOver
let score = 0;
let velocity = 0;
let gravity = 0.5;
let jumpStrength = -8;
let pipeSpeed = 3;
let frameCount = 0;

// Audio context and sounds
let audioContext, sounds = {};

// Initialize Three.js scene
function initScene() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    
    renderer = new THREE.WebGLRenderer({ 
        canvas: document.getElementById('gameCanvas'),
        antialias: true 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Add fog for futuristic atmosphere
    scene.fog = new THREE.Fog(0x000033, 10, 100);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0x00ffff, 1);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    // Add point lights for futuristic effect
    const pointLight1 = new THREE.PointLight(0x00ffff, 1, 100);
    pointLight1.position.set(-10, 10, 10);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xff00ff, 1, 100);
    pointLight2.position.set(10, -10, 10);
    scene.add(pointLight2);
    
    camera.position.set(0, 0, 10);
    camera.lookAt(0, 0, 0);
    
    createBird();
    createEnvironment();
    initAudio();
}

// Create futuristic bird
function createBird() {
    // More realistic bird model using a combination of geometries
    const bodyGeometry = new THREE.SphereGeometry(0.5, 32, 32);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        emissive: 0x003333,
        roughness: 0.2,
        metalness: 0.8,
        transparent: true,
        opacity: 0.95
    });
    bird = new THREE.Mesh(bodyGeometry, bodyMaterial);
    bird.position.set(-5, 0, 0);
    bird.castShadow = true;
    scene.add(bird);

    // Head
    const headGeometry = new THREE.SphereGeometry(0.3, 32, 32);
    const headMaterial = new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        emissive: 0x004444,
        roughness: 0.1,
        metalness: 0.9,
        transparent: true,
        opacity: 0.9
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.set(0.5, 0.3, 0);
    bird.add(head);

    // Beak
    const beakGeometry = new THREE.ConeGeometry(0.15, 0.4, 16);
    const beakMaterial = new THREE.MeshStandardMaterial({
        color: 0xffaa00,
        roughness: 0.3,
        metalness: 0.7
    });
    const beak = new THREE.Mesh(beakGeometry, beakMaterial);
    beak.rotation.z = Math.PI / 2;
    beak.position.set(0.8, 0.2, 0);
    bird.add(beak);

    // Wings
    const wingGeometry = new THREE.BoxGeometry(1.5, 0.1, 0.5);
    const wingMaterial = new THREE.MeshStandardMaterial({
        color: 0x0080ff,
        emissive: 0x001133,
        roughness: 0.3,
        metalness: 0.7,
        transparent: true,
        opacity: 0.8
    });

    const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
    leftWing.position.set(0, 0.3, 0);
    bird.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
    rightWing.position.set(0, -0.3, 0);
    bird.add(rightWing);

    // Glow effect
    const glowGeometry = new THREE.SphereGeometry(0.8, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 0.15
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    bird.add(glow);
}

// Create futuristic environment
function createEnvironment() {
    // Create starfield
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.8
    });
    
    const starsVertices = [];
    for (let i = 0; i < 1000; i++) {
        const x = (Math.random() - 0.5) * 100;
        const y = (Math.random() - 0.5) * 100;
        const z = (Math.random() - 0.5) * 100;
        starsVertices.push(x, y, z);
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
    
    // Create grid lines
    const gridHelper = new THREE.GridHelper(100, 50, 0x00ffff, 0x004444);
    gridHelper.rotation.x = Math.PI / 2;
    gridHelper.position.z = -10;
    scene.add(gridHelper);
}

// Create futuristic pipes
function createPipe() {
    const pipeGroup = new THREE.Group();
    
    // Top pipe
    const topPipeGeometry = new THREE.BoxGeometry(1, 10, 1);
    const pipeMaterial = new THREE.MeshPhongMaterial({
        color: 0xff0080,
        emissive: 0x330011,
        transparent: true,
        opacity: 0.8
    });
    
    const topPipe = new THREE.Mesh(topPipeGeometry, pipeMaterial);
    topPipe.position.y = 5 + Math.random() * 3;
    topPipe.castShadow = true;
    pipeGroup.add(topPipe);
    
    // Bottom pipe
    const bottomPipe = new THREE.Mesh(topPipeGeometry, pipeMaterial);
    bottomPipe.position.y = -5 - Math.random() * 3;
    bottomPipe.castShadow = true;
    pipeGroup.add(bottomPipe);
    
    // Add neon edges
    const edgeGeometry = new THREE.EdgesGeometry(topPipeGeometry);
    const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x00ffff });
    
    const topEdges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    topEdges.position.copy(topPipe.position);
    pipeGroup.add(topEdges);
    
    const bottomEdges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    bottomEdges.position.copy(bottomPipe.position);
    pipeGroup.add(bottomEdges);
    
    pipeGroup.position.x = 10;
    pipeGroup.userData = { passed: false };
    
    pipes.push(pipeGroup);
    scene.add(pipeGroup);
}

// Create particle effects
function createParticles(x, y, z) {
    const particleCount = 20;
    const particleGeometry = new THREE.BufferGeometry();
    const particleMaterial = new THREE.PointsMaterial({
        color: 0x00ffff,
        size: 0.2,
        transparent: true,
        opacity: 0.8
    });
    
    const positions = [];
    for (let i = 0; i < particleCount; i++) {
        positions.push(
            x + (Math.random() - 0.5) * 2,
            y + (Math.random() - 0.5) * 2,
            z + (Math.random() - 0.5) * 2
        );
    }
    
    particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    
    particles.push({
        system: particleSystem,
        life: 30
    });
    
    scene.add(particleSystem);
}

// Initialize audio
function initAudio() {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
}

// Play sound effect
function playSound(frequency, duration = 0.1) {
    if (!audioContext) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

// Game controls
function startGame() {
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('gameUI').style.display = 'block';
    document.getElementById('pauseBtn').style.display = 'block';
    
    gameState = 'playing';
    score = 0;
    velocity = 0;
    bird.position.set(-5, 0, 0);
    
    // Clear existing pipes
    pipes.forEach(pipe => scene.remove(pipe));
    pipes = [];
    
    // Clear particles
    particles.forEach(particle => scene.remove(particle.system));
    particles = [];
    
    if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume();
    }
    
    animate();
}

function pauseGame() {
    gameState = 'paused';
    document.getElementById('pauseScreen').style.display = 'flex';
    document.getElementById('pauseBtn').style.display = 'none';
    document.getElementById('resumeBtn').style.display = 'block';
}

function resumeGame() {
    gameState = 'playing';
    document.getElementById('pauseScreen').style.display = 'none';
    document.getElementById('pauseBtn').style.display = 'block';
    document.getElementById('resumeBtn').style.display = 'none';
    animate();
}

function restartGame() {
    document.getElementById('gameOverScreen').style.display = 'none';
    startGame();
}

// Game logic
function updateGame() {
    if (gameState !== 'playing') return;
    
    // Bird physics
    velocity += gravity;
    bird.position.y -= velocity;
    
    // Rotate bird based on velocity
    bird.rotation.z = Math.PI / 2 + velocity * 0.1;
    
    // Animate wings
    bird.children.forEach((child, index) => {
        if (index < 2) {
            child.rotation.z = Math.sin(frameCount * 0.3) * 0.3;
        }
    });
    
    // Pipe generation and movement
    if (frameCount % 90 === 0) {
        createPipe();
    }
    
    pipes.forEach((pipe, index) => {
        pipe.position.x -= pipeSpeed;
        
        // Check if pipe passed
        if (pipe.position.x < bird.position.x && !pipe.userData.passed) {
            pipe.userData.passed = true;
            score++;
            document.getElementById('score').textContent = score;
            playSound(880, 0.1);
            createParticles(pipe.position.x, pipe.position.y, 0);
        }
        
        // Remove pipes that are off screen
        if (pipe.position.x < -10) {
            scene.remove(pipe);
            pipes.splice(index, 1);
        }
    });
    
    // Collision detection
    pipes.forEach(pipe => {
        const topPipe = pipe.children[0];
        const bottomPipe = pipe.children[1];
        
        // Only check collision when bird is close to pipe
        if (Math.abs(bird.position.x - pipe.position.x) < 1) {
            const birdTop = bird.position.y + 0.5;
            const birdBottom = bird.position.y - 0.5;
            const topPipeBottom = topPipe.position.y - 5;
            const bottomPipeTop = bottomPipe.position.y + 5;
            
            if (birdTop > topPipeBottom || birdBottom < bottomPipeTop) {
                gameOver();
            }
        }
    });
    
    // Ground and ceiling collision
    if (bird.position.y > 5 || bird.position.y < -5) {
        gameOver();
    }
    
    // Update particles
    particles.forEach((particle, index) => {
        particle.life--;
        if (particle.life <= 0) {
            scene.remove(particle.system);
            particles.splice(index, 1);
        } else {
            particle.system.material.opacity = particle.life / 30;
        }
    });
    
    frameCount++;
}

function gameOver() {
    gameState = 'gameOver';
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOverScreen').style.display = 'flex';
    document.getElementById('pauseBtn').style.display = 'none';
    document.getElementById('restartBtn').style.display = 'block';
    playSound(220, 0.3);
    
    // Create explosion effect
    for (let i = 0; i < 5; i++) {
        createParticles(bird.position.x, bird.position.y, 0);
    }
}

// Input handling
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && gameState === 'playing') {
        velocity = jumpStrength;
        playSound(440, 0.1);
    }
});

document.addEventListener('click', () => {
    if (gameState === 'playing') {
        velocity = jumpStrength;
        playSound(440, 0.1);
    }
});

// Animation loop
function animate() {
    if (gameState === 'playing') {
        updateGame();
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Initialize game
initScene();
