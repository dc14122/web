// ==================== LENIS SMOOTH SCROLL ==================== //
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// Integrate Lenis with GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time)=>{
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);


// ==================== NAVIGATION LOGIC ==================== //
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.querySelector('.nav-links');

// Scrolled state
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile toggle
navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// Close mobile menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
    });
});


// ==================== THREE.JS HERO SCENE ==================== //
function initHeroScene() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a09, 0.05);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 15;
    camera.position.y = 2;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xc9a84c, 1);
    directionalLight.position.set(5, 10, 5);
    scene.add(directionalLight);

    const backLight = new THREE.DirectionalLight(0x2d5a27, 0.8);
    backLight.position.set(-5, -5, -5);
    scene.add(backLight);

    // Create Abstract Mushroom Geometry
    const mushroomGroup = new THREE.Group();

    // Stem
    const stemGeometry = new THREE.CylinderGeometry(0.8, 1.2, 6, 32);
    const stemMaterial = new THREE.MeshStandardMaterial({
        color: 0xeae5db,
        roughness: 0.8,
        metalness: 0.1
    });
    const stem = new THREE.Mesh(stemGeometry, stemMaterial);
    stem.position.y = -2;
    mushroomGroup.add(stem);

    // Cap
    const capGeometry = new THREE.SphereGeometry(4, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2.2);
    const capMaterial = new THREE.MeshStandardMaterial({
        color: 0xc9a84c,
        roughness: 0.4,
        metalness: 0.2,
        emissive: 0x3a2c00,
        emissiveIntensity: 0.2
    });
    const cap = new THREE.Mesh(capGeometry, capMaterial);
    cap.position.y = 1;
    cap.scale.set(1, 0.6, 1);
    mushroomGroup.add(cap);

    // Gills (underside of cap)
    const gillsGeometry = new THREE.CylinderGeometry(3.8, 0.8, 0.5, 32);
    const gillsMaterial = new THREE.MeshStandardMaterial({
        color: 0x8b6914,
        roughness: 0.9,
    });
    const gills = new THREE.Mesh(gillsGeometry, gillsMaterial);
    gills.position.y = 0.8;
    mushroomGroup.add(gills);

    // Floating Particles (Spores)
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 300;
    const posArray = new Float32Array(particlesCount * 3);
    const scaleArray = new Float32Array(particlesCount);

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 40;
    }
    for (let i = 0; i < particlesCount; i++) {
        scaleArray[i] = Math.random();
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('aScale', new THREE.BufferAttribute(scaleArray, 1));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.1,
        color: 0xc9a84c,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    scene.add(mushroomGroup);

    // Position setup
    mushroomGroup.position.x = 3;
    mushroomGroup.rotation.z = 0.2;

    // Mouse interaction variables
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    // Mouse move event
    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Animation Loop
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        // Target rotation based on mouse
        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;

        // Smooth rotation interpolation
        mushroomGroup.rotation.y += 0.005; // Base auto rotation
        mushroomGroup.rotation.x += 0.05 * (targetY - mushroomGroup.rotation.x);
        
        // Gentle vertical floating
        mushroomGroup.position.y = Math.sin(elapsedTime * 0.5) * 0.5;

        // Rotate particles
        particlesMesh.rotation.y = -elapsedTime * 0.05;
        particlesMesh.rotation.x = elapsedTime * 0.02;

        renderer.render(scene, camera);
    }

    animate();

    // GSAP Scroll animation for 3D model
    gsap.to(mushroomGroup.position, {
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: 1
        },
        y: -10,
        x: -5
    });
}


