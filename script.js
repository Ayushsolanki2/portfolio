// Mobile Navigation Toggle
const mobileMenu = document.getElementById('mobile-menu');
const navMenu = document.querySelector('.nav-menu');

mobileMenu.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
        
        // Close mobile menu if open
        mobileMenu.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Active navigation highlighting
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
        }
    });
});

// Scroll reveal animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.addEventListener('DOMContentLoaded', () => {
    const revealElements = document.querySelectorAll('.project-card, .achievement-card, .certificate-card, .skill-item');
    revealElements.forEach(el => {
        el.classList.add('scroll-reveal');
        observer.observe(el);
    });
});

// Certificate modal functionality
function openModal(certId) {
    const modal = document.getElementById('certificateModal');
    const modalContent = document.getElementById('modalContent');
    
    const certificates = {
        cert1: {
            title: 'AWS Certified Developer',
            issuer: 'Amazon Web Services',
            date: '2024',
            description: 'Validates expertise in developing, deploying, and debugging cloud-based applications using AWS.',
            skills: ['AWS Lambda', 'DynamoDB', 'API Gateway', 'CloudFormation']
        },
        cert2: {
            title: 'Google Cloud Professional',
            issuer: 'Google Cloud Platform',
            date: '2023',
            description: 'Demonstrates ability to design, develop, and manage robust, secure, scalable applications on Google Cloud.',
            skills: ['Compute Engine', 'Kubernetes', 'BigQuery', 'Cloud Functions']
        },
        cert3: {
            title: 'Machine Learning Specialization',
            issuer: 'Stanford University',
            date: '2023',
            description: 'Comprehensive understanding of machine learning algorithms and their practical implementation.',
            skills: ['Neural Networks', 'Deep Learning', 'Python', 'TensorFlow']
        },
        cert4: {
            title: 'React Developer Certification',
            issuer: 'Meta (Facebook)',
            date: '2022',
            description: 'Professional-level skills in React development and modern frontend practices.',
            skills: ['React', 'Redux', 'JavaScript ES6+', 'Testing']
        }
    };
    
    const cert = certificates[certId];
    if (cert) {
        modalContent.innerHTML = `
            <h2 style="color: #00d4ff; margin-bottom: 1rem;">${cert.title}</h2>
            <p style="color: #cccccc; font-size: 1.1rem; margin-bottom: 0.5rem;"><strong>Issued by:</strong> ${cert.issuer}</p>
            <p style="color: #cccccc; font-size: 1.1rem; margin-bottom: 1.5rem;"><strong>Date:</strong> ${cert.date}</p>
            <p style="color: #cccccc; margin-bottom: 1.5rem;">${cert.description}</p>
            <h3 style="color: #ffffff; margin-bottom: 1rem;">Key Skills:</h3>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                ${cert.skills.map(skill => `<span style="background: rgba(0, 212, 255, 0.1); color: #00d4ff; padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.9rem; border: 1px solid rgba(0, 212, 255, 0.3);">${skill}</span>`).join('')}
            </div>
        `;
        modal.style.display = 'block';
    }
}

function closeModal() {
    document.getElementById('certificateModal').style.display = 'none';
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const modal = document.getElementById('certificateModal');
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Contact form handling
document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;
    
    // Basic form validation
    if (!name || !email || !message) {
        alert('Please fill in all fields.');
        return;
    }
    
    if (!isValidEmail(email)) {
        alert('Please enter a valid email address.');
        return;
    }
    
    // Simulate form submission
    alert('Thank you for your message! I\'ll get back to you soon.');
    this.reset();
});

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Navbar background on scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(10, 10, 10, 0.98)';
    } else {
        navbar.style.background = 'rgba(10, 10, 10, 0.95)';
    }
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '1';
});

// Initialize
document.body.style.opacity = '0';
document.body.style.transition = 'opacity 0.5s ease';

(function () {
  emailjs.init(lYPs1vzqxu4jiauDE); 
})();

document.getElementById("contactForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const templateParams = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    message: document.getElementById("message").value,
  };

  emailjs.send(service_xothumr, template_u2jezbn, templateParams)
    .then(function (response) {
      alert("Message sent successfully!");
      document.getElementById("contactForm").reset();
    }, function (error) {
      alert("Failed to send message. Please try again.");
      console.error(error);
    });
});