// ==================== GSAP SCROLL ANIMATIONS ==================== //
function initGSAPAnimations() {
    // Hero Elements Intro
    const tl = gsap.timeline();
    tl.to(".hero-overlay", { opacity: 0, duration: 1, delay: 0.5 })
      .from(".hero-badge", { y: 20, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.5")
      .from(".title-line", { y: 100, opacity: 0, duration: 1, stagger: 0.2, ease: "power4.out" }, "-=0.6")
      .from(".hero-subtitle", { y: 20, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.4")
      .from(".hero-actions", { y: 20, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.6")
      .from(".stat", { y: 20, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power2.out",
            onComplete: () => {
                // Animate numbers
                document.querySelectorAll('.stat-number').forEach(stat => {
                    const target = parseInt(stat.getAttribute('data-count'));
                    gsap.to(stat, {
                        innerHTML: target,
                        duration: 2,
                        snap: { innerHTML: 1 },
                        ease: "power2.out"
                    });
                });
            }
      }, "-=0.4")
      .fromTo(".hero-scroll-indicator", { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power2.out" }, "-=0.2");

    // General Fade Up Elements
    gsap.utils.toArray('.section-tag, .section-title, .section-subtitle').forEach(el => {
        gsap.from(el, {
            scrollTrigger: {
                trigger: el,
                start: "top 85%",
                toggleActions: "play none none reverse"
            },
            y: 30,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out"
        });
    });

    // About Section
    gsap.from(".about-description", {
        scrollTrigger: {
            trigger: ".about-text",
            start: "top 80%"
        },
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2
    });

    gsap.from(".highlight", {
        scrollTrigger: {
            trigger: ".about-highlights",
            start: "top 80%"
        },
        x: -30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15
    });

    gsap.from(".about-image-wrapper", {
        scrollTrigger: {
            trigger: ".about-visual",
            start: "top 70%"
        },
        scale: 0.9,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out"
    });

    // Parallax image within wrapper
    gsap.to(".about-image-wrapper img", {
        scrollTrigger: {
            trigger: ".about",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        },
        y: 100
    });

    // Products Stagger
    gsap.from(".product-card", {
        scrollTrigger: {
            trigger: ".products-grid",
            start: "top 80%"
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out"
    });

    // Features and Testimonials Grid Reveal
    gsap.utils.toArray('.reveal-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: "top 85%"
            },
            y: 40,
            opacity: 0,
            duration: 0.8,
            ease: "back.out(1.2)"
        });
    });
}

// ==================== 3D TILT EFFECT ON CARDS ==================== //
function initTiltEffect() {
    const cards = document.querySelectorAll('[data-tilt]');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within the element.
            const y = e.clientY - rect.top;  // y position within the element.
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate rotation (max 10 degrees)
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
            // Reset transition
            card.style.transition = 'transform 0.5s ease';
            setTimeout(() => {
                card.style.transition = '';
            }, 500);
        });
    });
}

// ==================== PARTICLE CANVAS BOT ==================== //
function initParticleCanvas() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    
    function resize() {
        const parent = canvas.parentElement;
        width = parent.offsetWidth;
        height = parent.offsetHeight;
        canvas.width = width;
        canvas.height = height;
    }
    
    window.addEventListener('resize', resize);
    resize();
    
    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * -0.5 - 0.1;
            this.color = Math.random() > 0.5 ? '#c9a84c' : '#2d5a27';
            this.opacity = Math.random() * 0.5 + 0.1;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Reset position if off screen
            if (this.y < 0) {
                this.y = height;
                this.x = Math.random() * width;
            }
            if (this.x < 0) this.x = width;
            if (this.x > width) this.x = 0;
        }
        
        draw() {
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    for (let i = 0; i < 50; i++) {
        particles.push(new Particle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, width, height);
        
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// Initialize everything on DOM Load
document.addEventListener('DOMContentLoaded', () => {
    initHeroScene();
    initGSAPAnimations();
    initTiltEffect();
    initParticleCanvas();
});

// Newsletter Form Handler
document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.getElementById('subscribe-btn');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = 'Subscribed! ✓';
    btn.style.backgroundColor = '#2d5a27';
    btn.style.color = '#fff';
    
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.backgroundColor = '';
        btn.style.color = '';
        e.target.reset();
    }, 3000);
});
